/**
 * Empty-state illustration for 妙记 — matches avatar / tabBar style.
 */
import sharp from "sharp";
import { mkdir } from "fs/promises";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, "../src/static");
const WIDTH = 480;
const HEIGHT = 360;

const CORAL = "#ff7f6b";
const PEACH = "#ffb088";
const LIGHT = "#fff0eb";
const GRAY = "#d1d5db";
const GRAY_LIGHT = "#e5e7eb";

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 480 360" fill="none">
  <defs>
    <linearGradient id="gMain" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${CORAL}"/>
      <stop offset="100%" stop-color="${PEACH}"/>
    </linearGradient>
    <linearGradient id="gSoft" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${CORAL}" stop-opacity="0.15"/>
      <stop offset="100%" stop-color="${PEACH}" stop-opacity="0.08"/>
    </linearGradient>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="8" stdDeviation="12" flood-color="${CORAL}" flood-opacity="0.18"/>
    </filter>
  </defs>

  <!-- soft backdrop -->
  <circle cx="240" cy="175" r="130" fill="url(#gSoft)"/>
  <circle cx="340" cy="90" r="28" fill="${CORAL}" fill-opacity="0.12"/>
  <circle cx="130" cy="260" r="18" fill="${PEACH}" fill-opacity="0.2"/>

  <!-- notebook -->
  <g filter="url(#shadow)">
    <rect x="118" y="72" width="244" height="216" rx="20" fill="#fff"/>
    <rect x="118" y="72" width="244" height="216" rx="20" stroke="${GRAY_LIGHT}" stroke-width="2"/>
  </g>

  <!-- notebook spine -->
  <rect x="118" y="72" width="28" height="216" rx="20" fill="${LIGHT}"/>
  <line x1="146" y1="88" x2="146" y2="272" stroke="${GRAY_LIGHT}" stroke-width="2"/>

  <!-- spiral rings -->
  <circle cx="132" cy="108" r="5" stroke="${GRAY}" stroke-width="2.5" fill="none"/>
  <circle cx="132" cy="138" r="5" stroke="${GRAY}" stroke-width="2.5" fill="none"/>
  <circle cx="132" cy="168" r="5" stroke="${GRAY}" stroke-width="2.5" fill="none"/>
  <circle cx="132" cy="198" r="5" stroke="${GRAY}" stroke-width="2.5" fill="none"/>
  <circle cx="132" cy="228" r="5" stroke="${GRAY}" stroke-width="2.5" fill="none"/>
  <circle cx="132" cy="258" r="5" stroke="${GRAY}" stroke-width="2.5" fill="none"/>

  <!-- empty calendar page -->
  <rect x="168" y="98" width="168" height="120" rx="12" fill="${LIGHT}" fill-opacity="0.6"/>
  <rect x="168" y="98" width="168" height="120" rx="12" stroke="${CORAL}" stroke-width="2" stroke-opacity="0.25"/>
  <line x1="168" y1="126" x2="336" y2="126" stroke="${CORAL}" stroke-width="2" stroke-opacity="0.2"/>
  <circle cx="186" cy="112" r="3" fill="${CORAL}" fill-opacity="0.35"/>
  <circle cx="202" cy="112" r="3" fill="${CORAL}" fill-opacity="0.35"/>
  <circle cx="218" cy="112" r="3" fill="${CORAL}" fill-opacity="0.35"/>

  <!-- empty grid cells (faded) -->
  <rect x="178" y="138" width="28" height="22" rx="5" fill="#fff" fill-opacity="0.8"/>
  <rect x="212" y="138" width="28" height="22" rx="5" fill="#fff" fill-opacity="0.8"/>
  <rect x="246" y="138" width="28" height="22" rx="5" fill="#fff" fill-opacity="0.8"/>
  <rect x="280" y="138" width="28" height="22" rx="5" fill="#fff" fill-opacity="0.8"/>
  <rect x="178" y="166" width="28" height="22" rx="5" fill="#fff" fill-opacity="0.8"/>
  <rect x="212" y="166" width="28" height="22" rx="5" fill="#fff" fill-opacity="0.8"/>
  <rect x="246" y="166" width="28" height="22" rx="5" fill="#fff" fill-opacity="0.8"/>
  <rect x="280" y="166" width="28" height="22" rx="5" fill="#fff" fill-opacity="0.8"/>

  <!-- blank text lines -->
  <rect x="168" y="234" width="120" height="10" rx="5" fill="${GRAY_LIGHT}"/>
  <rect x="168" y="254" width="88" height="10" rx="5" fill="${GRAY_LIGHT}"/>
  <rect x="168" y="274" width="64" height="10" rx="5" fill="${GRAY_LIGHT}"/>

  <!-- floating pen -->
  <g transform="rotate(-35 340 210)">
    <rect x="318" y="198" width="52" height="14" rx="7" fill="url(#gMain)"/>
    <polygon points="370,198 382,205 370,212" fill="${PEACH}"/>
    <rect x="318" y="201" width="10" height="8" rx="2" fill="#fff" fill-opacity="0.5"/>
  </g>

  <!-- plus badge -->
  <circle cx="352" cy="118" r="28" fill="url(#gMain)"/>
  <path d="M352 106v24M340 118h24" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
</svg>`;

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  const outPath = join(OUT_DIR, "empty-records.png");
  await sharp(Buffer.from(svg)).png().toFile(outPath);
  console.log(`Generated empty illustration: ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
