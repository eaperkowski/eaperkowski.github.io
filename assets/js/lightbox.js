/* Click-to-enlarge for figures on the homepage and Research page. No dependencies. */
(function () {
  var figures = Array.prototype.slice.call(document.querySelectorAll('main figure.media'));
  var imgs = figures.map(function (f) { return f.querySelector('.ph img'); }).filter(Boolean);
  if (!imgs.length) return;

  var box = document.createElement('div');
  box.className = 'lightbox';
  box.hidden = true;
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Enlarged figure');
  box.innerHTML = '<button type="button" class="lightbox-close" aria-label="Close enlarged figure">&times;</button>' +
    '<figure><img alt=""><figcaption></figcaption></figure>';
  document.body.appendChild(box);
  var big = box.querySelector('img');
  var cap = box.querySelector('figcaption');
  var closeBtn = box.querySelector('.lightbox-close');
  var opener = null;

  function open(img) {
    opener = img;
    big.src = img.getAttribute('data-full') || img.currentSrc || img.src;
    big.alt = img.alt || '';
    var fig = img.closest('figure');
    var fc = fig && fig.querySelector('figcaption');
    cap.innerHTML = fc ? fc.innerHTML : '';
    cap.hidden = !fc;
    box.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    closeBtn.focus();
  }
  function close() {
    if (box.hidden) return;
    box.hidden = true;
    big.removeAttribute('src');
    document.documentElement.style.overflow = '';
    if (opener) opener.focus();
    opener = null;
  }

  imgs.forEach(function (img) {
    img.classList.add('zoomable');
    img.setAttribute('tabindex', '0');
    img.setAttribute('role', 'button');
    img.setAttribute('aria-haspopup', 'dialog');
    img.setAttribute('aria-label', (img.alt ? img.alt + '. ' : '') + 'Enlarge figure');
    var fig = img.closest('figure');
    if (fig && !fig.querySelector('.enlarge-cue')) {
      var cue = document.createElement('p');
      cue.className = 'enlarge-cue';
      cue.innerHTML = '<span class="cue-click">Click to enlarge</span><span class="cue-tap">Tap to enlarge</span>';
      var ph = img.closest('.ph');
      if (ph && ph.parentNode === fig) ph.insertAdjacentElement('afterend', cue);
      else img.insertAdjacentElement('afterend', cue);
    }
    img.addEventListener('click', function () { open(img); });
    img.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(img); }
    });
  });

  closeBtn.addEventListener('click', close);
  box.addEventListener('click', function (e) {
    if (e.target === box || e.target === big || e.target.tagName !== 'A') close();
  });
  document.addEventListener('keydown', function (e) {
    if (box.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    if (e.key === 'Tab') {
      var focusables = [closeBtn].concat(Array.prototype.slice.call(cap.querySelectorAll('a')));
      var i = focusables.indexOf(document.activeElement);
      e.preventDefault();
      var next = e.shiftKey ? i - 1 : i + 1;
      if (next < 0) next = focusables.length - 1;
      if (next >= focusables.length) next = 0;
      focusables[next].focus();
    }
  });
})();
