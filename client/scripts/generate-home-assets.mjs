/**
 * Home page decorative assets — matches 妙记 warm coral theme.
 */
import sharp from "sharp";
import { mkdir } from "fs/promises";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, "../src/static/home");

const CORAL = "#ff7f6b";
const PEACH = "#ffb088";
const SOFT = "#cc9a92";
const LIGHT = "#fff0eb";
const PAGE = "#fff8f4";

const headerBgSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="750" height="1624" viewBox="0 0 750 1624" fill="none">
  <defs>
    <linearGradient id="bg" x1="375" y1="0" x2="375" y2="1624" gradientUnits="userSpaceOnUse">
      <stop stop-color="${LIGHT}"/>
      <stop offset="0.18" stop-color="${PAGE}"/>
      <stop offset="1" stop-color="${PAGE}"/>
    </linearGradient>
    <linearGradient id="g1" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${CORAL}" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="${PEACH}" stop-opacity="0.12"/>
    </linearGradient>
    <linearGradient id="g2" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${PEACH}" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="${CORAL}" stop-opacity="0.08"/>
    </linearGradient>
  </defs>
  <rect width="750" height="1624" fill="url(#bg)"/>
  <circle cx="620" cy="120" r="72" fill="url(#g1)"/>
  <circle cx="88" cy="280" r="56" fill="url(#g2)"/>
  <circle cx="680" cy="320" r="28" fill="${SOFT}" fill-opacity="0.12"/>

  <g transform="translate(560 156) rotate(8)">
    <rect width="72" height="80" rx="14" fill="#fff" fill-opacity="0.85"/>
    <rect width="72" height="22" rx="14" fill="${CORAL}" fill-opacity="0.35"/>
    <circle cx="20" cy="11" r="3" fill="#fff" fill-opacity="0.9"/>
    <circle cx="36" cy="11" r="3" fill="#fff" fill-opacity="0.9"/>
    <circle cx="52" cy="11" r="3" fill="#fff" fill-opacity="0.9"/>
    <rect x="14" y="34" width="14" height="12" rx="4" fill="${SOFT}" fill-opacity="0.35"/>
    <rect x="32" y="34" width="14" height="12" rx="4" fill="${SOFT}" fill-opacity="0.35"/>
    <rect x="50" y="34" width="14" height="12" rx="4" fill="${SOFT}" fill-opacity="0.35"/>
    <rect x="14" y="52" width="14" height="12" rx="4" fill="${SOFT}" fill-opacity="0.25"/>
    <rect x="32" y="52" width="14" height="12" rx="4" fill="${SOFT}" fill-opacity="0.25"/>
  </g>

  <g transform="translate(48 110) rotate(-18)">
    <rect x="0" y="8" width="56" height="12" rx="6" fill="${CORAL}" fill-opacity="0.45"/>
    <polygon points="56,8 66,14 56,20" fill="${PEACH}" fill-opacity="0.55"/>
  </g>

  <circle cx="520" cy="290" r="5" fill="${CORAL}" fill-opacity="0.2"/>
  <circle cx="180" cy="128" r="4" fill="${PEACH}" fill-opacity="0.28"/>
  <circle cx="420" cy="108" r="3" fill="${SOFT}" fill-opacity="0.32"/>
</svg>`;

const journalIconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" fill="none">
  <defs>
    <linearGradient id="gBook" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${CORAL}"/>
      <stop offset="100%" stop-color="${PEACH}"/>
    </linearGradient>
  </defs>
  <rect x="10" y="8" width="44" height="48" rx="10" fill="url(#gBook)"/>
  <rect x="10" y="8" width="12" height="48" rx="10" fill="#fff" fill-opacity="0.18"/>
  <line x1="22" y1="18" x2="22" y2="46" stroke="#fff" stroke-opacity="0.35" stroke-width="1.5"/>
  <rect x="28" y="20" width="20" height="4" rx="2" fill="#fff" fill-opacity="0.85"/>
  <rect x="28" y="28" width="16" height="3" rx="1.5" fill="#fff" fill-opacity="0.65"/>
  <rect x="28" y="35" width="18" height="3" rx="1.5" fill="#fff" fill-opacity="0.65"/>
</svg>`;

const sparkleIconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32" fill="none">
  <path d="M16 4l2.2 6.8L25 13l-6.8 2.2L16 22l-2.2-6.8L7 13l6.8-2.2L16 4z" fill="${SOFT}" fill-opacity="0.75"/>
</svg>`;

async function main() {
  await mkdir(OUT_DIR, { recursive: true });

  await sharp(Buffer.from(headerBgSvg)).png().toFile(join(OUT_DIR, "header-bg.png"));
  await sharp(Buffer.from(journalIconSvg)).png().toFile(join(OUT_DIR, "icon-journal.png"));
  await sharp(Buffer.from(sparkleIconSvg)).png().toFile(join(OUT_DIR, "icon-sparkle.png"));

  console.log(`Generated home assets in ${OUT_DIR}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
