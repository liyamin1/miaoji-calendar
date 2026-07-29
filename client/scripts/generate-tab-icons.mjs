/**
 * Generate WeChat tabBar icons matching 妙记 avatar style:
 * warm coral gradient (#ff7f6b → #ffb088), rounded soft shapes.
 */
import sharp from "sharp";
import { mkdir } from "fs/promises";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, "../src/static/tab");
const SIZE = 81;

const GRAY = "#999999";
const CORAL = "#ff7f6b";
const PEACH = "#ffb088";

function svgWrap(content, size = SIZE) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 81 81" fill="none">
  ${content}
</svg>`;
}

function gradientDef(id) {
  return `<defs>
    <linearGradient id="${id}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${CORAL}"/>
      <stop offset="100%" stop-color="${PEACH}"/>
    </linearGradient>
  </defs>`;
}

const icons = {
  home: {
    inactive: svgWrap(`
      <rect x="18" y="16" width="45" height="49" rx="8" stroke="${GRAY}" stroke-width="3.5" fill="none"/>
      <path d="M18 28h45" stroke="${GRAY}" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="30" cy="22" r="2.5" fill="${GRAY}"/>
      <circle cx="40.5" cy="22" r="2.5" fill="${GRAY}"/>
      <circle cx="51" cy="22" r="2.5" fill="${GRAY}"/>
      <rect x="26" y="36" width="10" height="9" rx="2.5" fill="${GRAY}"/>
      <rect x="45" y="36" width="10" height="9" rx="2.5" fill="${GRAY}"/>
      <rect x="26" y="50" width="10" height="9" rx="2.5" fill="${GRAY}"/>
      <rect x="45" y="50" width="10" height="9" rx="2.5" fill="${GRAY}"/>
    `),
    active: svgWrap(`
      ${gradientDef("gHome")}
      <rect x="18" y="16" width="45" height="49" rx="8" fill="url(#gHome)"/>
      <path d="M18 28h45" stroke="#fff" stroke-width="3" stroke-opacity="0.85"/>
      <circle cx="30" cy="22" r="2.5" fill="#fff" fill-opacity="0.9"/>
      <circle cx="40.5" cy="22" r="2.5" fill="#fff" fill-opacity="0.9"/>
      <circle cx="51" cy="22" r="2.5" fill="#fff" fill-opacity="0.9"/>
      <rect x="26" y="36" width="10" height="9" rx="2.5" fill="#fff"/>
      <rect x="45" y="36" width="10" height="9" rx="2.5" fill="#fff"/>
      <rect x="26" y="50" width="10" height="9" rx="2.5" fill="#fff"/>
      <rect x="45" y="50" width="10" height="9" rx="2.5" fill="#fff"/>
    `),
  },
  record: {
    inactive: svgWrap(`
      <rect x="20" y="14" width="41" height="53" rx="8" stroke="${GRAY}" stroke-width="3.5" fill="none"/>
      <path d="M30 26h21M30 36h21M30 46h14" stroke="${GRAY}" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M52 52l8 8" stroke="${GRAY}" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M48 48l4 4-8 8-4-4z" fill="${GRAY}"/>
    `),
    active: svgWrap(`
      ${gradientDef("gRecord")}
      <rect x="20" y="14" width="41" height="53" rx="8" fill="url(#gRecord)"/>
      <path d="M30 26h21M30 36h21M30 46h14" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
      <circle cx="56" cy="56" r="10" fill="#fff"/>
      <path d="M53 56l2 2 4-5" stroke="${CORAL}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    `),
  },
  profile: {
    inactive: svgWrap(`
      <circle cx="40.5" cy="40.5" r="24" stroke="${GRAY}" stroke-width="3.5" fill="none"/>
      <circle cx="40.5" cy="34" r="8" stroke="${GRAY}" stroke-width="3.5" fill="none"/>
      <path d="M26 56c2.5-8 8.5-12 14.5-12s12 4 14.5 12" stroke="${GRAY}" stroke-width="3.5" stroke-linecap="round" fill="none"/>
    `),
    active: svgWrap(`
      ${gradientDef("gProfile")}
      <circle cx="40.5" cy="40.5" r="24" fill="url(#gProfile)"/>
      <circle cx="40.5" cy="34" r="7" fill="#fff"/>
      <path d="M28 54c2-6 6.5-9 12.5-9s10.5 3 12.5 9" fill="#fff"/>
    `),
  },
};

async function svgToPng(svg, outputPath) {
  await sharp(Buffer.from(svg)).png().toFile(outputPath);
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });

  for (const [name, variants] of Object.entries(icons)) {
    await svgToPng(variants.inactive, join(OUT_DIR, `${name}.png`));
    await svgToPng(variants.active, join(OUT_DIR, `${name}-active.png`));
  }

  console.log(`Generated 6 tab icons in ${OUT_DIR}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
