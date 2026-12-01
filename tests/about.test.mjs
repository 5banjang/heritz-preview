import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { renderAbout, mountAbout } from '../about.mjs';
import { aboutTranslations } from '../about-translations.mjs';

test('story switches all six languages, restores Korean and disposes button listeners', () => {
  const heading = { innerText: '좋은 수트의 기준은,\n입는 사람입니다.', textContent: '' };
  const paragraphs = ['첫 문단', '둘째 문단', '셋째 문단'].map(textContent => ({ textContent }));
  const original = paragraphs.map(p => p.textContent);
  const copy = { lang: 'ko', querySelector: () => heading, querySelectorAll: () => paragraphs };
  const controls = { hidden: true };
  const buttons = ['ko', ...Object.keys(aboutTranslations)].map(language => ({
    dataset: { aboutLanguage: language },
    setAttribute(name, value) { this[name] = value; },
    addEventListener(name, fn) { this.click = fn; },
    removeEventListener() { delete this.click; },
  }));
  const previous = globalThis.window;
  globalThis.window = { addEventListener() {}, removeEventListener() {} };
  try {
    const dispose = mountAbout({
      querySelectorAll: selector => selector === '[data-about-language]' ? buttons : [],
      querySelector: selector => selector === '.about-copy' ? copy : selector === '.about-languages' ? controls : null,
    });
    assert.equal(controls.hidden, false);
    for (const button of [...buttons.slice(1), buttons[0]]) {
      button.click({ currentTarget: button });
      const language = button.dataset.aboutLanguage;
      assert.equal(copy.lang, language);
      assert.equal(button['aria-pressed'], 'true');
      assert.equal(buttons.filter(b => b['aria-pressed'] === 'true').length, 1);
      assert.deepEqual(paragraphs.map(p => p.textContent), language === 'ko' ? original : aboutTranslations[language].paragraphs);
      assert.equal(heading.textContent, language === 'ko' ? heading.innerText : aboutTranslations[language].title);
      assert.equal(paragraphs.length, 3);
      paragraphs.forEach(p => assert.ok(p.textContent.length > 0));
    }
    dispose();
    assert.ok(buttons.every(b => !b.click));
    const html = renderAbout(p => p);
    assert.equal((html.match(/data-about-language=/g) || []).length, 6);
    assert.match(html, /class="about-languages"[^>]* hidden/);
    assert.match(html, /class="about-copy" lang="ko"/);
  } finally {
    if (previous === undefined) delete globalThis.window; else globalThis.window = previous;
  }
});

const root = new URL('../', import.meta.url);
test('ABOUT static page preserves complete content, confirmed dates and real photo availability', async () => {
  const html = await readFile(new URL('about/index.html', root), 'utf8');
  assert.ok(html.includes(renderAbout(path => '../' + path)));
  for (const text of ['서계용', '이희택', '김법곤', '서울 복장 노동조합 위원장', '1998–2015', '브랜드 런칭', '법인 전환']) assert.ok(html.includes(text));
  const leeProfile = html.match(/<h3>이희택<\/h3>([\s\S]*?)<\/article>/)[1];
  assert.equal((leeProfile.match(/<li>/g) || []).length, 9);
  for (const text of ['2026–현재', '로페로테일러', '이태원 머큐리', '르네상스호텔 제왕 양복점', '플라지호텔 20세기 양복점', '롯데호텔 해창 양복점', '소공동 뉴라이프 양복점', '시청 AQ 양복점', '1975–1980', '을지로 광교 로마 양복점']) assert.ok(leeProfile.includes(text));
  assert.doesNotMatch(leeProfile, /추후 등록/);
  assert.equal((html.match(/class="about-portrait"/g) || []).length, 3);
  assert.equal((html.match(/id="brand-history"/g) || []).length, 1);
  assert.doesNotMatch(html, /1988|Hate\||ambassodor|소곡동/);
  for (const page of ['index.html', 'archive/index.html', 'event/index.html', 'store/index.html', 'tailoring/index.html']) {
    assert.match(await readFile(new URL(page, root), 'utf8'), /href="(?:\.\.\/)?about\/">ABOUT<\/a>/);
  }
});

