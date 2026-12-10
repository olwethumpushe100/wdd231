import { escapeHtml } from "./utils.js";

const WIDTH = 300;
const HEIGHT = 400;
const CELL = 24;
const GRID = 7;
const cache = new Map();

/** Turns a string into a repeatable 32-bit number (FNV-1a). */
function hashString(text) {
  let hash = 2166136261;
  for (const char of text) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** Small seeded random number generator (mulberry32). */
function createRandom(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Splits a title into one or two balanced lines. */
function splitTitle(title) {
  const words = title.split(" ");
  if (words.length === 1) {
    return [title];
  }
  let best = [title];
  let bestLongest = Infinity;
  for (let index = 1; index < words.length; index += 1) {
    const lines = [words.slice(0, index).join(" "), words.slice(index).join(" ")];
    const longest = Math.max(lines[0].length, lines[1].length);
    if (longest < bestLongest) {
      best = lines;
      bestLongest = longest;
    }
  }
  return best;
}

/** Builds the pixel-sprite rectangles, mirrored left to right. */
function buildSprite(game, random) {
  const [, accent] = game.colors;
  const startX = (WIDTH - GRID * CELL) / 2;
  const startY = 52;
  const half = Math.ceil(GRID / 2);
  const rects = [];
  for (let row = 0; row < GRID; row += 1) {
    for (let col = 0; col < half; col += 1) {
      if (random() > 0.5) {
        const fill = random() > 0.8 ? "#ffffff" : accent;
        const mirrored = GRID - 1 - col;
        const columns = col === mirrored ? [col] : [col, mirrored];
        columns.forEach((column) => {
          rects.push(
            `<rect x="${startX + column * CELL}" y="${startY + row * CELL}" width="${CELL}" height="${CELL}" fill="${fill}"/>`
          );
        });
      }
    }
  }
  return rects.join("");
}

/** Scatters a few tiny stars around the sprite. */
function buildStars(random) {
  return Array.from({ length: 12 }, () => {
    const x = Math.floor(random() * 28) * 10 + 10;
    const y = Math.floor(random() * 22) * 10 + 10;
    return `<rect x="${x}" y="${y}" width="4" height="4" fill="#ffffff" opacity="0.5"/>`;
  }).join("");
}

/**
 * Creates a bespoke pixel-art cover for a game as a data-URI SVG.
 * The artwork is generated from the game's id and colors, so it needs no files.
 * @param {{id: string, title: string, genre: string, colors: string[]}} game
 * @returns {string}
 */
export function coverUri(game) {
  if (cache.has(game.id)) {
    return cache.get(game.id);
  }

  const random = createRandom(hashString(game.id));
  const [base, accent] = game.colors;
  const lines = splitTitle(game.title);
  const longest = Math.max(...lines.map((line) => line.length));
  const fontSize = longest <= 7 ? 40 : longest <= 9 ? 34 : 28;
  const firstBaseline = lines.length === 2 ? 312 : 335;
  const titleText = lines
    .map((line, index) => {
      const y = Math.round(firstBaseline + index * fontSize * 1.05);
      return `<text x="150" y="${y}" text-anchor="middle" font-size="${fontSize}" font-weight="700" fill="#ffffff">${escapeHtml(line)}</text>`;
    })
    .join("");

  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}" shape-rendering="crispEdges" font-family="Verdana, Arial, sans-serif">`,
    `<defs><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000000" stop-opacity="0"/><stop offset="1" stop-color="#000000" stop-opacity="0.55"/></linearGradient></defs>`,
    `<rect width="${WIDTH}" height="${HEIGHT}" fill="${base}"/>`,
    `<rect width="${WIDTH}" height="${HEIGHT}" fill="url(#fade)"/>`,
    buildStars(random),
    buildSprite(game, random),
    `<rect y="262" width="${WIDTH}" height="138" fill="#000000" opacity="0.55"/>`,
    titleText,
    `<text x="150" y="388" text-anchor="middle" font-size="13" letter-spacing="2" fill="${accent}">${escapeHtml(game.genre.toUpperCase())}</text>`,
    `<rect x="3" y="3" width="${WIDTH - 6}" height="${HEIGHT - 6}" fill="none" stroke="${accent}" stroke-width="6"/>`,
    `</svg>`
  ].join("");

  const uri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  cache.set(game.id, uri);
  return uri;
}
