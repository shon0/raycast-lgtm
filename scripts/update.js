// 標準入力の JSON 配列のお気に入りを、lgtm.config.json の dataPath が指すファイル（既定はリポジトリの直下の lgtmoon.json）に足す
// 既存の項目は消さない: 別の PC で集めたお気に入りがこのファイルにしかないことがある
const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");

const root = path.join(__dirname, "..");

function target() {
  const config = path.join(root, "lgtm.config.json");
  if (!fs.existsSync(config)) return path.join(root, "lgtmoon.json");
  return JSON.parse(fs.readFileSync(config, "utf8")).dataPath.replace(/^~(?=$|\/)/, os.homedir());
}

function merge(old, add) {
  const known = new Set(old.map((item) => item.url));
  const added = [];
  for (const item of add) {
    // 渡されたデータの中で同じ URL が続いても 1 件だけ足す
    if (known.has(item.url)) continue;
    known.add(item.url);
    added.push(item);
  }
  return [...added, ...old]; // LGTMoon が新しいお気に入りを先頭に置くのに合わせる
}

assert.deepStrictEqual(merge([{ url: "a" }], [{ url: "b" }, { url: "a" }]), [{ url: "b" }, { url: "a" }]);
assert.deepStrictEqual(merge([], [{ url: "b" }, { url: "b" }]), [{ url: "b" }]);

// Raycast の Import LGTMoon Favorites からも呼ぶ。拡張機能は lgtm.config.json を読めないので、file は呼ぶ側が渡す
function addToFile(file, add) {
  for (const item of add) assert(String(item?.url ?? "").startsWith("https://"), `url がない要素: ${JSON.stringify(item)}`);
  const old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : [];
  const merged = merge(old, add);
  fs.writeFileSync(file, JSON.stringify(merged, null, 2) + "\n");
  return { before: old.length, after: merged.length };
}

module.exports = { addToFile };

if (require.main === module) {
  const file = target();
  const { before, after } = addToFile(file, JSON.parse(fs.readFileSync(0, "utf8")));
  console.log(`${file}: ${before} 件 → ${after} 件（追加 ${after - before}）`);
}
