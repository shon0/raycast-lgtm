import { Action, ActionPanel, Detail, Icon } from "@raycast/api";
import { randomInt } from "crypto";
import { useState } from "react";
import { ErrorView, ImageActions, toMarkdown, useFavorites } from "./images";

// 選び直しで同じ画像が続かないように、今の画像を除いて選ぶ
function pickOther(current: number, length: number) {
  if (length < 2) return current;
  const next = randomInt(length - 1);
  return next >= current ? next + 1 : next;
}

export default function Command() {
  const favorites = useFavorites();
  return "error" in favorites ? <ErrorView error={favorites.error} /> : <RandomImage urls={favorites.urls} />;
}

function RandomImage({ urls }: { urls: string[] }) {
  const [index, setIndex] = useState(() => randomInt(urls.length));
  const url = urls[index];
  return (
    <Detail
      markdown={toMarkdown(url)}
      navigationTitle={`LGTM ${index + 1} / ${urls.length}`}
      actions={
        <ActionPanel>
          <ImageActions url={url} />
          <Action
            icon={Icon.Shuffle}
            title="Pick Another"
            shortcut={{ modifiers: ["cmd"], key: "r" }}
            onAction={() => setIndex(pickOther(index, urls.length))}
          />
        </ActionPanel>
      }
    />
  );
}
