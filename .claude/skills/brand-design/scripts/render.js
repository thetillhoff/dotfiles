#!/usr/bin/env node
// PNG and ICO icon files from one SVG: node render.js icon.svg outdir '#background'
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const [svg, out, bg] = process.argv.slice(2);
if (!svg || !out || !bg) {
  console.error("usage: node render.js icon.svg outdir '#background'");
  process.exit(1);
}
const src =
  "data:image/svg+xml;base64," + fs.readFileSync(svg).toString("base64");

// An ICO is a 22-byte header in front of one PNG.
function ico(png, size) {
  const h = Buffer.alloc(22);
  h.writeUInt16LE(1, 2);
  h.writeUInt16LE(1, 4);
  h.writeUInt8(size, 6);
  h.writeUInt8(size, 7);
  h.writeUInt16LE(1, 10);
  h.writeUInt16LE(32, 12);
  h.writeUInt32LE(png.length, 14);
  h.writeUInt32LE(22, 18);
  return Buffer.concat([h, png]);
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const png = async (size, art, background) => {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(
      `<body style="margin:0;display:grid;place-items:center;height:${size}px;background:${background || "transparent"}">` +
        `<img src="${src}" width="${art}" height="${art}">`,
    );
    return page.screenshot({ omitBackground: !background });
  };
  const save = (name, data) => fs.writeFileSync(path.join(out, name), data);

  save("favicon.ico", ico(await png(32, 32), 32));
  save("icon-192.png", await png(192, 192));
  save("icon-512.png", await png(512, 512));
  save("apple-touch-icon.png", await png(180, 140, bg));
  // A square of 288px fits inside the 409px safe circle.
  save("icon-mask.png", await png(512, 288, bg));
  await browser.close();
})();
