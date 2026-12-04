---
name: update-lgtmoon
description: Chrome の localStorage にある LGTMoon のお気に入りを、lgtm.config.json の dataPath が指すファイル（既定はリポジトリの直下の lgtmoon.json）に足す。
disable-model-invocation: true
---

# LGTMoon のデータを更新する

データのファイルは、LGTMoon（https://lgtmoon.dev）でお気に入りにした画像の一覧で、拡張機能はここからランダムに選ぶ。場所は `lgtm.config.json` の `dataPath` で決まり、このファイルがなければリポジトリの直下の `lgtmoon.json` になる。データのファイルには、もう手元にない別の PC で集めた項目が残っていることがある。更新は足すだけにし、既存の項目は残す。

## 手順

1. Chrome のお気に入りを読んで、データのファイルに足す。リポジトリのルートで実行する
   ```bash
   npm run import-favorites
   ```
   `scripts/read_lgtmoon.py` は、Chrome のすべてのプロファイルの `Local Storage/leveldb` から、lgtmoon.dev と移転前の lgtmoon.herokuapp.com のお気に入りを読む。読むのはそのフォルダだけで、書き込みはしない。`scripts/update.py` は、まだない URL を先頭に足し、書き込んだファイルのパス、件数、追加の数を出す
2. assert で止まったら、メッセージを利用者に伝えて止める。「見つからない」は、Chrome でまだお気に入りにしていないか、LGTMoon の保存の形が変わったときに出る
3. データのファイルが git で管理されていれば、そのリポジトリで `git diff -w` を見て、消えた行がないことを確かめる。インデントが揃え直されることがあるので、空白を無視して見る。拡張機能は起動のたびにデータを読むので、ビルドし直さなくてよい
4. 結果（パス、件数、追加の数）を報告する。追加が 0 件ならそう伝える。コミットは頼まれたときだけ行う
