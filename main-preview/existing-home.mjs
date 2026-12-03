import {mountRentalDrag} from '../rental-drag.mjs';

mountRentalDrag();
new IntersectionObserver(([entry]) => {
  document.body.classList.toggle('video-visible', entry.isIntersecting);
}).observe(document.querySelector('.video-opening'));
