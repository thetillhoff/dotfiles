#!/usr/bin/env node
// Comparison sheet for SVG marks: node sheet.js out.html a.svg b.svg ...
const fs = require("fs");
const path = require("path");
const [out, ...files] = process.argv.slice(2);
if (!out || !files.length) {
  console.error("usage: node sheet.js out.html mark.svg [more.svg]");
  process.exit(1);
}

const img = (src, size, style = "") =>
  `<img src="${src}" width="${size}" height="${size}" style="${style}" alt="">`;

const rows = files
  .map((file) => {
    const src =
      "data:image/svg+xml;base64," + fs.readFileSync(file).toString("base64");
    // The canvas shows the real pixels of a 16px render, enlarged.
    const pixels = `<canvas width="16" height="16" data-src="${src}"></canvas>`;
    const surface = (bg) =>
      `<td style="background:${bg}">${[128, 32, 16].map((s) => img(src, s)).join("")}${pixels}</td>`;
    return `<tr><th>${path.basename(file, ".svg")}</th>${surface("#fff")}${surface("#202124")}
<td>${img(src, 96, "border-radius:50%")}</td>
<td><span class="safe">${img(src, 96)}</span></td>
<td>${img(src, 96, "filter:grayscale(1)")}</td></tr>`;
  })
  .join("\n");

fs.writeFileSync(
  out,
  `<!doctype html><meta charset="utf-8"><style>
body{font:14px system-ui,sans-serif;background:#ddd;color:#111;margin:16px}
table{border-collapse:collapse;background:#eee}
th,td{border:1px solid #999;padding:12px;white-space:nowrap;text-align:left}
img,canvas{vertical-align:middle;margin-right:16px}
canvas{width:96px;height:96px;image-rendering:pixelated}
.safe{position:relative;display:inline-block;width:96px;height:96px}
.safe img{margin:0}
.safe::after{content:"";position:absolute;inset:10%;border:1px dashed #f0f;border-radius:50%}
</style>
<table><tr><th>mark</th><th>light: 128, 32, 16, 16 enlarged</th><th>dark: same</th>
<th>circle crop</th><th>maskable safe zone</th><th>grey</th></tr>
${rows}</table>
<script>
for (const c of document.querySelectorAll("canvas")) {
  const i = new Image();
  i.onload = () => c.getContext("2d").drawImage(i, 0, 0, 16, 16);
  i.src = c.dataset.src;
}
</script>`,
);
console.log(out);
