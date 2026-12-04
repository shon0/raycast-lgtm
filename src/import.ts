import { showHUD, showToast, Toast } from "@raycast/api";
import { readFavorites } from "../scripts/read-lgtmoon";
import { addToFile } from "../scripts/update";
import { dataPath } from "./images";

export default async function Command() {
  try {
    const { before, after } = addToFile(dataPath, readFavorites());
    await showHUD(`Added ${after - before} favorites (${after} total)`);
  } catch (e) {
    await showToast({ style: Toast.Style.Failure, title: "Could not import favorites", message: e instanceof Error ? e.message : String(e) });
  }
}
