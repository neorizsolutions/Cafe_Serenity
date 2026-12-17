import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { createHash, X509Certificate } from 'node:crypto';

const tooling = createRequire(new URL('../../.perf-tools/package.json', import.meta.url));
const { default: lighthouse } = await import(pathToFileURL(tooling.resolve('lighthouse')).href);
const { launch } = await import(pathToFileURL(tooling.resolve('chrome-launcher')).href);
const [label, address = 'http://127.0.0.1:3000/', count = '3'] = process.argv.slice(2);
const url = new URL(address);
if (!/^[a-z0-9-]+$/.test(label ?? '') || !['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)) throw new Error('Supply a safe report label and a loopback URL');
if (!Number.isInteger(Number(count)) || Number(count) < 1 || Number(count) > 10) throw new Error('Run count must be 1–10');
const chromeFlags = ['--headless=new', '--no-sandbox', '--disable-dev-shm-usage'];
if (url.protocol === 'https:') {
  // Pin only our local preview certificate in this disposable audit browser.
  // No certificate store, user browser or operating-system trust is changed.
  const cert = new X509Certificate(await fs.readFile(process.env.PREVIEW_TLS_CERT ?? '.perf-tools/localhost-cert.pem'));
  const pin = createHash('sha256').update(cert.publicKey.export({ type: 'spki', format: 'der' })).digest('base64');
  chromeFlags.push(`--ignore-certificate-errors-spki-list=${pin}`);
}
const profile = path.resolve('.perf-tools', `chrome-${label}-${Date.now()}`);
await fs.mkdir(profile, { recursive: true });
const chrome = await launch({ chromePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', chromeFlags, userDataDir: profile });
let exitCode = 0;
try {
  for (let run = 1; run <= Number(count); run++) {
    const result = await lighthouse(address, { port: chrome.port, output: ['json', 'html'], logLevel: 'error', onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'] });
    const base = `docs/performance/${label}-${run}`;
    await fs.writeFile(`${base}.json`, result.report[0]); await fs.writeFile(`${base}.html`, result.report[1]);
    if (result.lhr.runtimeError || !Number.isFinite(result.lhr.audits['largest-contentful-paint']?.numericValue)) {
      throw new Error(result.lhr.runtimeError?.message ?? 'Lighthouse did not measure LCP');
    }
    console.log(JSON.stringify({ label, run, score: result.lhr.categories.performance.score * 100, lcp: result.lhr.audits['largest-contentful-paint'].numericValue, tbt: result.lhr.audits['total-blocking-time'].numericValue, cls: result.lhr.audits['cumulative-layout-shift'].numericValue, bytes: result.lhr.audits['total-byte-weight'].numericValue }));
  }
} catch (error) {
  exitCode = 1;
  console.error(error);
} finally {
  await Promise.race([chrome.kill(), new Promise(resolve => setTimeout(resolve, 2000))]);
  process.exit(exitCode);
}
