export const NOTICES = [
  {text:'나만의 맞춤 수트를 만나보세요', href:'../tailoring/'},
  {text:'궁금한 점은 카카오톡으로 상담하세요', href:'https://pf.kakao.com/_ljgUxj/chat'},
  {text:'헤리츠의 새로운 혜택을 확인하세요', href:'../event/'},
  {text:'특별한 날을 위한 렌탈 컬렉션', href:'../rental-preview/collection.html'},
];

export function mountPreview(root = document) {
  const video = root.querySelector('video');
  const notice = root.querySelector('.notice');
  const link = notice.querySelector('a');
  const toggle = root.querySelector('.motion-toggle');
  const menu = root.querySelector('#preview-menu-dialog');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = motion.matches;
  let blocked = false;
  let index = 0;
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  video.autoplay = true;

  function updateControl() {
    const stopped = paused || blocked;
    toggle.setAttribute('aria-pressed', String(stopped));
    toggle.setAttribute('aria-label', stopped ? '배경 영상과 소식 자동 재생 시작' : '배경 영상과 소식 자동 재생 일시정지');
    toggle.querySelector('.motion-label').textContent = stopped ? '재생' : '일시정지';
    toggle.querySelector('[aria-hidden]').textContent = stopped ? '▷' : 'Ⅱ';
  }
  function sync() {
    updateControl();
    if (paused || root.hidden || menu.open) video.pause();
    else video.play().catch(() => {
      // A browser autoplay rejection is not a user pause; retry when ready or touched.
      if (!paused && !root.hidden && !menu.open && video.paused) {
        blocked = true;
        updateControl();
      }
    });
  }
  const timer = setInterval(() => {
    if (paused || root.hidden || menu.open || notice.hidden || notice.matches(':hover, :focus-within')) return;
    const item = NOTICES[index = (index + 1) % NOTICES.length];
    link.href = item.href;
    link.querySelector('.notice-copy').textContent = item.text;
    if (item.href.startsWith('https://')) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    } else {
      link.removeAttribute('target');
      link.removeAttribute('rel');
    }
  }, 5000);
  toggle.addEventListener('click', () => { paused = blocked ? false : !paused; blocked = false; sync(); });
  notice.querySelector('button').addEventListener('click', () => {
    notice.hidden = true;
    clearInterval(timer);
    root.querySelector('.menu-toggle').focus();
  });
  root.querySelector('.menu-toggle').addEventListener('click', () => { menu.showModal(); sync(); });
  root.querySelector('.menu-close').addEventListener('click', () => menu.close());
  menu.addEventListener('close', sync);
  root.addEventListener('visibilitychange', sync);
  root.addEventListener('pointerdown', () => { if (blocked && !paused) sync(); }, {passive:true});
  video.addEventListener('canplay', sync);
  video.addEventListener('playing', () => { blocked = false; updateControl(); });
  motion.addEventListener('change', () => { paused = motion.matches; sync(); });
  video.addEventListener('error', () => { root.querySelector('.video-status').hidden = false; });
  video.querySelector('source:last-of-type').addEventListener('error', () => { root.querySelector('.video-status').hidden = false; });
  video.addEventListener('loadeddata', () => { root.querySelector('.video-status').hidden = true; });
  sync();
}

export function mountHeaderContrast(root = document, viewport = window) {
  const header = root.querySelector('.preview-site-header');
  const lightSections = root.querySelectorAll('.editorial-home > section:not(.tailoring-entry), .editorial-footer');
  let scheduled = false;
  function update() {
    scheduled = false;
    const {top, height} = header.getBoundingClientRect();
    const midpoint = top + height / 2;
    header.classList.toggle('is-light', [...lightSections].some(section => {
      const bounds = section.getBoundingClientRect();
      return bounds.top <= midpoint && bounds.bottom > midpoint;
    }));
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    viewport.requestAnimationFrame(update);
  }
  viewport.addEventListener('scroll', schedule, {passive:true});
  viewport.addEventListener('resize', schedule);
  viewport.addEventListener('pageshow', schedule);
  update();
}

if (typeof document !== 'undefined') {
  mountPreview();
  mountHeaderContrast();
}

if (location.hash === '#/main/booking' || location.hash === '#/main/rental') {
  location.replace('#' + location.hash.split('/').pop());
}
