/*
  Writes the lists from js/data.js into index.html, so crawlers that don't run
  JavaScript can read them. Run after every change to js/data.js or js/render.js:
    node scripts/prerender.js
*/
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");

const ctx = {};
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ["js/data.js", "js/render.js"]) vm.runInContext(read(f), ctx, { filename: f });

let html = read("index.html");
for (const [id, render] of Object.entries(ctx.RENDER)) {
  const [open, close] = [`<!--${id}-->`, `<!--/${id}-->`];
  const a = html.indexOf(open), b = html.indexOf(close);
  if (a < 0 || b < a) throw new Error(`Markers for "${id}" not found in index.html`);
  html = html.slice(0, a + open.length) + render() + html.slice(b);
}
fs.writeFileSync(path.join(root, "index.html"), html);
console.log("index.html updated");
