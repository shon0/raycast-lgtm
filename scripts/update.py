"""Add favorites read from stdin (JSON array) to the file at dataPath in lgtm.config.json (default: lgtmoon.json at the repo root).

Existing entries are never removed: the file may be the only copy of favorites collected on another PC.
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def target() -> Path:
    config = ROOT / "lgtm.config.json"
    if config.exists():
        return Path(json.loads(config.read_text())["dataPath"]).expanduser()
    return ROOT / "lgtmoon.json"


def merge(old: list, new: list) -> list:
    known = {item["url"] for item in old}
    added = []
    for item in new:
        # 渡されたデータの中で同じ URL が続いても 1 件だけ足す
        if item["url"] not in known:
            known.add(item["url"])
            added.append(item)
    return added + old  # LGTMoon が新しいお気に入りを先頭に置くのに合わせる


def main() -> None:
    new = json.load(sys.stdin)
    for item in new:
        assert str(item.get("url", "")).startswith("https://"), f"url がない要素: {item}"
    path = target()
    old = json.loads(path.read_text()) if path.exists() else []
    merged = merge(old, new)
    path.write_text(json.dumps(merged, indent=2, ensure_ascii=False) + "\n")
    print(f"{path}: {len(old)} 件 → {len(merged)} 件（追加 {len(merged) - len(old)}）")


assert merge([{"url": "a"}], [{"url": "b"}, {"url": "a"}]) == [{"url": "b"}, {"url": "a"}]
assert merge([], [{"url": "b"}, {"url": "b"}]) == [{"url": "b"}]

if __name__ == "__main__":
    main()
