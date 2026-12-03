import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const script = fs.readFileSync('analytics-events.js', 'utf8');

function simulateClick(href) {
  let clickHandler;
  const calls = [];
  const context = {
    document: { addEventListener(name, fn) {
      if (name === 'click') clickHandler = fn;
    }},
    window: { gtag(...args) { calls.push(args); } },
    location: { href: 'https://heritztailor.com/tailoring/' },
    URL,
  };
  vm.runInNewContext(script, context);
  assert.equal(typeof clickHandler, 'function', 'delegated click handler missing');
  const link = { href };
  clickHandler({ target: { closest(selector) {
    assert.equal(selector, 'a[href]');
    return link;
  }}});
  return calls;
}

test('Naver booking clicks generate one named GA4 event', () => {
  const calls = simulateClick('https://naver.me/G7ZOAG1j');
  assert.equal(calls.length, 1);
  assert.equal(calls[0][0], 'event');
  assert.equal(calls[0][1], 'naver_booking_click');
  assert.equal(calls[0][2].link_location, 'naver.me');
});

test('Kakao consultation clicks generate one named GA4 event', () => {
  const calls = simulateClick('https://pf.kakao.com/_ljgUxj/chat');
  assert.equal(calls.length, 1);
  assert.equal(calls[0][1], 'kakao_consult_click');
  assert.equal(calls[0][2].link_location, 'pf.kakao.com');
});

test('Phone clicks are tracked separately', () => {
  const calls = simulateClick('tel:025119876');
  assert.equal(calls.length, 1);
  assert.equal(calls[0][1], 'phone_click');
});

test('Unrelated links do not produce contact intent events', () => {
  assert.equal(simulateClick('https://www.instagram.com/heritztailor_/').length, 0);
  assert.equal(simulateClick('https://heritztailor.com/archive/').length, 0);
});

test('Each public page loads the GA4 contact events script exactly once', () => {
  for (const page of ['index.html','archive/index.html','event/index.html','store/index.html','tailoring/index.html']) {
    const html = fs.readFileSync(page, 'utf8');
    assert.equal((html.match(/analytics-events\.js/g) ?? []).length, 1, page);
  }
});
