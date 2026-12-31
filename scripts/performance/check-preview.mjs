// Run against the local production preview. No external action is followed.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { CONTACT_DETAILS, DIRECTIONS, EMAIL_LINK, HOURS, PHONE_LINK, REVIEWS, SEO_DEFAULTS } from '../../src/constants/index.ts';
import { guestReviews } from '../../src/data/guest-reviews.ts';
import { CAFE_ITEMS } from '../../src/data/cafe-menu/items.ts';

const url = new URL(process.env.TEST_ORIGIN || 'http://127.0.0.1:3000');
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(url.hostname), 'Use a loopback preview');
const origin = url.origin;
const publicSite = SEO_DEFAULTS.baseUrl;
const paths = ['/', '/about', '/cafe-menu', '/contact', '/blog', '/testimonials', '/faq'];
const browsers = process.argv.length > 2 ? process.argv.slice(2) : ['chromium'];
const tooling = createRequire(new URL('../../.perf-tools/package.json', import.meta.url));
if (existsSync('.perf-tools/browsers')) process.env.PLAYWRIGHT_BROWSERS_PATH ??= resolve('.perf-tools/browsers');
const playwright = tooling('playwright');

async function get(path) {
  const response = await fetch(origin + path, { redirect: 'manual' });
  assert.equal(response.status, 200, path);
  return response;
}

const sitemap = await (await get('/sitemap.xml')).text();
const urls = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), m => new URL(m[1]).href);
assert.deepEqual(urls.sort(), paths.map(path => publicSite + path).sort());
assert.ok((await (await get('/robots.txt')).text()).includes('Sitemap: ' + publicSite + '/sitemap.xml'));
for (const path of ['/design-preview', '/design-preview/vada']) {
  assert.match(await (await get(path)).text(), /<meta name="robots" content="[^"]*noindex/);
}
for (const path of ['/healthy-choices/high-protein', '/healthy-meals/daily', '/meal-plans']) {
  const res = await fetch(origin + path, { redirect: 'manual' });
  assert.equal(res.status, 308);
  assert.equal(new URL(res.headers.get('location'), origin).href, origin + '/cafe-menu');
}
for (const path of paths) {
  const image = await (await get('/share' + (path === '/' ? '/home' : path))).arrayBuffer();
  const data = new DataView(image);
  assert.equal(data.getUint32(0), 0x89504e47);
  assert.deepEqual([data.getUint32(16), data.getUint32(20)], [1200, 630]);
}
console.log('Sitemap, robots, previews, redirects and share images passed.');

