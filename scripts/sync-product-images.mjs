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
      allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    });
    if (createError) throw new Error(`Unable to create ${BUCKET}: ${createError.message}`);
    return;
  }

  const { error: updateError } = await supabase.storage.updateBucket(BUCKET, {
    public: true,
    fileSizeLimit: 5 * 1024 * 1024,
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
  });
  if (updateError) throw new Error(`Unable to update ${BUCKET}: ${updateError.message}`);
}

async function downloadImage(image) {
  const response = await fetch(image.sourceUrl, {
    headers: { 'user-agent': 'PrimeHardwareMediaBot/1.0' },
  });
  if (!response.ok) throw new Error(`Download failed for ${image.slug}: ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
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
