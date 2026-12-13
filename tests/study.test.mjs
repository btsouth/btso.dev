import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import sharp from 'sharp';
import { bearing, solve } from '../src/lib/study/holding.ts';
import { apps, campaign, campaignLink, storeLink } from '../src/lib/study/catalog.ts';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const lessons = JSON.parse(read('src/data/chart107-lessons.json'));

test('recommended entries, boundaries and reciprocal headings', () => {
  // A westbound inbound course reproduces the orientation of the AIM entry diagram.
  assert.equal(solve(270, 135, false).entry, 'Parallel');
  assert.equal(solve(270, 45, false).entry, 'Teardrop');
  assert.equal(solve(270, 270, false).entry, 'Direct');
  assert.equal(bearing(0), '360°');
  for (const left of [false, true]) {
    for (let course = 1; course <= 360; course++) {
      const counts = { Parallel: 0, Teardrop: 0, Direct: 0, boundary: 0 };
      for (let heading = 1; heading <= 360; heading++) {
        const { entry, outbound, teardrop } = solve(course, heading, left);
        assert.equal(outbound, (course + 180) % 360);
        assert.equal(teardrop, (course + (left ? 210 : 150)) % 360);
        const mirror = solve(course, 2 * course - heading, !left);
        assert.equal(mirror.entry, entry);
        counts[entry.endsWith('boundary') ? 'boundary' : entry]++;
      }
      assert.deepEqual(counts, { Parallel:109, Teardrop:69, Direct:179, boundary:3 });
    }
  }
});

test('all 60 pins use the correct orientation and size', async () => {
  assert.equal(lessons.length, 12);
  for (const l of lessons) {
    const file = 'public/assets/chart107/figures/' + l.figureId + '.webp';
    const {width,height} = await sharp(file).metadata();
    assert.deepEqual([l.width,l.height],[width,height],file);
    assert.equal(l.hotspots.length, 5);
    for (const {x,y,summary} of l.hotspots) assert(x>0 && x<1 && y>0 && y<1 && summary);
  }
});

test('all study pages have source-backed questions, working figure crops and store links', async () => {
  const sizes = { 'practice-test':10, 'sectional-chart-quiz':12, metar:3, 'approach-plates':9, 'holding-entries':0 };
  const sitemap = read('dist/sitemap-0.xml');
  for (const [app, product] of Object.entries(apps)) {
    const html = read('dist/' + app + '/index.html');
    assert(html.includes(storeLink(app)));
    const button = 'href="' + campaignLink(app).replaceAll('&', '&amp;') + '"';
    assert(html.includes(button));
    assert(/^[a-z-]{1,30}$/.test(campaign) && campaignLink(app).includes('pt=129029638&ct=' + campaign + '&mt=8'));
    assert(html.includes(product.full));
    for (const [slug] of product.tools) {
      const route = '/' + app + '/' + slug;
      const text = read('dist' + route + '/index.html');
      assert(html.includes('href="' + route + '"'));
      assert(sitemap.includes('https://btso.dev' + route + '</loc>'));
      assert(text.includes(button));
      const keys = [...text.matchAll(/data-key="([012])"/g)];
      assert.equal(keys.length,sizes[slug],route);
      assert.equal((text.match(/data-choice="[012]"/g) || []).length,3*keys.length);
      assert.equal((text.match(/data-verdict[ >]/g) || []).length,keys.length);
      const sources = [...text.matchAll(/class="reason"[^>]*>.*?<a href="([^"]+)"/gs)];
      assert.equal(sources.length, keys.length);
      for (const [, source] of sources) {
        const url = new URL(source);
        assert.equal(url.protocol, 'https:');
        assert(['www.faa.gov', 'www.ecfr.gov'].includes(url.hostname), source);
      }
      const crops = [...text.matchAll(/href="(\/assets\/[^"]+)"[^>]*>\s*<svg[^>]*viewBox="([\d ]+)"/g)];
      if (['approach-plates','sectional-chart-quiz'].includes(slug)) assert.equal(crops.length,keys.length);
      for (const [,path,box] of crops) {
        const [x,y,w,h] = box.split(' ').map(Number);
        const {width,height} = await sharp('public' + new URL(path, 'https://btso.dev').pathname).metadata();
        assert(x>=0 && y>=0 && w>0 && h>0 && x+w<=width && y+h<=height,path);
      }
    }
  }
});
