import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { brotliCompressSync, brotliDecompressSync, constants } from 'node:zlib';

// Preserve the exact JS/CSS source bytes, fingerprinted URLs and gzip fallback.
async function compress(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory()) await compress(filename);
    else if (/\.(js|css)$/.test(entry.name)) {
      const source = await readFile(filename);
      let current = false;
      try { current = brotliDecompressSync(await readFile(filename + '.br')).equals(source); } catch { /* Regenerate missing or invalid sidecars. */ }
      if (!current) await writeFile(filename + '.br', brotliCompressSync(source, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }));
    }
  }
}
await compress('.next/static');
console.log('Precompressed production JS/CSS with lossless Brotli.');
