(() => {
  'use strict';
  const body = document.body;
  const door = document.querySelector('[data-door]');
  if (!door) return;

  let opening = false;
  const enter = () => {
    if (opening) return;
    opening = true;
    body.classList.add('is-opening');
    door.setAttribute('aria-label', 'Opening the doorway');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.setTimeout(() => { window.location.href = 'home.html'; }, reduced ? 20 : 1120);
  };
  door.addEventListener('click', enter);
})();