async function checkPages(page) {
  const links = [];
  const titles = new Set();
  const descriptions = new Set();
  const ids = new Map();
  for (const path of paths) {
    const response = await page.goto(origin + path);
    assert.equal(response.status(), 200);
    await page.evaluate(() => document.fonts.ready);
    const meta = await page.evaluate(() => ({
      title: document.title,
      description: document.querySelector('meta[name=description]').content,
      canonical: document.querySelector('link[rel=canonical]').href,
      share: document.querySelector('meta[property="og:image"]').content,
      headings: document.querySelectorAll('h1').length,
      links: Array.from(document.links, link => link.href),
      ids: Array.from(document.querySelectorAll('[id]'), element => element.id),
      schema: Array.from(document.querySelectorAll('script[type="application/ld+json"]'), tag => JSON.parse(tag.textContent)),
    }));
    assert.equal(meta.canonical, publicSite + path);
    assert.equal(meta.share, publicSite + '/share' + (path === '/' ? '/home' : path));
    assert.equal(meta.headings, 1);
    assert.ok(meta.title && meta.description);
    const copy = await page.evaluate(() => {
      const content = document.body.cloneNode(true);
      content.querySelectorAll('script, style').forEach(el => el.remove());
      if (location.pathname === '/cafe-menu') {
        content.querySelectorAll('article strong, article button').forEach(el => el.remove());
      }
      return content.textContent;
    });
    assert.doesNotMatch(copy, /₹|Images are AI-generated|Actual servings may vary|Food images are illustrative/i, path);
    assert.doesNotMatch(meta.description, /₹/);
    if (path === '/cafe-menu') {
      const prices = await page.locator('article').evaluateAll(rows =>
        Object.fromEntries(rows.map(row => [row.id, row.textContent.match(/₹\d+/g) ?? []])));
      for (const dish of CAFE_ITEMS) {
        const expected = dish.portions ? [dish.portions.half, dish.portions.full] : [dish.price];
        assert.deepEqual(prices[dish.id], expected.map(price => '₹' + price), dish.name);
      }
      assert.deepEqual(prices.chaaya, []);
    }
    titles.add(meta.title);
    descriptions.add(meta.description);
    ids.set(path, new Set(meta.ids));
    links.push(...meta.links);
    for (const action of [PHONE_LINK, EMAIL_LINK, DIRECTIONS, REVIEWS, CONTACT_DETAILS.whatsapp]) {
      assert.ok(meta.links.includes(action), path + ' missing ' + action);
    }
    if (path === '/') {
      const [cafe] = meta.schema;
      assert.equal(cafe.telephone, CONTACT_DETAILS.phone);
      assert.equal(cafe.email, CONTACT_DETAILS.email);
      assert.equal(cafe.menu, publicSite + '/cafe-menu');
      assert.equal(cafe.hasMap, REVIEWS);
      assert.equal(cafe.openingHoursSpecification.opens, HOURS.opens);
      assert.equal(cafe.openingHoursSpecification.closes, HOURS.closes);
      assert.equal(cafe.openingHoursSpecification.dayOfWeek.length, 7);
      assert.ok(!cafe.aggregateRating);
    }
    if (path === '/faq') {
      const visibleAnswers = await page.locator('details p').allTextContents();
      assert.deepEqual(meta.schema[0].mainEntity.map(q => q.acceptedAnswer.text), visibleAnswers);
      await page.locator('summary').first().click();
      await page.locator('details[open] p').first().waitFor();
    }
    if (path === '/blog') {
      const sections = page.getByRole('navigation', {name: 'Food guide sections'}).locator('a');
      assert.equal(await sections.count(), 4);
      for (const link of await sections.all()) {
        const hash = await link.getAttribute('href');
        await link.click();
        await page.waitForURL(origin + path + hash);
        const target = await page.locator(hash).boundingBox();
        const header = await page.locator('.brand-header').boundingBox();
        assert.ok(target.y >= header.height - 1 && target.y < page.viewportSize().height, hash);
      }
      const compare = page.locator('#biriyani-guide details');
      await compare.locator('summary').click();
      await compare.locator('dl').waitFor();
      assert.deepEqual(await compare.locator('dt a').evaluateAll(anchors => anchors.map(a => a.hash.slice(1))),
        CAFE_ITEMS.filter(dish => dish.category === 'biriyani').map(dish => dish.id));
      assert.equal(await page.locator('#sweet-and-savoury article [lang=ml]').count(), 3);
    }
    for (const [width, height, size] of [[320,568,100],[390,844,100],[667,375,100],[1440,900,100],[390,844,200],[320,568,200],[768,1024,200],[1440,900,200]]) {
      await page.setViewportSize({ width, height });
      const overflow = await page.evaluate(async percent => {
        document.documentElement.style.fontSize = percent + '%';
        await document.fonts.ready;
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        return document.documentElement.scrollWidth - innerWidth;
      }, size);
      assert.equal(overflow, 0, path + ' at ' + width + 'px and ' + size + '% root font size');
    }
    await page.setViewportSize({width:390, height:844});
  }
  assert.equal(titles.size, paths.length);
  assert.equal(descriptions.size, paths.length);
  for (const link of links) {
    const target = new URL(link);
    if (target.origin === origin) {
      assert.ok(ids.has(target.pathname), link);
      if (target.hash) assert.ok(ids.get(target.pathname).has(decodeURIComponent(target.hash.slice(1))), link);
    } else {
      assert.ok([DIRECTIONS, REVIEWS, EMAIL_LINK, PHONE_LINK].includes(link) ||
        (target.origin === 'https://wa.me' && target.pathname === new URL(CONTACT_DETAILS.whatsapp).pathname) ||
        guestReviews.some(review => review.url === link), link);
    }
  }
  console.log(paths.length, 'pages,', links.length, 'links and 56 layout checks passed.');
}

