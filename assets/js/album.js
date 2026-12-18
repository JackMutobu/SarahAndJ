/* The grid is an ordinary collection of image links without JavaScript. */
(function () {
  'use strict';
  const dialog = document.getElementById('viewer');
  const image = document.getElementById('viewer-photo');
  const photos = Array.from(document.querySelectorAll('[data-collection]'));
  const filters = document.querySelectorAll('[data-filter]');
  const video = document.querySelector('.film-player video');
  let selection = photos, index = 0, start;

  function translate() {
    dialog.querySelectorAll('button').forEach(button => {
      button.setAttribute('aria-label', window.t('viewer.' + button.value));
    });
    if (video && video.textTracks && video.textTracks[0]) {
      video.textTracks[0].mode = window.langue() === 'sw' ? 'showing' : 'disabled';
    }
  }
  document.addEventListener('langue', translate);
  translate();

  function show(position) {
    index = (position + selection.length) % selection.length;
    const link = selection[index];
    image.src = link.href;
    document.getElementById('viewer-caption').textContent = link.querySelector('span').textContent;
    document.getElementById('viewer-count').textContent = (index + 1) + ' / ' + selection.length;
  }
  filters.forEach(button => button.addEventListener('click', () => {
    filters.forEach(item => item.setAttribute('aria-pressed', item === button));
    photos.forEach(item => {
      item.hidden = button.dataset.filter !== 'all' && item.dataset.collection !== button.dataset.filter;
    });
    selection = photos.filter(item => !item.hidden);
  }));
  if (typeof dialog.showModal !== 'function') return;
  photos.forEach(link => link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    show(selection.indexOf(link));
    if (video && !video.paused) video.pause();
    dialog.showModal();
    document.body.classList.add('viewing');
  }));
  dialog.addEventListener('close', () => {
    document.body.classList.remove('viewing');
    image.removeAttribute('src');
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog || event.target.value === 'close') dialog.close();
    if (event.target.value === 'previous') show(index - 1);
    if (event.target.value === 'next') show(index + 1);
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') show(index + 1);
    if (event.key === 'ArrowLeft') show(index - 1);
  });
  image.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive: true});
  image.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5)) show(index + (dx < 0 ? 1 : -1));
    start = null;
  }, {passive: true});
})();
