import { createClient } from '@supabase/supabase-js';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const BUCKET = 'product-images';

const images = [
  {
    slug: 'single-lever-basin-faucet',
    fileName: 'hero.jpg',
    sourceUrl: 'https://live.staticflickr.com/705/22376444929_67ec1190d2_b.jpg',
    contentType: 'image/jpeg',
  },
  {
    slug: 'handheld-bidet-sprayer',
    fileName: 'hero.jpg',
    sourceUrl: 'https://upload.wikimedia.org/wikipedia/commons/a/ad/Bidee_shower.jpg',
    contentType: 'image/jpeg',
  },
  {
    slug: 'usb-c-fast-charger-20w',
    fileName: 'hero.jpg',
    sourceUrl: 'https://live.staticflickr.com/65535/49061301182_d2157de7ac.jpg',
    contentType: 'image/jpeg',
  },
  {
    slug: 'surge-extension-cord-5m',
    fileName: 'hero.jpg',
    sourceUrl: 'https://images.rawpixel.com/image_png_1300/cHJpdmF0ZS9sci9pbWFnZXMvd2Vic2l0ZS8yMDIyLTA1L2pvYjcyMC0wNjMtcC5wbmc.png',
    contentType: 'image/jpeg',
  },
  {
    slug: 'privacy-doorknob-set',
    fileName: 'hero.webp',
    sourceUrl: 'https://images.rawpixel.com/editor_1024/cHJpdmF0ZS9zdGF0aWMvaW1hZ2Uvd2Vic2l0ZS8yMDIyLTA0L2xyL3B4MTA4NzY3Mi1pbWFnZS1rd3Z3Zm94di5qcGc.jpg',
    contentType: 'image/webp',
  },
  {
    slug: 'steel-folding-chair',
    fileName: 'hero.jpg',
    sourceUrl: 'https://cdn.stocksnap.io/img-thumbs/960w/WYGOO7VVX0.jpg',
    contentType: 'image/jpeg',
  },
  {
    slug: 'magnetic-screwdriver-set-10pc',
    fileName: 'hero.jpg',
    sourceUrl: 'https://upload.wikimedia.org/wikipedia/commons/2/2d/Set_of_security_screw_driver_bits.jpg',
    contentType: 'image/jpeg',
  },
  {
    slug: 'stainless-door-hinge-4inch',
    fileName: 'hero.jpg',
    sourceUrl: 'https://cdn.stocksnap.io/img-thumbs/960w/CXYHZSYMA3.jpg',
    contentType: 'image/jpeg',
  },
  {
    slug: 'cordless-drill-18v',
    fileName: 'hero.jpg',
    sourceUrl: 'https://upload.wikimedia.org/wikipedia/commons/1/18/Cordless_drill_Metabo_BS_14%2C4_Li.JPG',
    contentType: 'image/jpeg',
  },
  {
    slug: 'pvc-pipe-1-2-inch-3m',
    fileName: 'hero.jpg',
    sourceUrl: 'https://cdn.stocksnap.io/img-thumbs/960w/J7GDUQ3PHC.jpg',
    contentType: 'image/jpeg',
  },
  {
    slug: 'led-bulb-9w-e27-2pack',
    fileName: 'hero.jpg',
    sourceUrl: 'https://live.staticflickr.com/65535/49062422971_5dfdf7c17b.jpg',
    contentType: 'image/jpeg',
  },
  {
    slug: 'floating-wall-shelf-60cm',
    fileName: 'hero.webp',
    sourceUrl: 'https://images.rawpixel.com/editor_1024/cHJpdmF0ZS9sci9pbWFnZXMvd2Vic2l0ZS8yMDIzLTA0L25nYTE3ODAzLWltYWdlLmpwZw.jpg',
    contentType: 'image/webp',
  },
];

const generatedBudgetImages = [
  { slug: 'pvc-elbow-half-inch', title: 'PVC ELBOW', accent: '#0ea5e9', art: pvcElbowArt() },
  { slug: 'cable-clips-10mm-10pc', title: 'CABLE CLIPS', accent: '#f59e0b', art: cableClipsArt() },
  { slug: 'flat-washer-assorted-10pc', title: 'FLAT WASHERS', accent: '#64748b', art: washersArt() },
  { slug: 'wood-screws-1-inch-12pc', title: 'WOOD SCREWS', accent: '#b45309', art: screwsArt() },
  { slug: 'thread-seal-tape-roll', title: 'THREAD SEAL TAPE', accent: '#38bdf8', art: threadSealTapeArt() },
  { slug: 'mini-electrical-tape-roll', title: 'ELECTRICAL TAPE', accent: '#111827', art: electricalTapeArt() },
  { slug: 'rubber-feet-4pc', title: 'RUBBER FEET', accent: '#334155', art: rubberFeetArt() },
  { slug: 'plastic-wall-plug-6mm-10pc', title: 'WALL PLUGS', accent: '#ef4444', art: wallPlugsArt() },
  { slug: 'sandpaper-sheet-120-grit', title: 'SANDPAPER 120', accent: '#d97706', art: sandpaperArt() },
  { slug: 'nylon-zip-ties-4-inch-20pc', title: 'ZIP TIES', accent: '#64748b', art: zipTiesArt() },
].map((image) => ({
  ...image,
  fileName: 'hero.png',
  contentType: 'image/png',
  generatedSvg: packshotSvg(image.title, image.accent, image.art),
}));

