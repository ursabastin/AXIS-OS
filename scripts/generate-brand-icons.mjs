#!/usr/bin/env node
/**
 * Extracts the exact charcoal organic ring mark from the source logo image onto a
 * clean transparent canvas (removing the beige paper backdrop with smooth alpha anti-aliasing),
 * then generates all Windows (.ico/.png), Web/PWA (.png), and Android adaptive launcher icons.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const srcArg = process.argv[2];
if (!srcArg || !fs.existsSync(srcArg)) {
  throw new Error("Pass path to the source logo image as argv[2].");
}

// 1. Read raw pixels and turn parchment background transparent while preserving smooth charcoal anti-aliasing
const { data, info } = await sharp(srcArg).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const rgba = Buffer.alloc(info.width * info.height * 4);

let minX = info.width,
  minY = info.height,
  maxX = 0,
  maxY = 0;

for (let y = 0; y < info.height; y++) {
  for (let x = 0; x < info.width; x++) {
    const idx = (y * info.width + x) * 4;
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;

    // Background is ~226-232 luminance; logo charcoal stroke is ~28-60 luminance.
    // Smooth ramp between lum=80 (fully opaque #1C1C1A) and lum=205 (fully transparent).
    let alpha = 0;
    if (lum <= 80) {
      alpha = 255;
    } else if (lum < 205) {
      alpha = Math.round(((205 - lum) / (205 - 80)) * 255);
    }

    rgba[idx] = 28; // #1C1C1A charcoal matching the uploaded mark
    rgba[idx + 1] = 28;
    rgba[idx + 2] = 26;
    rgba[idx + 3] = alpha;

    if (alpha > 20) {
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }
}

const cropW = maxX - minX + 1;
const cropH = maxY - minY + 1;
const pad = Math.round(Math.max(cropW, cropH) * 0.12);
const extractLeft = Math.max(0, minX - pad);
const extractTop = Math.max(0, minY - pad);
const extractW = Math.min(info.width - extractLeft, cropW + pad * 2);
const extractH = Math.min(info.height - extractTop, cropH + pad * 2);

const transparentSquareMark = await sharp(rgba, {
  raw: { width: info.width, height: info.height, channels: 4 },
})
  .extract({ left: extractLeft, top: extractTop, width: extractW, height: extractH })
  .resize(512, 512, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .png()
  .toBuffer();

// Save transparent mark for in-app UI & favicon
fs.mkdirSync(path.join(root, "public"), { recursive: true });
fs.mkdirSync(path.join(root, "build"), { recursive: true });
fs.writeFileSync(path.join(root, "public", "axis-logo-mark.png"), transparentSquareMark);

// Create crisp off-white (#FAF9F7) rounded-square app icon (512x512) for Windows & PWA
const roundedBgSvg = Buffer.from(
  `<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
    <rect x="8" y="8" width="496" height="496" rx="96" fill="#FAF9F7" stroke="#E6E4DF" stroke-width="10"/>
  </svg>`
);

const resizedMarkForTile = await sharp(transparentSquareMark)
  .resize(348, 348, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .png()
  .toBuffer();

const appIcon512 = await sharp(roundedBgSvg)
  .composite([{ input: resizedMarkForTile, gravity: "center" }])
  .png()
  .toBuffer();

fs.writeFileSync(path.join(root, "build", "icon.png"), appIcon512);
fs.writeFileSync(path.join(root, "public", "icon-512.png"), appIcon512);

// Build multi-resolution Windows .ico (16, 32, 48, 64, 128, 256 PNG-in-ICO format)
const icoSizes = [16, 32, 48, 64, 128, 256];
const pngBuffers = [];
for (const sz of icoSizes) {
  pngBuffers.push(await sharp(appIcon512).resize(sz, sz).png().toBuffer());
}

function packIco(sizes, bufs) {
  const count = sizes.length;
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type 1 = ICO
  header.writeUInt16LE(count, 4);

  const dirEntries = [];
  let offset = 6 + count * 16;
  for (let i = 0; i < count; i++) {
    const entry = Buffer.alloc(16);
    const sz = sizes[i];
    entry.writeUInt8(sz === 256 ? 0 : sz, 0);
    entry.writeUInt8(sz === 256 ? 0 : sz, 1);
    entry.writeUInt8(0, 2); // palette
    entry.writeUInt8(0, 3); // reserved
    entry.writeUInt16LE(1, 4); // planes
    entry.writeUInt16LE(32, 6); // bpp
    entry.writeUInt32LE(bufs[i].length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += bufs[i].length;
    dirEntries.push(entry);
  }
  return Buffer.concat([header, ...dirEntries, ...bufs]);
}

fs.writeFileSync(path.join(root, "build", "icon.ico"), packIco(icoSizes, pngBuffers));

// Generate Android launcher & adaptive foreground icons across all densities
const androidRes = path.join(root, "android", "app", "src", "main", "res");
const androidDensities = [
  { folder: "mipmap-mdpi", launcher: 48, fg: 108 },
  { folder: "mipmap-hdpi", launcher: 72, fg: 162 },
  { folder: "mipmap-xhdpi", launcher: 96, fg: 216 },
  { folder: "mipmap-xxhdpi", launcher: 144, fg: 324 },
  { folder: "mipmap-xxxhdpi", launcher: 192, fg: 432 },
];

for (const d of androidDensities) {
  const dir = path.join(androidRes, d.folder);
  if (!fs.existsSync(dir)) continue;

  const flatTile = await sharp({
    create: { width: d.launcher, height: d.launcher, channels: 4, background: "#FAF9F7" },
  })
    .composite([
      {
        input: await sharp(transparentSquareMark)
          .resize(Math.round(d.launcher * 0.68), Math.round(d.launcher * 0.68))
          .png()
          .toBuffer(),
        gravity: "center",
      },
    ])
    .png()
    .toBuffer();

  const roundMask = Buffer.from(
    `<svg width="${d.launcher}" height="${d.launcher}" xmlns="http://www.w3.org/2000/svg">
      <circle cx="${d.launcher / 2}" cy="${d.launcher / 2}" r="${d.launcher / 2}" fill="#fff"/>
    </svg>`
  );
  const roundTile = await sharp(flatTile)
    .composite([{ input: roundMask, blend: "dest-in" }])
    .png()
    .toBuffer();

  const fgCanvas = await sharp({
    create: { width: d.fg, height: d.fg, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([
      {
        input: await sharp(transparentSquareMark)
          .resize(Math.round(d.fg * 0.56), Math.round(d.fg * 0.56))
          .png()
          .toBuffer(),
        gravity: "center",
      },
    ])
    .png()
    .toBuffer();

  fs.writeFileSync(path.join(dir, "ic_launcher.png"), flatTile);
  fs.writeFileSync(path.join(dir, "ic_launcher_round.png"), roundTile);
  fs.writeFileSync(path.join(dir, "ic_launcher_foreground.png"), fgCanvas);
}

console.log("Generated transparent brand mark, Windows .ico/.png, PWA icon, and Android mipmap icons.");
