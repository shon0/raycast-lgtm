import { Action } from "@raycast/api";
import favorites from "../assets/lgtmoon.json";

export const urls = favorites.map((item) => item.url);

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