images.push(...generatedBudgetImages);

function packshotSvg(title, accent, art) {
  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="900" height="900" viewBox="0 0 900 900">
      <defs>
        <filter id="shadow" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="18" stdDeviation="18" flood-color="#0f172a" flood-opacity="0.18"/>
        </filter>
        <linearGradient id="card" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#ffffff"/>
          <stop offset="1" stop-color="#f8fafc"/>
        </linearGradient>
      </defs>
      <rect width="900" height="900" fill="#ffffff"/>
      <rect x="76" y="76" width="748" height="748" rx="42" fill="url(#card)" stroke="#e5e7eb" stroke-width="4"/>
      <rect x="118" y="122" width="160" height="42" rx="21" fill="${accent}"/>
      <text x="198" y="150" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="19" font-weight="800" fill="#ffffff">PRIME</text>
      <g filter="url(#shadow)">
        ${art}
      </g>
      <text x="450" y="760" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="38" font-weight="900" fill="#0f172a" letter-spacing="2">${title}</text>
      <text x="450" y="802" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="23" font-weight="800" fill="${accent}">BUDGET HARDWARE ADD-ON</text>
    </svg>
  `;
}

function pvcElbowArt() {
  return `
    <path d="M320 260 H518 C585 260 640 315 640 382 V584" fill="none" stroke="#e0f2fe" stroke-width="154" stroke-linecap="round"/>
    <path d="M320 260 H518 C585 260 640 315 640 382 V584" fill="none" stroke="#0ea5e9" stroke-width="116" stroke-linecap="round"/>
    <path d="M320 260 H518 C585 260 640 315 640 382 V584" fill="none" stroke="#bae6fd" stroke-width="64" stroke-linecap="round"/>
    <ellipse cx="320" cy="260" rx="84" ry="58" fill="#e0f2fe" stroke="#0284c7" stroke-width="18"/>
    <ellipse cx="320" cy="260" rx="40" ry="25" fill="#ffffff" stroke="#7dd3fc" stroke-width="10"/>
    <ellipse cx="640" cy="584" rx="58" ry="84" fill="#e0f2fe" stroke="#0284c7" stroke-width="18"/>
    <ellipse cx="640" cy="584" rx="25" ry="40" fill="#ffffff" stroke="#7dd3fc" stroke-width="10"/>
  `;
}

function cableClipsArt() {
  return `
    ${[250, 360, 470, 580].map((x, index) => `
      <g transform="translate(${x} ${310 + (index % 2) * 38})">
        <path d="M0 134 V62 C0 19 35 -16 78 -16 H94 C137 -16 172 19 172 62 V134" fill="none" stroke="#fef3c7" stroke-width="54" stroke-linecap="round"/>
        <path d="M0 134 V62 C0 19 35 -16 78 -16 H94 C137 -16 172 19 172 62 V134" fill="none" stroke="#f59e0b" stroke-width="32" stroke-linecap="round"/>
        <line x1="86" y1="-56" x2="86" y2="34" stroke="#94a3b8" stroke-width="16" stroke-linecap="round"/>
        <circle cx="86" cy="-64" r="20" fill="#cbd5e1" stroke="#64748b" stroke-width="8"/>
      </g>
    `).join('')}
  `;
}

function washersArt() {
  return `
    ${[
      [330, 355, 100, 48],
      [475, 330, 122, 60],
      [565, 455, 92, 43],
      [385, 515, 112, 56],
    ].map(([cx, cy, r, inner]) => `
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="#cbd5e1" stroke="#64748b" stroke-width="14"/>
      <circle cx="${cx}" cy="${cy}" r="${inner}" fill="#ffffff" stroke="#94a3b8" stroke-width="12"/>
      <path d="M${cx - r * 0.45} ${cy - r * 0.62} C${cx - r * 0.05} ${cy - r * 0.88} ${cx + r * 0.45} ${cy - r * 0.8} ${cx + r * 0.72} ${cy - r * 0.42}" fill="none" stroke="#f8fafc" stroke-width="12" stroke-linecap="round" opacity="0.75"/>
    `).join('')}
  `;
}

function screwsArt() {
  return `
    ${[
      [302, 300, -18],
      [452, 340, 8],
      [582, 292, 22],
    ].map(([x, y, rotate]) => `
      <g transform="translate(${x} ${y}) rotate(${rotate})">
        <rect x="-20" y="70" width="40" height="260" rx="20" fill="#92400e"/>
        <path d="M-20 92 L20 118 M-20 132 L20 158 M-20 172 L20 198 M-20 212 L20 238 M-20 252 L20 278" stroke="#fbbf24" stroke-width="9" stroke-linecap="round"/>
        <polygon points="-20,330 20,330 0,382" fill="#78350f"/>
        <circle cx="0" cy="35" r="58" fill="#b45309" stroke="#78350f" stroke-width="12"/>
        <rect x="-42" y="23" width="84" height="24" rx="12" fill="#fef3c7"/>
      </g>
    `).join('')}
  `;
}

function threadSealTapeArt() {
  return `
    <circle cx="450" cy="430" r="172" fill="#e0f2fe" stroke="#0284c7" stroke-width="26"/>
    <circle cx="450" cy="430" r="88" fill="#ffffff" stroke="#7dd3fc" stroke-width="18"/>
    <path d="M540 520 C620 540 654 605 626 650 C595 699 500 672 430 630" fill="#f8fafc" stroke="#94a3b8" stroke-width="13"/>
    <path d="M530 300 C580 344 604 412 590 480" fill="none" stroke="#bae6fd" stroke-width="22" stroke-linecap="round"/>
    <text x="450" y="438" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="46" font-weight="900" fill="#0284c7">PTFE</text>
  `;
}

function electricalTapeArt() {
  return `
    <circle cx="412" cy="420" r="172" fill="#111827" stroke="#020617" stroke-width="26"/>
    <circle cx="412" cy="420" r="82" fill="#ffffff" stroke="#475569" stroke-width="18"/>
    <path d="M522 530 C590 560 674 560 708 510 C740 464 692 414 630 402 L526 382" fill="#111827" stroke="#020617" stroke-width="16"/>
    <path d="M543 536 C602 550 656 540 686 506" fill="none" stroke="#475569" stroke-width="18" stroke-linecap="round"/>
    <path d="M342 306 C395 260 493 280 540 350" fill="none" stroke="#334155" stroke-width="22" stroke-linecap="round"/>
  `;
}

function rubberFeetArt() {
  return `
    ${[
      [330, 350],
      [520, 350],
      [330, 530],
      [520, 530],
    ].map(([cx, cy]) => `
      <ellipse cx="${cx}" cy="${cy + 44}" rx="86" ry="30" fill="#cbd5e1"/>
      <path d="M${cx - 76} ${cy + 38} C${cx - 58} ${cy - 48} ${cx + 58} ${cy - 48} ${cx + 76} ${cy + 38} Z" fill="#111827" stroke="#334155" stroke-width="12"/>
      <ellipse cx="${cx}" cy="${cy + 40}" rx="76" ry="28" fill="#020617"/>
      <path d="M${cx - 34} ${cy - 24} C${cx - 4} ${cy - 48} ${cx + 42} ${cy - 32} ${cx + 52} ${cy + 4}" fill="none" stroke="#475569" stroke-width="14" stroke-linecap="round"/>
    `).join('')}
  `;
}

function wallPlugsArt() {
  return `
    ${[
      [300, 330, -18],
      [440, 310, 5],
      [580, 350, 19],
    ].map(([x, y, rotate]) => `
      <g transform="translate(${x} ${y}) rotate(${rotate})">
        <path d="M-34 10 H34 L48 280 H-48 Z" fill="#ef4444" stroke="#991b1b" stroke-width="12"/>
        <path d="M-20 38 L20 74 M-24 92 L24 132 M-28 148 L28 190 M-30 208 L30 250" stroke="#fecaca" stroke-width="12" stroke-linecap="round"/>
        <path d="M0 10 V280" stroke="#991b1b" stroke-width="8" stroke-linecap="round"/>
        <circle cx="0" cy="-22" r="46" fill="#fca5a5" stroke="#991b1b" stroke-width="12"/>
      </g>
    `).join('')}
    <g transform="translate(624 530) rotate(-64)">
      <rect x="-13" y="-190" width="26" height="310" rx="13" fill="#94a3b8"/>
      <circle cx="0" cy="-212" r="48" fill="#cbd5e1" stroke="#64748b" stroke-width="10"/>
      <rect x="-32" y="-222" width="64" height="20" rx="10" fill="#f8fafc"/>
    </g>
  `;
}

function sandpaperArt() {
  const dots = Array.from({ length: 90 }, (_, index) => {
    const x = 270 + (index % 10) * 42 + ((index * 11) % 15);
    const y = 295 + Math.floor(index / 10) * 34 + ((index * 7) % 13);
    return `<circle cx="${x}" cy="${y}" r="${2 + (index % 3)}" fill="#92400e" opacity="0.48"/>`;
  }).join('');
  return `
    <path d="M250 250 H635 L690 595 H305 Z" fill="#d97706" stroke="#92400e" stroke-width="16"/>
    <path d="M636 250 L690 595 L610 540 C640 476 650 352 636 250 Z" fill="#fbbf24" stroke="#92400e" stroke-width="10"/>
    ${dots}
    <text x="470" y="462" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="86" font-weight="900" fill="#78350f" opacity="0.85">120</text>
  `;
}

function zipTiesArt() {
  return `
    ${[
      [305, 500, -26, '#f8fafc'],
      [420, 470, -10, '#e5e7eb'],
      [540, 438, 8, '#f8fafc'],
      [630, 500, 23, '#e5e7eb'],
    ].map(([x, y, rotate, color]) => `
      <g transform="translate(${x} ${y}) rotate(${rotate})">
        <path d="M0 0 C70 -220 225 -250 310 -96" fill="none" stroke="#94a3b8" stroke-width="52" stroke-linecap="round"/>
        <path d="M0 0 C70 -220 225 -250 310 -96" fill="none" stroke="${color}" stroke-width="34" stroke-linecap="round"/>
        <rect x="-34" y="-26" width="78" height="60" rx="12" fill="#cbd5e1" stroke="#64748b" stroke-width="8"/>
        <rect x="-12" y="-8" width="34" height="22" rx="4" fill="#ffffff" stroke="#94a3b8" stroke-width="5"/>
      </g>
    `).join('')}
  `;
}

function loadEnvFile(filePath) {
  return readFile(filePath, 'utf8')
    .then((text) => {
      for (const line of text.split(/\r?\n/)) {
        const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
        if (!match || process.env[match[1]]) continue;
        process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '');
      }
    })
    .catch(() => {});
}

async function ensureBucket(supabase) {
  const { data: buckets, error } = await supabase.storage.listBuckets();
  if (error) throw new Error(`Unable to list storage buckets: ${error.message}`);

  const existing = buckets?.find((bucket) => bucket.name === BUCKET);
  if (!existing) {
    const { error: createError } = await supabase.storage.createBucket(BUCKET, {
      public: true,
      fileSizeLimit: 5 * 1024 * 1024,
      allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'],
    });
    if (createError) throw new Error(`Unable to create ${BUCKET}: ${createError.message}`);
    return;
  }

  const { error: updateError } = await supabase.storage.updateBucket(BUCKET, {
    public: true,
    fileSizeLimit: 5 * 1024 * 1024,
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'],
  });
  if (updateError) throw new Error(`Unable to update ${BUCKET}: ${updateError.message}`);
}

async function downloadImage(image) {
  if (image.generatedSvg) {
    const sharp = await loadSharp();
    return sharp(Buffer.from(image.generatedSvg)).png().toBuffer();
  }

  const response = await fetch(image.sourceUrl, {
    headers: { 'user-agent': 'PrimeHardwareMediaBot/1.0' },
  });
  if (!response.ok) throw new Error(`Download failed for ${image.slug}: ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}

let sharpRenderer;

async function loadSharp() {
  if (sharpRenderer) return sharpRenderer;
  try {
    sharpRenderer = (await import('sharp')).default;
  } catch {
    sharpRenderer = (await import('../node_modules/.pnpm/sharp@0.34.5/node_modules/sharp/lib/index.js')).default;
  }
  return sharpRenderer;
}

await loadEnvFile(path.join(process.cwd(), '.env.local'));

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error('Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY before syncing product images.');
}

const supabase = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } });
await ensureBucket(supabase);

const results = [];

for (const image of images) {
  const body = await downloadImage(image);
  const storagePath = `products/${image.slug}/${image.fileName}`;
  const { error } = await supabase.storage.from(BUCKET).upload(storagePath, body, {
    cacheControl: '31536000',
    contentType: image.contentType,
    upsert: true,
  });
  if (error) throw new Error(`Upload failed for ${image.slug}: ${error.message}`);

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(storagePath);
  results.push({ slug: image.slug, url: data.publicUrl });
  console.log(`${image.slug}: ${data.publicUrl}`);
}

console.log(JSON.stringify(results, null, 2));
