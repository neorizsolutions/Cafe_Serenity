import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

// Keep every source untouched. Versioned output can be cached immutably.
const root = path.resolve(import.meta.dirname, '..');
// The food hero has its own delivery pipeline. Only the two accompaniments
// are also rendered with the homepage's lossless loader.
const sources = [
  '/images/cafe-serenity-shop-logo.png',
  '/images/motion-study/biriyani-side-raita.webp',
  '/images/motion-study/biriyani-side-pickle.webp',
];
for (const directory of ['/images/menu-hd', '/images/cutouts/breakfast-assembly']) {
  const names = await readdir(path.join(root, 'public', directory));
  sources.push(...names.filter(name => name.endsWith('.webp') &&
    (!directory.endsWith('breakfast-assembly') || name.startsWith('generated-')))
    .map(name => `${directory}/${name}`));
}

const manifest = {};
let count = 0;
let bytes = 0;
for (const source of sources.sort()) {
  const input = await readFile(path.join(root, 'public', source));
  const { width, height } = await sharp(input).metadata();
  const sourceSha256 = createHash('sha256').update(input).digest('hex');
  const hash = createHash('sha256').update(input).update('lossless-responsive-v1').digest('hex').slice(0, 12);
  const directory = `/images/responsive/${path.basename(source, path.extname(source))}-${hash}`;
  // FeaturedFoodCards renders each 52px snack with 1x and 2x candidates.
  const smallDish = source.startsWith('/images/menu-hd/') && !source.endsWith('/malabar-biriyani.webp');
  const widths = smallDish ? [96, 160] : [...new Set([96, 160, 240, 256, 288, 320, 384, 480, 560, 640, 750, 960, width].filter(size => size <= width))];
  await mkdir(path.join(root, 'public', directory), { recursive: true });
  for (const size of widths) {
    const destination = path.join(root, 'public', directory, `${size}.webp`);
    let output;
    try {
      output = await readFile(destination);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      output = await sharp(input).resize({ width: size, withoutEnlargement: true })
        .webp({ lossless: true, effort: 6 }).toBuffer();
      await writeFile(destination, output);
    }
    count++;
    bytes += output.length;
  }
  const preview = await sharp(input).resize({ width: 16, withoutEnlargement: true }).webp({ lossless: true, effort: 6 }).toBuffer();
  manifest[source] = { directory, width, height, widths, sourceSha256, blurDataURL: `data:image/webp;base64,${preview.toString('base64')}` };
}
await writeFile(path.join(root, 'src/lib/responsive-images.json'), JSON.stringify(manifest, null, 2) + '\n');
const { directory, width, widths, blurDataURL } = manifest['/images/cafe-serenity-shop-logo.png'];
await writeFile(path.join(root, 'src/lib/logo-image.json'), JSON.stringify({ directory, width, widths, blurDataURL }) + '\n');
const delivery = Object.fromEntries(Object.entries(manifest).map(([source, asset]) => [source, {
  directory: asset.directory, width: asset.width, widths: asset.widths, blurDataURL: asset.blurDataURL,
}]));
await writeFile(path.join(root, 'src/lib/responsive-image-delivery.json'), JSON.stringify(delivery) + '\n');
console.log(`Generated ${count} lossless WebP variants (${(bytes / 1024 / 1024).toFixed(1)} MiB) from ${sources.length} unchanged originals.`);

// Menu photos are already encoded for the large viewer. Keep the list light,
// even on high-density phones, without recompressing the transparent artwork.
const menu = path.join(root, 'public/images/menu-photos');
const photos = (await readdir(menu)).filter(name => name.endsWith('.webp'));
await mkdir(path.join(menu, 'thumbs'), { recursive: true });
for (const photo of photos) {
  await sharp(path.join(menu, photo))
    .resize({ width: 320, withoutEnlargement: true })
    .webp({ quality: 83, effort: 5 })
    .toFile(path.join(menu, 'thumbs', photo));
}
console.log(`Generated ${photos.length} menu photo thumbnails.`);
