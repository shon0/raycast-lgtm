import { Action, Detail } from "@raycast/api";
import { readFileSync } from "fs";
import { homedir } from "os";
import { useState } from "react";
// ビルドのときに取り込む。動いている拡張機能は clone した場所を知らないので、データの場所はここで決める
import config from "../lgtm.config.json";

export const dataPath = config.dataPath.replace(/^~(?=\/)/, homedir());

// データは起動のたびに読み、お気に入りを足したらビルドし直さなくても入るようにする
function load(): { urls: string[] } | { error: string } {
  try {
    const urls = (JSON.parse(readFileSync(dataPath, "utf8")) as { url: string }[]).map((item) => item.url);
    return urls.length > 0 ? { urls } : { error: `No favorites in \`${dataPath}\`. Run \`npm run import-favorites\`.` };
  } catch (e) {
    return { error: `Could not read \`${dataPath}\`: ${e instanceof Error ? e.message : e}` };
  }
}

export const useFavorites = () => useState(load)[0];

export const ErrorView = ({ error }: { error: string }) => <Detail markdown={`# No LGTM images\n\n${error}`} />;

export const toMarkdown = (url: string) => `![LGTM](${url})`;

// 一覧とランダムの両方で同じ操作にそろえる
export function ImageActions({ url }: { url: string }) {
  return (
    <>
      <Action.Paste title="Paste Markdown" content={toMarkdown(url)} />
      <Action.CopyToClipboard title="Copy Markdown" content={toMarkdown(url)} />
      <Action.OpenInBrowser url={url} shortcut={{ modifiers: ["cmd"], key: "o" }} />
    </>
  );
}
