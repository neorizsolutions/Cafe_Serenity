import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';

function configFor(environment) {
  return JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', `
    const {default:config}=await import('./next.config.ts');
    console.log(JSON.stringify({headers:await config.headers(),rewrites:await config.rewrites()}));
  `], { env: { ...process.env, ...environment }, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }));
}
test('Vercel and development use their normal asset delivery without local .br rewrites', () => {
  for (const environment of [{ NODE_ENV: 'production', VERCEL: '1' }, { NODE_ENV: 'development', VERCEL: '' }]) {
    const config = configFor(environment);
    assert.deepEqual(config.rewrites, []);
    assert.ok(!config.headers.some(route => route.headers.some(header => header.key === 'Content-Encoding')));
    assert.ok(config.headers.some(route => route.source === '/images/responsive/:path*' && route.headers.some(header => header.value.includes('immutable'))));
  }
});
test('self-hosted production keeps conditional Brotli delivery', () => {
  const config = configFor({ NODE_ENV: 'production', VERCEL: '' });
  assert.equal(config.rewrites.beforeFiles.length, 1);
  assert.ok(config.headers.some(route => route.headers.some(header => header.key === 'Content-Encoding' && header.value === 'br')));
});

test('replaceable photos and storefront files have a bounded cache lifetime', () => {
  for (const VERCEL of ['', '1']) {
    const { headers } = configFor({ NODE_ENV: 'production', VERCEL });
    for (const folder of ['menu-photos', 'story']) {
      const route = headers.find(rule => rule.source === '/images/' + folder + '/:path*');
      const policy = route?.headers.find(field => field.key === 'Cache-Control');
      assert.equal(policy?.value, 'public, max-age=3600, must-revalidate');
    }
  }
});
