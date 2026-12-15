import {mountRentalDrag} from './rental-drag.mjs?v=20261215-main';
import {mountHomeReveal} from './home-reveal.mjs?v=20261215-main';
import {mountRentalGallery} from './rental-gallery.mjs?v=20261215-main';

mountRentalGallery();
mountRentalDrag();
mountHomeReveal();
new IntersectionObserver(([entry]) => {
  document.body.classList.toggle('video-visible', entry.isIntersecting);
}).observe(document.querySelector('.video-opening'));
