import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import sharp from 'sharp';

const variants = JSON.parse(await readFile(new URL('../src/lib/hero-images.json', import.meta.url), 'utf8'));
const posters = JSON.parse(await readFile(new URL('../src/lib/hero-posters.json', import.meta.url), 'utf8'));

test('hero variants are transparent, content-addressed and isolated from menu artwork', async () => {
  assert.equal(Object.keys(variants).length, 8);
  for (const [source, sizes] of Object.entries(variants)) {
    assert.match(source, /^\/images\/motion-study\//);
    const original = await sharp(await readFile('public' + source)).metadata();
    assert.equal(sizes.length, 4);
    let previous = 0;
    for (const { width, url } of sizes) {
      assert.match(url, /^\/images\/hero-delivery\//);
      const bytes = await readFile('public' + url);
      const version = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
      assert.ok(url.endsWith('-' + width + '-' + version + '.webp'));
      const metadata = await sharp(bytes).metadata();
      assert.ok(metadata.hasAlpha);
      assert.ok(width > previous && width <= original.width);
      assert.equal(metadata.width, width);
      assert.equal(metadata.height, Math.round(width * original.height / original.width));
      previous = width;
    }
  }
});

test('a complete tea and biriyani still can display before the layers load', async () => {
  for (const key of ['tea', 'biriyani']) {
    assert.match(posters[key], /^data:image\/webp;base64,/);
    const bytes = Buffer.from(posters[key].split(',')[1], 'base64');
    const still = await sharp(bytes).metadata();
    assert.ok(still.hasAlpha && still.width >= 128 && bytes.length < 20000);
  }
});
