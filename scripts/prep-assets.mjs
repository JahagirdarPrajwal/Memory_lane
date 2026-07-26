import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Jimp } from "jimp";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cutoutSource = path.join(root, "cutouts");
const referenceSource = path.join(root, "reference");
const whatsappSource = path.join(root, "WhatsApp stickers");
const cutoutOutput = path.join(root, "public", "cutouts");
const starOutput = path.join(root, "public", "stickers", "stars");
const pebbleOutput = path.join(root, "public", "stickers", "pebbles");
const whatsappOutput = path.join(root, "public", "stickers", "whatsapp");

const isBlackBackground = (r, g, b) =>
  Math.max(r, g, b) < 92 && Math.max(r, g, b) - Math.min(r, g, b) < 38;

const isWhiteBackground = (r, g, b) =>
  Math.min(r, g, b) > 218 && Math.max(r, g, b) - Math.min(r, g, b) < 44;

function removeEdgeBackground(image, mode) {
  const { width, height, data } = image.bitmap;
  const total = width * height;
  const queued = new Uint8Array(total);
  const queue = new Int32Array(total);
  let read = 0;
  let write = 0;
  const matches = mode === "black" ? isBlackBackground : isWhiteBackground;

  const enqueue = (index) => {
    if (queued[index]) return;
    const offset = index * 4;
    if (!matches(data[offset], data[offset + 1], data[offset + 2])) return;
    queued[index] = 1;
    queue[write++] = index;
  };

  for (let x = 0; x < width; x += 1) {
    enqueue(x);
    enqueue((height - 1) * width + x);
  }
  for (let y = 0; y < height; y += 1) {
    enqueue(y * width);
    enqueue(y * width + width - 1);
  }

  while (read < write) {
    const index = queue[read++];
    const x = index % width;
    const y = Math.floor(index / width);
    data[index * 4 + 3] = 0;
    if (x > 0) enqueue(index - 1);
    if (x + 1 < width) enqueue(index + 1);
    if (y > 0) enqueue(index - width);
    if (y + 1 < height) enqueue(index + width);
  }

  return image;
}

function alphaBounds(image) {
  const { width, height, data } = image.bitmap;
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (data[(y * width + x) * 4 + 3] > 10) {
        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        maxX = Math.max(maxX, x);
        maxY = Math.max(maxY, y);
      }
    }
  }

  if (maxX < minX || maxY < minY) return null;
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

function findComponents(image, minPixels = 24) {
  const { width, height, data } = image.bitmap;
  const visited = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  const components = [];
  const isOpaque = (index) => data[index * 4 + 3] > 10;

  for (let start = 0; start < width * height; start += 1) {
    if (visited[start] || !isOpaque(start)) continue;

    let read = 0;
    let write = 0;
    let pixels = 0;
    let minX = width;
    let minY = height;
    let maxX = -1;
    let maxY = -1;
    visited[start] = 1;
    queue[write++] = start;

    while (read < write) {
      const index = queue[read++];
      const x = index % width;
      const y = Math.floor(index / width);
      pixels += 1;
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);

      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (dx === 0 && dy === 0) continue;
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
          const next = ny * width + nx;
          if (!visited[next] && isOpaque(next)) {
            visited[next] = 1;
            queue[write++] = next;
          }
        }
      }
    }

    const w = maxX - minX + 1;
    const h = maxY - minY + 1;
    if (pixels >= minPixels && w >= 4 && h >= 4) {
      const mask = new Uint8Array(w * h);
      for (let index = 0; index < write; index += 1) {
        const sourceIndex = queue[index];
        const sourceX = sourceIndex % width;
        const sourceY = Math.floor(sourceIndex / width);
        mask[(sourceY - minY) * w + (sourceX - minX)] = 1;
      }
      components.push({ x: minX, y: minY, w, h, pixels, mask });
    }
  }

  return components.sort((a, b) => b.pixels - a.pixels);
}

async function prepareFolders() {
  for (const folder of [cutoutOutput, starOutput, pebbleOutput, whatsappOutput]) {
    await fs.rm(folder, { recursive: true, force: true });
    await fs.mkdir(folder, { recursive: true });
  }
}

async function prepareCutouts() {
  const files = (await fs.readdir(cutoutSource)).filter((file) => /\.jpe?g$/i.test(file));
  for (const file of files) {
    const image = removeEdgeBackground(await Jimp.read(path.join(cutoutSource, file)), "black");
    const bounds = alphaBounds(image);
    if (!bounds) continue;
    image.crop(bounds);
    if (image.bitmap.width > 720) image.resize({ w: 720 });
    const sourceName = path.parse(file).name;
    const displayName = sourceName === "mohit" ? "mohith" : sourceName;
    const output = path.join(cutoutOutput, `${displayName}.png`);
    await image.write(output);
    console.log(`cutout  ${path.basename(output)}`);
  }
}

async function prepareStickerSheets(prefix, count, outputFolder) {
  const manifest = [];
  for (let sheetNumber = 1; sheetNumber <= count; sheetNumber += 1) {
    const source = path.join(referenceSource, `${prefix}${sheetNumber}.jpeg`);
    const image = removeEdgeBackground(await Jimp.read(source), "white");
    const components = findComponents(image);

    for (let index = 0; index < components.length; index += 1) {
      const component = components[index];
      const sticker = image
        .clone()
        .crop({ x: component.x, y: component.y, w: component.w, h: component.h });
      for (let pixel = 0; pixel < component.mask.length; pixel += 1) {
        if (!component.mask[pixel]) sticker.bitmap.data[pixel * 4 + 3] = 0;
      }
      const fileName = `${prefix}-${sheetNumber}-${String(index + 1).padStart(2, "0")}.png`;
      await sticker.write(path.join(outputFolder, fileName));
      manifest.push({
        src: `/stickers/${prefix === "stars" ? "stars" : "pebbles"}/${fileName}`,
        width: component.w,
        height: component.h,
      });
    }
    console.log(`${prefix.padEnd(7)} sheet ${sheetNumber}: ${components.length} stickers`);
  }
  return manifest;
}

async function prepareWhatsappStickers() {
  const files = (await fs.readdir(whatsappSource))
    .filter((file) => /\.webp$/i.test(file))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  const manifest = [];
  const batchSize = 8;

  for (let start = 0; start < files.length; start += batchSize) {
    const batch = files.slice(start, start + batchSize);
    const entries = await Promise.all(
      batch.map(async (file) => {
        const outputName = file.toLowerCase();
        const outputPath = path.join(whatsappOutput, outputName);
        const info = await sharp(path.join(whatsappSource, file))
          .resize(192, 192, { fit: "inside", withoutEnlargement: true })
          .webp({ quality: 82, alphaQuality: 90, effort: 4 })
          .toFile(outputPath);
        return {
          src: `/stickers/whatsapp/${outputName}`,
          width: info.width,
          height: info.height,
        };
      }),
    );
    manifest.push(...entries);
  }

  console.log(`whatsapp ${manifest.length} optimized WebP stickers`);
  return manifest;
}

await prepareFolders();
await prepareCutouts();
const stars = await prepareStickerSheets("stars", 5, starOutput);
const pebbles = await prepareStickerSheets("pebble", 4, pebbleOutput);
const whatsapp = await prepareWhatsappStickers();
await fs.writeFile(
  path.join(root, "public", "stickers", "manifest.json"),
  JSON.stringify({ stars, pebbles, whatsapp }, null, 2),
);
console.log(
  `\nPrepared 6 cutouts, ${stars.length + pebbles.length} floating decorations, and ${whatsapp.length} WhatsApp stickers.`,
);
