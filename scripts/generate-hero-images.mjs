import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

// Separate from the lossless menu pipeline. Only the eight hero assets are inputs.
const files = {
  'hero-circle-vada': [256, 320, 480, 640],
  'hero-chaaya-empty': [320, 560, 750, 960],
  'hero-sculpted-chaaya': [320, 560, 750, 960],
  'biriyani-layer-bowl': [384, 640, 750, 1080],
  'biriyani-layer-masala-rice': [320, 560, 750, 960],
  'biriyani-layer-dum-chicken': [160, 256, 384, 560],
  'biriyani-side-pickle': [120, 192, 288, 384],
  'biriyani-side-raita': [120, 192, 288, 384],
};
const directory = '/images/hero-delivery';
await mkdir('public' + directory, { recursive: true });
const manifest = {};
for (const [name, widths] of Object.entries(files)) {
  const original = '/images/motion-study/' + name + '.webp';
  const input = sharp('public' + original);
  const sizes = [];
  for (const width of widths) {
    const data = await input.clone().resize({ width, withoutEnlargement: true })
      .webp({ quality: 88, alphaQuality: 95, effort: 5, smartSubsample: true }).toBuffer();
    const version = createHash('sha256').update(data).digest('hex').slice(0, 12);
    const url = directory + '/' + name + '-' + width + '-' + version + '.webp';
    await writeFile('public' + url, data);
    sizes.push({ width, url });
  }
  manifest[original] = sizes;
}
await writeFile('src/lib/hero-images.json', JSON.stringify(manifest, null, 2) + '\n');

const posters = {};
for (const [scene, source, width] of [['tea', 'hero-sculpted-chaaya.webp', 128], ['biriyani', 'hero-sculpted-biriyani.png', 160]]) {
  const still = await sharp('public/images/motion-study/' + source)
    .resize({ width }).webp({ quality: 75, effort: 5 }).toBuffer();
  posters[scene] = 'data:image/webp;base64,' + still.toString('base64');
}
await writeFile('src/lib/hero-posters.json', JSON.stringify(posters, null, 2) + '\n');
