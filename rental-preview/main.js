'use strict';

document.querySelectorAll('[data-dialog]').forEach(button => {
  button.addEventListener('click', () => document.getElementById(button.dataset.dialog).showModal());
});

document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelectorAll('[data-close],a[href^="#"]').forEach(control => {
    control.addEventListener('click', () => dialog.close());
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
});

document.addEventListener('click', event => {
  const button = event.target.closest('[data-enlarge]');
  if (!button) return;
  const source = button.querySelector('img');
  const photo = document.getElementById('enlarged-photo');
  photo.src = source.src;
  photo.alt = source.alt;
  document.getElementById('photo-title').textContent = button.dataset.enlarge || 'Heritz Moments';
  document.getElementById('photo-dialog').showModal();
});

document.querySelectorAll('[data-grade]:not([data-filter])').forEach(button => {
  button.addEventListener('click', () => {
    const dialog = document.getElementById('grade-dialog');
    document.getElementById('grade-title').textContent = button.dataset.grade + ' · 렌탈 등급 안내';
    dialog.showModal();
  });
});
