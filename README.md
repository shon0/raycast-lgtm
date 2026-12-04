# raycast-lgtm

LGTMoon（https://lgtmoon.dev）でお気に入りにした画像を選んで、Markdown として貼る Raycast の拡張機能です。

- Random LGTM Image: お気に入りからランダムに 1 枚出す。⌘R で選び直す
- Browse LGTM Images: お気に入りを一覧で出し、画像の番号で絞り込む

## 始め方

macOS と Google Chrome、Node.js、python3 が必要です。

1. clone して依存を入れる
   ```bash
   git clone https://github.com/shon0/raycast-lgtm.git
   cd raycast-lgtm
   npm install
   ```
2. Chrome の LGTMoon のお気に入りを読んで、`lgtmoon.json` を作る
   ```bash
   npm run import-favorites
   ```
   Chrome の `Local Storage` を読むだけで、Chrome 側には書き込みません。
3. 拡張機能を Raycast に入れる
   ```bash
   npm run dev
   ```
   Raycast に入ったら Ctrl+C で止めてかまいません。止めたあとも拡張機能は残ります。

お気に入りを足したら、もう一度 `npm run import-favorites` を実行します。拡張機能は起動するたびに `lgtmoon.json` を読むので、ビルドし直す必要はありません。

## データの場所を変える

最初に `npm run dev` か `npm run build` を実行すると、`lgtm.config.json` ができます。`dataPath` に書いたファイルを、拡張機能と `npm run import-favorites` の両方が読みます。既定の値はこのリポジトリの直下の `lgtmoon.json` です。

```json
{
  "dataPath": "~/repos/my-private-repo/lgtmoon.json"
}
```

お気に入りを別のリポジトリで管理したいときは、`dataPath` をそのファイルに書き換えて、`npm run dev` をやり直します。パスは絶対パスで書きます。先頭の `~/` はホームディレクトリとして読みます。

`lgtm.config.json` と `lgtmoon.json` はコミットされません。

## Claude Code で更新する

Claude Code では `/update-lgtmoon` でお気に入りを足せます。このスキルは、足したあとに消えた項目がないかも確かめます。
