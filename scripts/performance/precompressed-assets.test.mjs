import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { brotliDecompressSync } from 'node:zlib';

const origin = process.env.TEST_ORIGIN || 'http://127.0.0.1:3000';

async function assets(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await assets(file));
    else if (/\.(js|css)$/.test(file)) files.push(file);
  }
  return files;
}
test('every Brotli asset decodes to the unchanged production JS/CSS', async () => {
  const files = await assets('.next/static'); assert.ok(files.length > 0);
  for (const file of files) assert.deepEqual(brotliDecompressSync(await readFile(file + '.br')), await readFile(file), file);
});
test('Next serves Brotli, gzip and identity at the same immutable URLs with exact decoded bytes', async () => {
  const html = await (await fetch(origin + '/')).text();
  const urls = [html.match(/<script src="([^"]+\.js)"/)[1], html.match(/<link rel="stylesheet" href="([^"]+\.css)"/)[1]];
  for (const url of urls) {
    const expected = await readFile('.next' + url.replace('/_next', ''));
    for (const [accept, encoding] of [['br', 'br'], ['gzip', 'gzip'], ['identity', null], ['br;q=0, gzip', 'gzip'], ['br;q=0.0, gzip', 'gzip'], ['gzip, br;q=0.5', 'br']]) {
      const r = await fetch(origin + url, { headers: { 'accept-encoding': accept } });
      assert.equal(r.status, 200); assert.equal(r.headers.get('content-encoding'), encoding, accept);
      assert.match(r.headers.get('content-type'), url.endsWith('.js') ? /javascript/ : /text\/css/);
      assert.match(r.headers.get('cache-control'), /immutable/);
      assert.match(r.headers.get('vary'), /Accept-Encoding/i);
      assert.deepEqual(Buffer.from(await r.arrayBuffer()), expected);
    }
  }
});