test('B.I Guide has a third rail link, outlined logo variants and an AI download', async () => {
  const html = await readFile(new URL('about/index.html', root), 'utf8');
  const rail = html.match(/<nav class="about-rail"[\s\S]*?<\/nav>/)[0];
  assert.deepEqual([...rail.matchAll(/href="([^"]+)"/g)].map(match => match[1]), ['#brand-intro', '#brand-history', '#brand-bi']);
  assert.equal((html.match(/id="brand-bi"/g) || []).length, 1);
  for (const name of ['heritz-horizontal.svg', 'heritz-combination.svg']) {
    assert.ok(html.includes(`src="../assets/brand/${name}"`), name);
    const svg = await readFile(new URL(`assets/brand/${name}`, root), 'utf8');
    assert.match(svg, /<svg\b/);
    assert.match(svg, /<path\b/);
    assert.doesNotMatch(svg, /<(?:script|text)\b/i);
  }
  const download = html.match(/<a\b[^>]*href="\.\.\/assets\/brand\/heritz-logo\.ai"[^>]*>/)?.[0];
  assert.ok(download);
  assert.match(download, /\bdownload(?:[\s=>])/);
  assert.ok((await stat(new URL('assets/brand/heritz-logo.ai', root))).size > 0);
  assert.ok(html.includes('src="../assets/brand/heritz-wordmark.png"'));
  assert.equal((html.match(/class="about-logo"/g) || []).length, 3);
  assert.ok((await stat(new URL('assets/brand/heritz-wordmark.png', root))).size > 0);
});

test('ABOUT routing supports direct links, fragments and main-page navigation', async () => {
  const source = await readFile(new URL('app.js', root), 'utf8');
  const routeCode = source.slice(source.indexOf('function parseRoute('), source.indexOf('const SEO_METADATA'));
  for (const [path, hash, expectedPage, selection] of [
    ['/about/', '', 'about', ''], ['/about/', '#brand-history', 'about', 'brand-history'],
    ['/about', '#brand-intro', 'about', 'brand-intro'], ['/about/', '#/main/rental', 'main', 'rental'],
    ['/', '#/about/brand-history', 'about', 'brand-history'], ['/heritz-preview/about/', '#brand-history', 'about', 'brand-history'],
    ['/about/', '#brand-bi', 'about', 'brand-bi'], ['/', '#/about/brand-bi', 'about', 'brand-bi'],
    ['/heritz-preview/about/', '#brand-bi', 'about', 'brand-bi'],
  ]) {
    const result = runInNewContext(routeCode + '\nparseRoute();', { location: { pathname: path, hash }, BASE_PATH: '/' });
    assert.equal(result.page, expectedPage);
    assert.equal(result.selection, selection);
  }
});

test('ABOUT rail follows scrolling and resize, batches work and removes listeners on disposal', () => {
  const listeners = new Map();
  const frames = new Map();
  let sequence = 0, historyTop = 900, biTop = 1800;
  const links = ['#brand-intro', '#brand-history', '#brand-bi'].map(href => ({
    attrs: new Map([['href', href]]), getAttribute(name) { return this.attrs.get(name); },
    setAttribute(name, value) { this.attrs.set(name, value); }, removeAttribute(name) { this.attrs.delete(name); },
  }));
  const previous = { window: globalThis.window, requestAnimationFrame: globalThis.requestAnimationFrame, cancelAnimationFrame: globalThis.cancelAnimationFrame };
  globalThis.window = { innerHeight: 800, addEventListener: (name, fn) => listeners.set(name, fn), removeEventListener: name => listeners.delete(name) };
  globalThis.requestAnimationFrame = fn => { frames.set(++sequence, fn); return sequence; };
  globalThis.cancelAnimationFrame = id => frames.delete(id);
  const flush = () => { const callbacks = [...frames.values()]; frames.clear(); callbacks.forEach(fn => fn()); };
  try {
    const dispose = mountAbout({ querySelectorAll: selector => selector === ".about-rail a" ? links : [], querySelector: selector => selector.startsWith(".") ? null : ({
      getBoundingClientRect: () => ({ top: selector === '#brand-bi' ? biTop : selector === '#brand-history' ? historyTop : 0 }),
    }) });
    assert.equal(links[0].attrs.get('aria-current'), 'location');
    historyTop = 200;
    listeners.get('scroll')(); listeners.get('scroll')();
    assert.equal(frames.size, 1);
    flush();
    assert.equal(links[1].attrs.get('aria-current'), 'location');
    assert.equal(links[0].attrs.has('aria-current'), false);
    biTop = 200; listeners.get('scroll')(); flush();
    assert.equal(links[2].attrs.get('aria-current'), 'location');
    assert.equal(links[1].attrs.has('aria-current'), false);
    assert.equal(links.filter(link => link.attrs.has('aria-current')).length, 1);
    biTop = 900; listeners.get('scroll')(); flush();
    assert.equal(links[1].attrs.get('aria-current'), 'location');
    assert.equal(links[2].attrs.has('aria-current'), false);
    historyTop = 900; listeners.get('resize')(); flush();
    assert.equal(links[0].attrs.get('aria-current'), 'location');
    listeners.get('scroll')(); dispose();
    assert.equal(listeners.size, 0); assert.equal(frames.size, 0);
    assert.equal(mountAbout(null), undefined);
  } finally {
    for (const [key, value] of Object.entries(previous)) value === undefined ? delete globalThis[key] : globalThis[key] = value;
  }
});
