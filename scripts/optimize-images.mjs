// Generates the WebP derivatives served by the carousel and the app cards.
//
// The source files in public/ are full-size exports (up to 1678px wide and 3MB
// each) while the carousel renders them at ~180px and the app icons at 44px, so
// shipping the originals meant downloading ~11MB to paint a few thumbnails.
// Run `npm run optimize:images` after adding or replacing a source image.

import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const PUBLIC_DIR = path.join(process.cwd(), "public");
const OUT_DIR = path.join(PUBLIC_DIR, "img");

// Carousel blocks are ~180px wide on desktop (560px grid / 3) and 340px on
// phones, so 360w covers desktop retina and 720w covers phone retina.
const CAROUSEL_WIDTHS = [360, 720];
const CAROUSEL_SOURCES = [
  "1a.jpg",
  "1b.jpg",
  "1c.jpg",
  "2a.jpg",
  "2b.jpg",
  "2c.jpg",
  "3a.jpg",
  "3b.jpg",
  "3c.jpg",
];

// App icons render at 44px and the note avatar at 56px; 128w covers 2-3x.
const ICON_WIDTH = 128;
const ICON_SOURCES = ["ari.png", "moji.png", "guessmii.png", "note.png"];

// The fixed body::before background covers the viewport, so it is sized by
// device pixel ratio rather than by a CSS box: 1600w for 1x, 2560w for 2x.
const BACKGROUND_WIDTHS = [1600, 2560];

// The portrait renders at 180px and the flipbook pages at 200px square.
const FIXED_WIDTH_SOURCES = [
  ["mck.jpg", 400],
  ["1pg.jpg", 400],
  ["2pg.jpg", 400],
  ["3pg.jpg", 400],
  ["4pg.jpg", 400],
];

async function emit(source, width, quality) {
  const name = path.parse(source).name;
  const out = path.join(OUT_DIR, `${name}-${width}.webp`);

  const info = await sharp(path.join(PUBLIC_DIR, source))
    .resize({ width, withoutEnlargement: true })
    .webp({ quality })
    .toFile(out);

  console.log(
    `${source} -> img/${name}-${width}.webp (${(info.size / 1024).toFixed(1)} KB)`,
  );
}

await mkdir(OUT_DIR, { recursive: true });

for (const source of CAROUSEL_SOURCES) {
  for (const width of CAROUSEL_WIDTHS) {
    await emit(source, width, 78);
  }
}

for (const source of ICON_SOURCES) {
  await emit(source, ICON_WIDTH, 90);
}

for (const width of BACKGROUND_WIDTHS) {
  await emit("bg.jpg", width, 72);
}

for (const [source, width] of FIXED_WIDTH_SOURCES) {
  await emit(source, width, 82);
}
