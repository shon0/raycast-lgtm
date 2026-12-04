"""Print LGTMoon's favorites from Chrome's localStorage as one JSON array (reads Local Storage/leveldb only)."""
import json
import struct
import sys
from pathlib import Path

CHROME = Path.home() / "Library/Application Support/Google/Chrome"
# Chromium's localStorage key is "_" + origin + "\0" + key; this covers lgtmoon.dev and the old lgtmoon.herokuapp.com
PREFIX = b"_https://lgtmoon."


def varint(buf, i):
    n = shift = 0
    while True:
        b = buf[i]
        i += 1
        n |= (b & 0x7F) << shift
        if b < 0x80:
            return n, i
        shift += 7


def snappy(buf):
    size, i = varint(buf, 0)
    out = bytearray()
    while i < len(buf):
        tag = buf[i]
        i += 1
        kind = tag & 3
        if kind == 0:
            n = tag >> 2
            if n >= 60:
                w = n - 59
                n = int.from_bytes(buf[i : i + w], "little")
                i += w
            out += buf[i : i + n + 1]
            i += n + 1
            continue
        if kind == 1:
            n, off = ((tag >> 2) & 7) + 4, ((tag >> 5) << 8) | buf[i]
            i += 1
        else:
            w = 2 if kind == 2 else 4
            n, off = (tag >> 2) + 1, int.from_bytes(buf[i : i + w], "little")
            i += w
        for _ in range(n):  # byte by byte: the copy may overlap itself
            out.append(out[-off])
    assert len(out) == size, "snappy の展開に失敗した"
    return bytes(out)


def block_entries(data):
    restarts = struct.unpack_from("<I", data, len(data) - 4)[0]
    end, i, key = len(data) - 4 - 4 * restarts, 0, b""
    while i < end:
        shared, i = varint(data, i)
        unshared, i = varint(data, i)
        vlen, i = varint(data, i)
        key = key[:shared] + data[i : i + unshared]
        i += unshared
        yield key, data[i : i + vlen]
        i += vlen


def read_block(f, handle):
    off, i = varint(handle, 0)
    size, _ = varint(handle, i)
    data = f[off : off + size]
    return snappy(data) if f[off + size] == 1 else data


def table_records(f):
    """Yield (user_key, seq, value or None for deletion) from an .ldb table."""
    footer = f[-48:]
    _, i = varint(footer, 0)
    _, i = varint(footer, i)  # skip metaindex handle
    for _, handle in block_entries(read_block(f, footer[i:])):
        for k, v in block_entries(read_block(f, handle)):
            tag = int.from_bytes(k[-8:], "little")
            yield k[:-8], tag >> 8, v if tag & 0xFF == 1 else None


def log_records(f):
    """Yield (user_key, seq, value or None) from a .log write-ahead log."""
    i, rec = 0, b""
    while i + 7 <= len(f):
        if 32768 - i % 32768 < 7:  # block trailer padding
            i += 32768 - i % 32768
            continue
        length, kind = struct.unpack_from("<HB", f, i + 4)
        rec += f[i + 7 : i + 7 + length]
        i += 7 + length
        if kind in (2, 3):  # FIRST / MIDDLE: wait for the rest
            continue
        batch, rec = rec, b""
        if kind not in (1, 4) or len(batch) < 12:
            continue
        seq, count = struct.unpack_from("<QI", batch)
        j = 12
        try:
            for n in range(count):
                op = batch[j]
                klen, j = varint(batch, j + 1)
                key = batch[j : j + klen]
                j += klen
                val = None
                if op == 1:
                    vlen, j = varint(batch, j)
                    val = batch[j : j + vlen]
                    j += vlen
                yield key, seq + n, val
        except IndexError:  # the tail is still being written by Chrome
            return


def decode(v):
    return v[1:].decode("utf-16-le" if v[0] == 0 else "latin-1")


def favorites(leveldb):
    latest = {}
    for p in leveldb.iterdir():
        reader = {".ldb": table_records, ".log": log_records}.get(p.suffix)
        if not reader:
            continue
        for k, seq, v in reader(p.read_bytes()):
            if k.startswith(PREFIX) and seq >= latest.get(k, (-1, None))[0]:
                latest[k] = (seq, v)
    for _, v in latest.values():
        if v and "image.lgtmoon.dev" in (text := decode(v)):
            yield from json.loads(text)


def main():
    items = {}
    for d in CHROME.glob("*/Local Storage/leveldb"):
        for item in favorites(d):
            items.setdefault(item["url"], item)
    assert items, "Chrome に LGTMoon のお気に入りが見つからない"
    print(json.dumps(list(items.values()), ensure_ascii=False))


if __name__ == "__main__":
    main()
