import { readFile, writeFile } from "node:fs/promises";

const root = new URL("./", import.meta.url);
const template = await readFile(new URL("film.html", root), "utf8");
let offline = template;
let web = template.replace(/(img|media|font)-src data:/g, "$1-src 'self' data:");

/** @param {string} tag Template placeholder.
 *  @param {string} name File in assets.
 *  @param {string} mime Browser media type.
 *  @returns {Promise<void>} */
async function include(tag, name, mime) {
  const path = "assets/" + name;
  const bytes = await readFile(new URL(path, root));
  web = web.replaceAll(tag, path);
  offline = offline.replaceAll(tag, "data:" + mime + ";base64," + bytes.toString("base64"));
}

for (const [tag, id] of template.matchAll(/\{photo:([a-f0-9]+)\}/g)) {
  await include(tag, id + ".webp", "image/webp");
}
for (const family of ["cormorant-garamond", "dm-sans"]) {
  await include("{font:" + family + "}", family + ".woff2", "font/woff2");
  const license = await readFile(new URL("assets/" + family + "-LICENSE.txt", root), "utf8");
  offline += "\n<!-- " + license + " -->";
}
await include("{soundtrack}", "Pesamale.mp3", "audio/mpeg");
await writeFile(new URL("index.html", root), web);
await writeFile(new URL("Oru-Hello.html", root), offline);
