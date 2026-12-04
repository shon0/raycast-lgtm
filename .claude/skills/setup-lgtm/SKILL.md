---
name: setup-lgtm
description: このリポジトリを clone した人の Mac に、依存の導入、LGTMoon のお気に入りの読み込み、ビルド、Raycast への取り込みまでを進めて、拡張機能を使える状態にする。
disable-model-invocation: true
---

# 拡張機能を使える状態にする

README の「始め方」を、利用者と一緒に上から進める。コマンドはリポジトリのルートで実行する。Raycast の画面の操作は Claude からはできないので、その手順だけは利用者に頼み、終わったら結果をファイルで確かめる。

## 手順

1. 前提を確かめる。macOS であること、`/Applications/Raycast.app` と `/Applications/Google Chrome.app` があること、`node` が動くことを見る。足りないものがあれば、何が足りないかを伝えて止める。Node の版は `mise.toml` で決めているので、`mise` があれば `mise install` を実行する
2. 依存を入れる
   ```bash
   npm install
   ```
3. Chrome の LGTMoon のお気に入りを読んで、データのファイルに書く。Chrome の `Local Storage` を読むだけで、Chrome 側には書き込まない
   ```bash
   npm run import-favorites
   ```
   「見つからない」という assert で止まったら、Chrome で https://lgtmoon.dev を開いて画像をお気に入りにしてから、もう一度実行するよう利用者に頼む。件数が 1 件以上になるまで次へ進まない
4. ビルドする。`dist/` に `index.js` と `browse.js` ができたことを確かめる
   ```bash
   npm run build
   ```
5. Raycast の Import Extension を開く
   ```bash
   open "raycast://extensions/raycast/developer/import-extension"
   ```
   開くのはファイルを選ぶダイアログまでで、取り込むフォルダはディープリンクでは渡せない。利用者に次を頼み、終わったら知らせてもらう
   - ダイアログで、このリポジトリの `dist` フォルダを選ぶ。Import Extension はビルドせず、選んだフォルダのビルド済みのファイルを取り込むだけなので、リポジトリの直下を選ぶと動かない。選ぶフォルダは絶対パスで伝える
   - Raycast にサインインしていないと取り込めない。サインインを求められたら、サインインしてからやり直す
   - ダイアログが見えないときは、Raycast を前に出す
6. 取り込めたかを確かめる。次のコマンドで差分が出なければ取り込めている
   ```bash
   cmp dist/index.js ~/.config/raycast/extensions/lgtm/index.js
   ```
   違っていたら手順 5 をやり直してもらう。そのあと、Raycast で「Random LGTM Image」を開いて画像が出るかを、利用者に見てもらう
7. 結果を報告する。お気に入りの件数、データのファイルのパス、取り込めたかを伝える。お気に入りを足すときは Raycast の「Import LGTMoon Favorites」か、`npm run import-favorites`、`/update-lgtmoon` を使えばよく、ビルドし直さなくてよいことも伝える
