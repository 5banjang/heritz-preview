(() => {
  const section = document.querySelector('#moments');
  const track = section?.querySelector('.moment-grid');
  if (!track) return;
  const slides = [...track.querySelectorAll('figure')];
  if (slides.length < 2) return;
  const toggle = section.querySelector('[data-moments-toggle]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = false, visible = false, interacting = false, resumeTimer, frame = 0, lastTime = null, position = 0;

  const copies = slides.map(slide => {
    const copy = slide.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    const button = copy.querySelector('button');
    button.tabIndex = -1;
    button.removeAttribute('data-enlarge');
    button.addEventListener('click', () => slide.querySelector('button').click());
    track.append(copy);
    return copy;
  });
  track.classList.add('is-film');
  section.querySelector('.hero-controls').hidden = false;
  const length = () => copies[0].offsetLeft - slides[0].offsetLeft;
  const canPlay = () => visible && !paused && !interacting && !motion.matches && !document.hidden &&
    !section.querySelector(':focus-visible') && !document.querySelector('dialog[open]');

  function tick(time) {
    frame = 0;
    if (!canPlay()) { lastTime = null; return; }
    const span = length();
    if (span > 0 && lastTime !== null) {
      position = (position + Math.min(time - lastTime, 64) * .028) % span;
      track.scrollLeft = position;
    }
    lastTime = time;
    frame = requestAnimationFrame(tick);
  }
  function schedule() {
    cancelAnimationFrame(frame);
    frame = 0;
    lastTime = null;
    position = track.scrollLeft;
    const stopped = paused || motion.matches;
    toggle.textContent = stopped ? '자동 재생' : '일시정지';
    toggle.setAttribute('aria-pressed', String(!stopped));
    toggle.setAttribute('aria-label', stopped ? '사진 필름 자동 재생' : '사진 필름 일시정지');
    if (canPlay()) frame = requestAnimationFrame(tick);
  }
  function pauseInteraction() { clearTimeout(resumeTimer); interacting = true; schedule(); }
  function resumeInteraction() {
    clearTimeout(resumeTimer);
    resumeTimer = setTimeout(() => { interacting = false; schedule(); }, 800);
  }
  function advance(step) {
    pauseInteraction();
    const stride = slides[1].offsetLeft - slides[0].offsetLeft;
    const span = length();
    if (stride <= 0 || span <= 0) { resumeInteraction(); return; }
    const current = Math.round(track.scrollLeft / stride);
    const index = ((current + step) % slides.length + slides.length) % slides.length;
    track.scrollTo({left:index * stride, behavior:motion.matches ? 'instant' : 'smooth'});
    resumeInteraction();
  }
  toggle.addEventListener('click', () => { paused = !paused; schedule(); });
  section.querySelectorAll('[data-moments-step]').forEach(button => {
    button.addEventListener('click', () => advance(Number(button.dataset.momentsStep)));
  });
  for (const event of ['focusin','focusout']) {
    section.addEventListener(event, () => setTimeout(schedule, 0));
  }
  track.addEventListener('pointerdown', pauseInteraction, {passive:true});
  window.addEventListener('pointerup', resumeInteraction, {passive:true});
  window.addEventListener('pointercancel', resumeInteraction, {passive:true});
  track.addEventListener('wheel', () => { pauseInteraction(); resumeInteraction(); }, {passive:true});
  track.addEventListener('focusin', event => {
    const slide = event.target.closest('figure');
    if (slides.includes(slide)) track.scrollTo({left:slide.offsetLeft - slides[0].offsetLeft, behavior:'instant'});
  });
  document.addEventListener('visibilitychange', schedule);
  document.addEventListener('close', schedule, true);
  motion.addEventListener('change', schedule);
  window.addEventListener('resize', schedule);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); }, {threshold:0}).observe(track);
  schedule();
})();
