import { readFile, mkdir, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = new URL("./", import.meta.url);
const album = new URL("../private-media/", root);
const fonts = new URL("../node_modules/@fontsource/", root);
const output = new URL("private-media/", root);
const { photos } = JSON.parse(await readFile(new URL("album.json", album), "utf8"));
let html = await readFile(new URL("film.html", root), "utf8");

// Only embed the selected prints. Never copy the album index into the gift.
for (const [, prefix] of html.matchAll(/\{photo:([a-f0-9]+)\}/g)) {
  const matches = photos.filter(photo => photo.id.startsWith(prefix));
  if (matches.length !== 1) throw Error("Check the selected photo " + prefix);
  const bytes = await readFile(new URL(matches[0].id + "-view.webp", album));
  html = html.replace("{photo:" + prefix + "}", "data:image/webp;base64," + bytes.toString("base64"));
}
for (const [family, weight] of [["cormorant-garamond", "600-italic"], ["dm-sans", "500-normal"]]) {
  const path = family + "/files/" + family + "-latin-" + weight + ".woff2";
  const bytes = await readFile(new URL(path, fonts));
  html = html.replace("{font:" + family + "}", "data:font/woff2;base64," + bytes.toString("base64"));
  const license = await readFile(new URL(family + "/LICENSE", fonts), "utf8");
  html += "\n<!-- " + license + " -->";
}
const track = process.argv[2] || join(homedir(), "Desktop", "pesamale-koshalworldcom_sPTTu9ws.mp3");
const music = await readFile(track);
html = html.replace("{soundtrack}", "data:audio/mpeg;base64," + music.toString("base64"));
await mkdir(output, { recursive: true });
const file = new URL("Oru-Hello.html", output);
await writeFile(file, html);
console.log(fileURLToPath(file), Buffer.byteLength(html), "bytes");
