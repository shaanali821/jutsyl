import { readFile, writeFile } from "node:fs/promises";

const data = new URL("../../web/src/data/", import.meta.url);
const sources = new Set();
function collect(value) {
  if (typeof value === "string" && value.startsWith("https://")) {
    const url = new URL(value);
    if (/\.pdf$/i.test(url.pathname)) {
      url.hash = "";
      sources.add(url.href);
    }
  } else if (value && typeof value === "object") {
    Object.values(value).forEach(collect);
  }
}
for (const name of ["syllabi", "papers", "cec-midsems", "jut-bulletins", "timetables"]) {
  collect(JSON.parse(await readFile(new URL(name + ".json", data), "utf8")));
}
const calendar = await readFile(new URL("../../web/src/Calendar.tsx", import.meta.url), "utf8");
for (const [url] of calendar.matchAll(/https:\/\/[^"\s]+/g)) collect(url);
const worker = await readFile(new URL("./service.mjs", import.meta.url), "utf8");
await writeFile(process.argv[2], "const catalogue = new Set(" + JSON.stringify([...sources].sort()) + ");\n" + worker);
console.log("Listed PDF sources:", sources.size);
