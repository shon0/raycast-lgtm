// Chrome の localStorage にある LGTMoon のお気に入りを 1 つの JSON 配列で出す（読むのは Local Storage/leveldb だけ）
const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");

const CHROME = path.join(os.homedir(), "Library/Application Support/Google/Chrome");
// Chromium の localStorage のキーは "_" + origin + "\0" + key。lgtmoon.dev と移転前の lgtmoon.herokuapp.com の両方にかかる
const PREFIX = Buffer.from("_https://lgtmoon.");

// ビット演算は 32 ビットで切れるので掛け算で組み立てる
function varint(buf, i) {
  let n = 0;
  for (let scale = 1; ; scale *= 128) {
    if (i >= buf.length) throw new RangeError("varint が途中で切れている");
    const b = buf[i++];
    n += (b & 0x7f) * scale;
    if (b < 0x80) return [n, i];
  }
}

function snappy(buf) {
  let [size, i] = varint(buf, 0);
  const out = Buffer.alloc(size);
  let pos = 0;
  while (i < buf.length) {
    const tag = buf[i++];
    const kind = tag & 3;
    let n, off;
    if (kind === 0) {
      n = tag >> 2;
      if (n >= 60) {
        const w = n - 59;
        n = buf.readUIntLE(i, w);
        i += w;
      }
      pos += buf.copy(out, pos, i, i + n + 1);
      i += n + 1;
      continue;
    }
    if (kind === 1) {
      n = ((tag >> 2) & 7) + 4;
      off = ((tag >> 5) << 8) | buf[i++];
    } else {
      const w = kind === 2 ? 2 : 4;
      n = (tag >> 2) + 1;
      off = buf.readUIntLE(i, w);
      i += w;
    }
    for (let k = 0; k < n; k++, pos++) out[pos] = out[pos - off]; // 1 バイトずつ: コピー元とコピー先が重なることがある
  }
  assert(pos === size, "snappy の展開に失敗した");
  return out;
}

function* blockEntries(data) {
  const restarts = data.readUInt32LE(data.length - 4);
  const end = data.length - 4 - 4 * restarts;
  let i = 0, key = Buffer.alloc(0), shared, unshared, vlen;
  while (i < end) {
    [shared, i] = varint(data, i);
    [unshared, i] = varint(data, i);
    [vlen, i] = varint(data, i);
    key = Buffer.concat([key.subarray(0, shared), data.subarray(i, i + unshared)]);
    i += unshared;
    yield [key, data.subarray(i, i + vlen)];
    i += vlen;
  }
}

function readBlock(f, handle) {
  const [off, i] = varint(handle, 0);
  const [size] = varint(handle, i);
  const data = f.subarray(off, off + size);
  return f[off + size] === 1 ? snappy(data) : data;
}

// .ldb のテーブルから [user_key, seq, 値（削除なら null）] を出す
function* tableRecords(f) {
  const footer = f.subarray(f.length - 48);
  let [, i] = varint(footer, 0);
  [, i] = varint(footer, i); // metaindex の handle を飛ばす
  for (const [, handle] of blockEntries(readBlock(f, footer.subarray(i)))) {
    for (const [k, v] of blockEntries(readBlock(f, handle))) {
      const tag = k.readBigUInt64LE(k.length - 8);
      yield [k.subarray(0, -8), tag >> 8n, (tag & 0xffn) === 1n ? v : null];
    }
  }
}

// .log の先行書き込みログから [user_key, seq, 値（削除なら null）] を出す
function* logRecords(f) {
  let i = 0, parts = [];
  while (i + 7 <= f.length) {
    if (32768 - (i % 32768) < 7) { // ブロック末尾の詰め物
      i += 32768 - (i % 32768);
      continue;
    }
    const length = f.readUInt16LE(i + 4);
    const kind = f[i + 6];
    parts.push(f.subarray(i + 7, i + 7 + length));
    i += 7 + length;
    if (kind === 2 || kind === 3) continue; // FIRST / MIDDLE: 残りを待つ
    const batch = Buffer.concat(parts);
    parts = [];
    if ((kind !== 1 && kind !== 4) || batch.length < 12) continue;
    const seq = batch.readBigUInt64LE(0);
    const count = batch.readUInt32LE(8);
    let j = 12;
    try {
      for (let n = 0; n < count; n++) {
        if (j >= batch.length) return;
        const op = batch[j];
        let klen, vlen;
        [klen, j] = varint(batch, j + 1);
        const key = batch.subarray(j, j + klen);
        j += klen;
        let val = null;
        if (op === 1) {
          [vlen, j] = varint(batch, j);
          val = batch.subarray(j, j + vlen);
          j += vlen;
        }
        yield [key, seq + BigInt(n), val];
      }
    } catch (e) {
      if (e instanceof RangeError) return; // 末尾は Chrome がまだ書いている途中
      throw e;
    }
  }
}

const decode = (v) => v.subarray(1).toString(v[0] === 0 ? "utf16le" : "latin1");

function* favorites(leveldb) {
  const latest = new Map();
  for (const name of fs.readdirSync(leveldb)) {
    const reader = { ".ldb": tableRecords, ".log": logRecords }[path.extname(name)];
    if (!reader) continue;
    for (const [k, seq, v] of reader(fs.readFileSync(path.join(leveldb, name)))) {
      if (!k.subarray(0, PREFIX.length).equals(PREFIX)) continue;
      const key = k.toString("latin1");
      const prev = latest.get(key);
      if (!prev || seq >= prev[0]) latest.set(key, [seq, v]);
    }
  }
  for (const [, v] of latest.values()) {
    if (!v) continue;
    const text = decode(v);
    if (text.includes("image.lgtmoon.dev")) yield* JSON.parse(text);
  }
}

// Raycast の Import LGTMoon Favorites からも呼ぶ
function readFavorites() {
  const items = new Map();
  for (const profile of fs.readdirSync(CHROME)) {
    const dir = path.join(CHROME, profile, "Local Storage/leveldb");
    if (profile.startsWith(".") || !fs.existsSync(dir)) continue;
    for (const item of favorites(dir)) if (!items.has(item.url)) items.set(item.url, item);
  }
  assert(items.size, "Chrome に LGTMoon のお気に入りが見つからない");
  return [...items.values()];
}

module.exports = { readFavorites };

if (require.main === module) console.log(JSON.stringify(readFavorites()));