async function checkActions(page) {
  await page.addInitScript(() => {
    window.dataLayer = [];
    document.addEventListener('click', event => {
      if (event.target.closest('a')) event.preventDefault();
    }, true);
  });
  await page.goto(origin + '/?private=example');
  const scene = page.locator('[data-food-hero]');
  assert.doesNotMatch(await page.locator('main').innerText(), /Near Civil Station · Kakkanad/);
  assert.equal((await scene.locator('nav').innerText()).trim(), '');
  await scene.getByRole('button', {name:'Chaaya'}).click();
  await scene.locator('[data-tea-pour] img').first().waitFor();
  await scene.getByRole('button', {name:'Biriyani'}).click();
  await scene.locator('[data-biriyani-build] img').first().waitFor();
  assert.doesNotMatch(await scene.innerText(), /₹/);
  await scene.getByRole('button', {name:'Vada'}).click();
  await scene.getByRole('button', {name:'Vada', pressed:true}).waitFor();
  const taps = await page.evaluate(() => {
    for (const link of document.querySelectorAll('footer a')) link.click();
    return window.dataLayer;
  });
  const expected = ['call', 'email', 'whatsapp', 'directions', 'google_reviews', 'menu_visit'];
  assert.deepEqual([...new Set(taps.map(tap => tap.event))].sort(), expected.sort());
  for (const tap of taps) assert.deepEqual(tap, {event:tap.event, page_path:'/'});

  // Hold JavaScript until the initial search is entered into the HTML form.
  let release;
  const ready = new Promise(resolve => { release = resolve; });
  const scripts = /\.js$/;
  await page.route(scripts, async route => {
    await ready;
    await route.continue();
  });
  await page.goto(origin + '/cafe-menu', {waitUntil:'domcontentloaded'});
  await page.locator('#menu-search').fill('മലബാർ ബിരിയാനി');
  release();
  await page.waitForFunction(() => document.querySelectorAll('article').length === 1);
  await page.unrouteAll({behavior:'wait'});
  const item = page.locator('#malabar-biriyani');
  await item.getByRole('button', {name:'Full ₹150'}).click();
  assert.match(decodeURIComponent(await item.locator('a').getAttribute('href')), /Full Malabar Biriyani/);
  await item.getByRole('button', {name:'Half ₹90'}).click();
  assert.match(decodeURIComponent(await item.locator('a').getAttribute('href')), /Half Malabar Biriyani/);
  await item.locator('[aria-haspopup=dialog]').click();
  await page.locator('dialog[open] img').evaluate(img => img.decode());
  assert.doesNotMatch(await page.locator('dialog[open]').innerText(), /₹/);
  assert.equal(await page.locator('dialog[open] [lang=ml]').innerText(), await item.locator('span[lang=ml]').innerText());
  await page.keyboard.press('Escape');
  await page.locator('dialog').waitFor({state:'detached'});
  await page.locator('#menu-search').fill('x'.repeat(99) + '🥘');
  await page.waitForFunction(() => window.dataLayer.length);
  assert.deepEqual(await page.evaluate(() => window.dataLayer), [{event:'menu_no_results', page_path:'/cafe-menu'}]);
  await page.getByText('Show the full menu', {exact:true}).click();
  assert.equal(await page.locator('article').count(), 24);

  await page.goto(origin + '/testimonials');
  const track = page.locator('#review-cards');
  const cards = page.locator('#review-cards li');
  assert.equal(await cards.count(), guestReviews.length);
  await track.press('ArrowRight');
  await page.waitForFunction(() => document.querySelector('#review-cards').scrollLeft > 0);
  await track.press('ArrowLeft');
  await page.waitForFunction(() => document.querySelector('#review-cards').scrollLeft === 0);
  await page.getByRole('button', {name:'View all reviews'}).click();
  assert.deepEqual(await cards.locator('strong').allTextContents(), guestReviews.map(review => review.author));
  assert.deepEqual(await cards.locator('blockquote').allTextContents(), guestReviews.map(review => review.excerpt));
  assert.deepEqual(await cards.locator('[role=img]').evaluateAll(stars => stars.map(s => s.getAttribute('aria-label'))),
    guestReviews.map(review => review.rating + ' out of 5 stars'));
  await page.getByRole('button', {name:'Show fewer reviews'}).click();
  const thanks = page.locator('section[aria-labelledby="thank-you"]');
  await thanks.scrollIntoViewIfNeeded();
  assert.equal(await thanks.locator('[lang=ml]').innerText(), 'നന്ദി');
  await thanks.locator('picture img').evaluate(image => image.decode());
  console.log('Reduced motion, review details, menu interactions and event privacy passed.');
}

for (const name of browsers) {
  assert.ok(['chromium','webkit','firefox'].includes(name));
  const chrome = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
  const browser = await playwright[name].launch({
    timeout: 20000,
    ...(name === 'chromium' && existsSync(chrome) ? {executablePath:chrome} : {}),
  });
  try {
    console.log(name, browser.version());
    const page = await browser.newPage({viewport:{width:390,height:844}, hasTouch:true, reducedMotion:'reduce'});
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    page.on('response', res => { if (res.status() >= 400) errors.push(res.status() + ' ' + res.url()); });
    page.setDefaultTimeout(12000);
    await checkPages(page);
    await checkActions(page);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
