// lgtm.config.json がなければ、リポジトリの直下の lgtmoon.json を指して作る
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const file = path.join(root, "lgtm.config.json");
if (!fs.existsSync(file)) {
  fs.writeFileSync(file, JSON.stringify({ dataPath: path.join(root, "lgtmoon.json") }, null, 2) + "\n");
  console.log(`Created ${file}`);
}
