import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const manifest = JSON.parse(await readFile(path.join(root, 'src/lib/responsive-images.json'), 'utf8'));

test('delivery directories contain exactly the versions used by the current manifests', async () => {
  const hero = JSON.parse(await readFile(path.join(root, 'src/lib/hero-images.json'), 'utf8'));
  const expected = {
    responsive: Object.values(manifest).flatMap(({ directory, widths }) => widths.map(width => `${directory}/${width}.webp`)),
    'hero-delivery': Object.values(hero).flat().map(({ url }) => url),
  };
  for (const [dir, urls] of Object.entries(expected)) {
    const entries = await readdir(path.join(root, 'public/images', dir), { recursive: true });
    const actual = entries.filter(name => name.endsWith('.webp'))
      .map(name => '/images/' + dir + '/' + name.split(path.sep).join('/'));
    assert.deepEqual(actual.sort(), urls.sort(), dir);
  }
});

test('responsive files exist, use lossless WebP, retain alpha and never upscale; sources remain unchanged', async () => {
  for (const [source, asset] of Object.entries(manifest)) {
    const original = await readFile(path.join(root, 'public', source));
    assert.equal(createHash('sha256').update(original).digest('hex'), asset.sourceSha256, source);
    for (const width of asset.widths) {
      const data = await readFile(path.join(root, 'public', asset.directory, `${width}.webp`));
      assert.ok(data.includes(Buffer.from('VP8L')), `Lossless encoding: ${source} ${width}`);
      const metadata = await sharp(data).metadata();
      assert.equal(metadata.width, width);
      assert.ok(Math.abs(metadata.height - asset.height * width / asset.width) <= 1, `Rounded aspect ratio: ${source} ${width}`);
      assert.ok(width <= asset.width);
      if ((await sharp(original).metadata()).hasAlpha) assert.ok(metadata.hasAlpha, source);
    }
  }
});

test('lossless exports preserve resized visible pixels and alpha', async () => {
  for (const source of ['/images/cafe-serenity-shop-logo.png', '/images/motion-study/biriyani-side-pickle.webp', '/images/menu-hd/malabar-biriyani.webp']) {
    const asset = manifest[source];
    for (const width of [288, 320]) {
      const actual = await sharp(path.join(root, 'public', asset.directory, `${width}.webp`)).ensureAlpha().raw().toBuffer();
      const expected = await sharp(path.join(root, 'public', source)).resize({ width, withoutEnlargement: true }).ensureAlpha().raw().toBuffer();
      assert.equal(actual.length, expected.length);
      for (let index = 0; index < actual.length; index += 4) {
        assert.equal(actual[index + 3], expected[index + 3]);
        if (expected[index + 3] > 0) assert.deepEqual(actual.subarray(index, index + 3), expected.subarray(index, index + 3));
      }
    }
  }
});
