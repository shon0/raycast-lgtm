# raycast-lgtm

[LGTMoon](https://lgtmoon.dev)でお気に入りにした画像を選んで、Markdown として貼る Raycast の拡張機能です。

貼るのは `![LGTM](画像の URL)` という Markdown です。

## コマンド

### Browse LGTM Images

お気に入りを 5 列の一覧で出します。画像には名前がないので、検索欄には URL の末尾にある画像の番号を入れて絞り込みます。

![Browse LGTM Images の画面](docs/images/browse.png)

| キー | 操作 |
| --- | --- |
| ↵ | 前面のアプリに Markdown を貼る |
| ⌘↵ | Markdown をクリップボードにコピーする |
| ⌘Y | 選んだ画像を大きく出す |
| ⌘R | Random LGTM Image の画面に移る |
| ⌘O | 画像をブラウザで開く |

### Random LGTM Image

お気に入りからランダムに 1 枚を大きく出します。左下に何枚目かと全部の枚数が出ます。

![Random LGTM Image の画面](docs/images/random.png)

| キー | 操作 |
| --- | --- |
| ↵ | 前面のアプリに Markdown を貼る |
| ⌘↵ | Markdown をクリップボードにコピーする |
| ⌘R | 別の画像を選び直す。今の画像は選ばない |
| ⌘O | 画像をブラウザで開く |

### Import LGTMoon Favorites

Chrome の LGTMoon のお気に入りを読んで、データのファイルに足します。`npm run import-favorites` と同じ処理です。画面は出さず、終わると足した数と全部の数を出します。

## 始め方

macOS と Google Chrome、Node.js が必要です。Claude Code では clone したあとに `/setup-lgtm` を実行すると、そのあとの手順を順に進められます。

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
3. 拡張機能をビルドする
   ```bash
   npm run build
   ```
   ビルドしたものは `dist/` にできます。
4. Raycast で「Import Extension」を開き、`dist` フォルダを選ぶ

   Import Extension はビルドせず、選んだフォルダにあるビルド済みのファイルを取り込むだけなので、リポジトリの直下ではなく `dist` を選びます。

## お気に入りを更新する

LGTMoon のお気に入りは Chrome の `Local Storage` に保存されています。LGTMoon でお気に入りを足したら、次のコマンドで `lgtmoon.json` に写します。

```bash
npm run import-favorites
```

- Chrome のすべてのプロファイルからお気に入りを読みます。移転前の lgtmoon.herokuapp.com のお気に入りも読みます
- `lgtmoon.json` にまだない画像だけを、一覧の先頭に足します。終わると、書き込んだファイルのパスと件数、追加の数が出ます
- 拡張機能は起動するたびに `lgtmoon.json` を読むので、ビルドし直す必要はありません

Chrome の `Local Storage` からお気に入りが消えても残せるように、`lgtmoon.json` からは項目を消しません。そのため、LGTMoon でお気に入りを外しても、拡張機能には出たままです。出さないようにするには、`lgtmoon.json` からその画像の項目を手で消します。

Raycast の「Import LGTMoon Favorites」や、Claude Code の `/update-lgtmoon` でもお気に入りを足せます。`/update-lgtmoon` は、足したあとに消えた項目がないかも確かめます。

## データの場所を変える

最初に `npm run build` を実行すると、`lgtm.config.json` ができます。`dataPath` に書いたファイルを、拡張機能と `npm run import-favorites` の両方が読みます。既定の値はこのリポジトリの直下の `lgtmoon.json` です。

```json
{
  "dataPath": "~/repos/my-private-repo/lgtmoon.json"
}
```

お気に入りを別のリポジトリで管理したいときは、`dataPath` をそのファイルに書き換えます。`dataPath` はビルドするときに拡張機能に埋め込まれるので、書き換えたら `npm run build` と Import Extension をやり直します。パスは絶対パスで書きます。先頭の `~/` はホームディレクトリとして読みます。

`lgtm.config.json` と `lgtmoon.json` はコミットされません。
