import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import { featuredDishes, getMenuCollection } from './collections.ts';

import { CAFE_ITEMS, CHAAYA, menuPhoto } from './items.ts';

test('every dish and chaaya has a distinct square menu preview and matching thumbnail', async () => {
  const hashes = new Set();
  for (const { id } of [...CAFE_ITEMS, CHAAYA]) {
    const { preview, thumbnail } = menuPhoto(id);
    const source = await readFile(new URL(`../../../public${preview}`, import.meta.url));
    const small = await readFile(new URL(`../../../public${thumbnail}`, import.meta.url));
    const metadata = await sharp(source).metadata();
    assert.equal(metadata.format, 'webp', id);
    assert.equal(metadata.width, metadata.height, id);
    assert.ok(metadata.width >= 1000 && !metadata.hasAlpha, id);
    const expected = await sharp(source).resize(320).webp({ quality: 83, effort: 5 }).toBuffer();
    assert.ok(small.equals(expected), `Regenerate the thumbnail for ${id} with npm run images:generate`);
    hashes.add(createHash('sha256').update(source).digest('hex'));
  }
  assert.equal(hashes.size, CAFE_ITEMS.length + 1);
});

test('all 23 dishes retain their categories, portions and prices', () => {
  assert.equal(CAFE_ITEMS.length, 23);
  const counts = { biriyani: 0, savouries: 0, sweets: 0 };
  for (const item of CAFE_ITEMS) {
    counts[getMenuCollection(item)]++;
    if (item.portions) {
      assert.deepEqual(item.portions, { half: 90, full: 150 });
      assert.equal(item.price, 90);
    } else {
      assert.equal(item.price, item.id === 'egg-puffs' ? 15 : 12);
    }
  }
  assert.deepEqual(counts, { biriyani: 8, savouries: 11, sweets: 4 });
});

test('only active menu photos and homepage cutouts ship, with their original pixels', async () => {
  const root = new URL('../../../public/images/', import.meta.url);
  const photos = [...CAFE_ITEMS, CHAAYA].map(item => item.id + '.webp').sort();
  for (const folder of ['menu-photos/', 'menu-photos/thumbs/']) {
    const names = await readdir(new URL(folder, root));
    assert.deepEqual(names.filter(name => name.endsWith('.webp')).sort(), photos);
  }
  const ids = ['malabar-biriyani', ...featuredDishes.savouries, ...featuredDishes.sweets].sort();
  const assets = JSON.parse(await readFile(new URL('menu-hd/ASSETS.json', root), 'utf8'));
  assert.deepEqual(assets.map(asset => asset.id).sort(), ids);
  const files = await readdir(new URL('menu-hd/', root));
  assert.deepEqual(files.filter(name => name.endsWith('.webp')).sort(), ids.map(id => id + '.webp'));
  for (const { id, image, sha256 } of assets) {
    assert.ok(CAFE_ITEMS.some(item => item.id === id));
    assert.equal(image, '/images/menu-hd/' + id + '.webp');
    const data = await readFile(new URL('menu-hd/' + id + '.webp', root));
    assert.equal(createHash('sha256').update(data).digest('hex'), sha256, id);
    const metadata = await sharp(data).metadata();
    assert.ok(metadata.hasAlpha && metadata.width >= 1000 && metadata.height >= 1000, id);
    assert.equal((await sharp(data).stats()).channels[3].min, 0, id);
  }
});
