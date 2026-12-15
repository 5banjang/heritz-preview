export function mountRentalGallery(doc = document) {
  const grid = doc.querySelector('.editorial-home .rental-grid, .rental-home .rental-grid');
  const view = doc.defaultView;
  const cards = [...(grid?.querySelectorAll('figure') ?? [])];
  if (!view || !cards.length || grid.classList.contains('rental-gallery')) return () => {};

  const reduced = view.matchMedia('(prefers-reduced-motion: reduce)');
  const originalScroll = grid.scrollLeft;
  const originalStyles = cards.map(card => [card.style.getPropertyValue('--card-scale'), card.style.zIndex]);
  const tabs = doc.createElement('div');
  tabs.className = 'rental-style-tabs';
  tabs.setAttribute('role', 'group');
  tabs.setAttribute('aria-label', '렌탈 스타일 선택');
  const buttons = cards.map(card => {
    const button = doc.createElement('button');
    button.type = 'button';
    button.textContent = card.querySelector('strong').textContent;
    button.setAttribute('aria-pressed', 'false');
    tabs.append(button);
    return button;
  });
  const more = doc.createElement('a');
  more.href = grid.dataset?.moreHref || '../rental-preview/#collection';
  more.textContent = 'view more+';
  more.setAttribute('aria-label', '렌탈 전체 컬렉션 보기');
  tabs.append(more);
  grid.before(tabs);
  grid.classList.add('rental-gallery');
  let active = 0, frame = 0, disposed = false;
  const position = card => card.offsetLeft + card.offsetWidth / 2 - grid.clientWidth / 2;

  function update() {
    frame = 0;
    if (disposed) return;
    const step = cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : cards[0].offsetWidth;
    const distances = cards.map(card => Math.abs(position(card) - grid.scrollLeft) / Math.max(1, step));
    active = distances.indexOf(Math.min(...distances));
    cards.forEach((card, index) => {
      card.style.setProperty('--card-scale', String(Math.max(.65, 1 - distances[index] * .16)));
      card.style.zIndex = String(cards.length - Math.min(cards.length - 1, Math.round(distances[index])));
      card.classList.toggle('is-current', index === active);
      buttons[index].setAttribute('aria-pressed', String(index === active));
    });
  }
  function queue() {
    if (!disposed && !frame) frame = view.requestAnimationFrame(update);
  }
  function center(index, instant = false) {
    grid.scrollTo({left: position(cards[index]), behavior: instant || reduced.matches ? 'instant' : 'smooth'});
    queue();
  }
  function select(event) {
    const index = buttons.indexOf(event.target.closest('button'));
    if (index >= 0) center(index);
  }
  function focus(event) {
    const index = cards.indexOf(event.target.closest('figure'));
    if (index >= 0) center(index);
  }
  function resize() { center(active, true); }
  tabs.addEventListener('click', select);
  grid.addEventListener('scroll', queue, {passive:true});
  grid.addEventListener('focusin', focus);
  view.addEventListener('resize', resize);
  grid.scrollTo({left: position(cards[active]), behavior: 'instant'});
  update();

  return () => {
    if (disposed) return;
    disposed = true;
    view.cancelAnimationFrame(frame);
    tabs.removeEventListener('click', select);
    grid.removeEventListener('scroll', queue);
    grid.removeEventListener('focusin', focus);
    view.removeEventListener('resize', resize);
    tabs.remove();
    grid.classList.remove('rental-gallery');
    cards.forEach((card, index) => {
      card.classList.remove('is-current');
      const [scale, zIndex] = originalStyles[index];
      if (scale) card.style.setProperty('--card-scale', scale);
      else card.style.removeProperty('--card-scale');
      card.style.zIndex = zIndex;
    });
    grid.scrollLeft = originalScroll;
  };
}
