import { Action, ActionPanel, Detail, Grid, Icon } from "@raycast/api";
import { ErrorView, ImageActions, toMarkdown, useFavorites } from "./images";
import RandomImage from "./index";

export default function Command() {
  const favorites = useFavorites();
  if ("error" in favorites) return <ErrorView error={favorites.error} />;
  const { urls } = favorites;
  return (
    <Grid columns={5} searchBarPlaceholder="Search by image number">
      {urls.map((url) => (
        <Grid.Item
          key={url}
          content={url}
          // 画像に名前がないので、URL の末尾の番号で絞り込めるようにする
          keywords={[url.split("/").pop() ?? url]}
          actions={
            <ActionPanel>
              <ImageActions url={url} />
              <Action.Push
                icon={Icon.Eye}
                title="Show Large"
                shortcut={{ modifiers: ["cmd"], key: "y" }}
                target={
                  <Detail
                    markdown={toMarkdown(url)}
                    actions={
                      <ActionPanel>
                        <ImageActions url={url} />
                      </ActionPanel>
                    }
                  />
                }
              />
              <Action.Push
                icon={Icon.Shuffle}
                title="Pick Random"
                shortcut={{ modifiers: ["cmd"], key: "r" }}
                target={<RandomImage />}
              />
            </ActionPanel>
          }
        />
      ))}
    </Grid>
  );
}
