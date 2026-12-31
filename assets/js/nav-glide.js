/* Header menu: square highlight that glides between links on hover. Vanilla JS. */
(function () {
  'use strict';
  function all(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function initNav() {
    var links = document.querySelector('.nav-links');
    if (!links) return;
    var items = all('a', links);
    if (!items.length) return;
    var glide = document.createElement('span');
    glide.className = 'nav-glide';
    glide.setAttribute('aria-hidden', 'true');
    links.insertBefore(glide, links.firstChild);
    links.classList.add('has-glide');
    var current = links.querySelector('a.current');
    var hovered = null;

    function place(target, animate) {
      if (!target) { glide.classList.remove('is-on'); return; }
      if (!animate) glide.classList.add('no-anim');
      glide.style.width = target.offsetWidth + 'px';
      glide.style.height = target.offsetHeight + 'px';
      glide.style.transform = 'translate(' + target.offsetLeft + 'px,' + target.offsetTop + 'px)';
      glide.classList.add('is-on');
      if (!animate) { void glide.offsetWidth; glide.classList.remove('no-anim'); }
    }
    function rest(animate) { place(hovered || current, animate); }

    items.forEach(function (a) {
      a.addEventListener('mouseenter', function () { hovered = a; rest(true); });
      a.addEventListener('focus', function () {
        if (a.matches(':focus-visible')) { hovered = a; rest(true); }
      });
      a.addEventListener('blur', function () { if (hovered === a) { hovered = null; rest(true); } });
    });
    links.addEventListener('mouseleave', function () { hovered = null; rest(true); });
    window.addEventListener('resize', function () { rest(false); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { rest(false); });
    rest(false);
  }

  function start() { try { initNav(); } catch (e) {} }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
