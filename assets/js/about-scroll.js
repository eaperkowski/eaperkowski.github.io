(function () {
  var root = document.documentElement;
  var frame = document.querySelector('.about-frame');
  var panel = document.querySelector('.about-panel');
  var copy = document.querySelector('.about-copy');
  var profile = panel && panel.querySelector('.profile');
  var profileItems = profile ? Array.prototype.slice.call(profile.querySelectorAll('li')) : [];
  var right = frame && frame.querySelector('.right');
  if (!frame || !panel || !copy || !right || !profile) return;
  root.classList.add('about-js');
  right.style.zIndex = '4';

  // Split layout: on desktop (>= 981px) the About me copy leaves the sticky panel and becomes the
  // first card of the right column, so it stays visible and scrolls with the page. On mobile it
  // returns to its original place inside the panel.
  var main = right.querySelector('main');
  var copyHome = copy.parentNode;
  var copyNext = copy.nextSibling;
  function placeCopy() {
    if (!main) return;
    if (desktop.matches) {
      if (copy.parentNode !== main) {
        main.insertBefore(copy, main.firstChild);
        copy.classList.add('card', 'glass', 'about-card');
      }
    } else if (copy.parentNode !== copyHome) {
      copyHome.insertBefore(copy, copyNext);
      copy.classList.remove('card', 'glass', 'about-card');
    }
  }
  // placeCopy() runs from measure(), after the media queries are defined.

  var desktop = window.matchMedia('(min-width: 981px)');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var G = null; // immutable desktop geometry measured in measure()
  var M = null; // immutable mobile geometry measured in measure()

  function clamp(a, x, b) { return Math.min(b, Math.max(a, x)); }
  function px(v) { return parseFloat(v) || 0; }
  function set(k, v) { frame.style.setProperty(k, v); }
  function smoothstep(t) {
    t = clamp(0, t, 1);
    return t * t * (3 - 2 * t);
  }

  function solveSmoothstep(target) {
    if (target <= 0) return 0;
    if (target >= 1) return 1;
    var lo = 0, hi = 1;
    for (var i = 0; i < 18; i++) {
      var mid = (lo + hi) * 0.5;
      if (smoothstep(mid) < target) lo = mid;
      else hi = mid;
    }
    return (lo + hi) * 0.5;
  }

  function measureProfile() {
    var pcs = getComputedStyle(profile);
    var profRect = profile.getBoundingClientRect();
    var fullH = profRect.height;
    var mt = px(pcs.marginTop);
    var pt = px(pcs.paddingTop);
    var bt = px(pcs.borderTopWidth);
    var denom = Math.max(1, fullH - pt);
    var hEnd = 0.80; // sidebar finishes growing vertically by r = 0.80
    var rClear = [];
    for (var i = 0; i < profileItems.length; i++) {
      var itemBot = profileItems[i].getBoundingClientRect().bottom - profRect.top - pt - bt;
      // Require 3px of vertical clearance past each item's bottom before it begins fading in.
      var frac = clamp(0, (itemBot + 3 + bt) / denom, 1);
      rClear.push(solveSmoothstep(frac) * hEnd);
    }
    return {
      fullH: fullH,
      mt: mt,
      pt: pt,
      bt: bt,
      hEnd: hEnd,
      rClear: rClear
    };
  }

  function resetProfileStyles() {
    profile.style.height = '';
    profile.style.marginTop = '';
    profile.style.paddingTop = '';
    profile.style.borderTopColor = '';
    profile.style.borderTopWidth = '';
    profile.style.opacity = '';
    profile.style.pointerEvents = '';
    profile.style.visibility = '';
    profile.removeAttribute('aria-hidden');
    for (var i = 0; i < profileItems.length; i++) {
      profileItems[i].style.opacity = '';
      profileItems[i].style.transform = '';
    }
  }

  function applyProfile(r, P) {
    r = clamp(0, r, 1);
    set('--links', r.toFixed(5));
    if (r <= 0.001) {
      profile.style.height = '0px';
      profile.style.marginTop = '0px';
      profile.style.paddingTop = '0px';
      profile.style.borderTopColor = 'transparent';
      profile.style.borderTopWidth = '0px';
      profile.style.opacity = '0';
      profile.style.pointerEvents = 'none';
      profile.style.visibility = 'hidden';
      profile.setAttribute('aria-hidden', 'true');
      for (var i = 0; i < profileItems.length; i++) {
        profileItems[i].style.opacity = '0';
        profileItems[i].style.transform = reduce.matches ? '' : 'translateY(-4px)';
      }
      return;
    }

    if (r >= 0.999) {
      profile.style.height = '';
      profile.style.marginTop = '';
      profile.style.paddingTop = '';
      profile.style.borderTopColor = '';
      profile.style.borderTopWidth = '';
      profile.style.opacity = '1';
      profile.style.pointerEvents = '';
      profile.style.visibility = '';
      profile.setAttribute('aria-hidden', 'false');
      for (var j = 0; j < profileItems.length; j++) {
        profileItems[j].style.opacity = '1';
        profileItems[j].style.transform = '';
      }
      return;
    }

    var eH = smoothstep(clamp(0, r / P.hEnd, 1));
    profile.style.visibility = '';
    profile.style.borderTopWidth = '';
    profile.style.height = (eH * P.fullH).toFixed(2) + 'px';
    profile.style.marginTop = (eH * P.mt).toFixed(2) + 'px';
    profile.style.paddingTop = (eH * P.pt).toFixed(2) + 'px';
    var ruleAlpha = smoothstep(r / 0.28);
    profile.style.borderTopColor = 'color-mix(in srgb, var(--rule) ' + (ruleAlpha * 100).toFixed(1) + '%, transparent)';
    profile.style.opacity = '1';
    profile.style.pointerEvents = r > 0.7 ? '' : 'none';
    profile.setAttribute('aria-hidden', r > 0.35 ? 'false' : 'true');

    var fadeSpan = 0.18;
    for (var k = 0; k < profileItems.length; k++) {
      var start = P.rClear[k];
      var it = r <= start ? 0 : smoothstep((r - start) / fadeSpan);
      profileItems[k].style.opacity = it.toFixed(3);
      profileItems[k].style.transform = it < 0.999 ? 'translateY(' + ((-4 * (1 - it)).toFixed(2)) + 'px)' : '';
    }
  }

  function measure() {
    placeCopy();
    frame.classList.remove('rm-scrolled');
    set('--p', '1');
    set('--q', '1');
    set('--s', '0');
    set('--clip-l', '0px');
    set('--clip-r', '30px');
    set('--pr-r', '32px');
    set('--links', '1');
    copy.style.opacity = '';
    copy.style.transform = '';
    copy.style.visibility = '';
    copy.style.maskImage = '';
    copy.style.webkitMaskImage = '';
    copy.style.width = '';
    copy.style.removeProperty('--dx');
    right.style.transform = '';
    resetProfileStyles();
    G = null;
    M = null;

    if (desktop.matches) {
      frame.classList.add('measuring');
      var fw = frame.getBoundingClientRect().width;
      var sw = panel.getBoundingClientRect().width;
      var profInfo = measureProfile();
      frame.classList.remove('measuring');

      var gap = 28;
      var cs = getComputedStyle(panel);
      var stickyTop = px(cs.top);
      var frameTop = frame.getBoundingClientRect().top + window.scrollY;

      // Measure compact open panel height with external links hidden.
      applyProfile(0, profInfo);
      var openH = panel.getBoundingClientRect().height;
      resetProfileStyles();

      var cardPadL = 50;
      var copyLeft = sw + gap + cardPadL;
      var copyW = Math.min(700, fw - copyLeft - 50);

      set('--fw', fw + 'px');
      set('--sw', sw + 'px');
      set('--gap', gap + 'px');
      set('--pad-l', cs.paddingLeft);
      set('--pad-r', cs.paddingRight);
      set('--copy-left', copyLeft + 'px');
      set('--copy-w', copyW + 'px');
      set('--open-h', openH.toFixed(1) + 'px');

      // Split card geometry. The About me card is at least as tall as the open panel, with its text
      // vertically centered, so at y = 0 its box coincides with the unified panel. The text keeps the
      // width it has inside the open panel, so it never reflows during the split.
      var ccs = getComputedStyle(copy);
      var cardInnerW = copy.clientWidth - px(ccs.paddingLeft) - px(ccs.paddingRight);
      var textW = Math.min(copyW, cardInnerW);
      var textLeft = px(ccs.borderLeftWidth) + px(ccs.paddingLeft);
      set('--text-w', textW.toFixed(1) + 'px');

      // Scroll schedule:
      // [0 .. Ysplit]    : The unified panel splits. The left part narrows to the sidebar width (p),
      //                    the About me card's glass surface fades in as the gap opens, and My Research
      //                    narrows from full width to the right column (q). The About me card stays
      //                    pinned with the panel, fully visible.
      // [Ysplit ..]      : About me card and My Research scroll naturally (1:1) up the right column.
      // [YlinksStart .. YlinksEnd]: Sidebar expands and reveals each link only after its full row
      //                    height is cleared, preventing any bottom-edge clipping.
      var Ysplit = 170;
      var YlinksStart = 118;
      var YlinksEnd = 290;

      // .right's CSS top is chosen so that at y = Ysplit the About me card sits at stickyTop,
      // level with the sidebar, and from there on it scrolls 1:1 with no transform.
      var rightCssTop = Ysplit + stickyTop - frameTop;
      set('--right-top', rightCssTop.toFixed(1) + 'px');

      // Reduced-motion static positions (open at top; scrolled split state).
      // Open state: the About me card overlays the full-width panel, so the right column starts at the frame top.
      set('--rm-top-open', '0px');
      set('--rm-top-scrolled', rightCssTop.toFixed(1) + 'px');

      G = {
        fw: fw,
        sw: sw,
        gap: gap,
        openH: openH,
        copyLeft: copyLeft,
        copyW: copyW,
        textLeft: textLeft,
        stickyTop: stickyTop,
        frameTop: frameTop,
        rightCssTop: rightCssTop,
        Ysplit: Ysplit,
        YlinksStart: YlinksStart,
        YlinksEnd: YlinksEnd,
        prof: profInfo
      };

      // Measure .right height at its final narrow column width (--q: 1).
      var rightH = right.getBoundingClientRect().height;
      frame.style.minHeight = Math.ceil(rightCssTop + rightH) + 'px';
    } else {
      frame.style.minHeight = '';
      set('--right-top', '');
      M = {
        prof: measureProfile(),
        yStart: 100,
        yEnd: 360
      };
    }

    update();
  }

  // Pure function of current scrollY: scrolling down and back up produce identical geometry.
  function update() {
    var y = Math.max(0, window.scrollY || window.pageYOffset || 0);

    if (reduce.matches) {
      var scrolled = y >= 160;
      frame.classList.toggle('rm-scrolled', scrolled);
      if (desktop.matches && G) {
        set('--p', scrolled ? '1' : '0');
        set('--q', scrolled ? '1' : '0');
        set('--s', scrolled ? '1' : '0');
        set('--clip-l', scrolled ? '0px' : '100%');
        set('--clip-r', scrolled ? '30px' : '0px');
        set('--pr-r', '32px');
        applyProfile(scrolled ? 1 : 0, G.prof);
        // Open state: shift the About me text right to its place beside the identity.
        if (scrolled) copy.style.removeProperty('--dx');
        else copy.style.setProperty('--dx', Math.max(0, G.copyLeft - G.textLeft).toFixed(2) + 'px');
        copy.removeAttribute('aria-hidden');
        right.style.transform = '';
      } else if (!desktop.matches && M) {
        applyProfile(scrolled ? 1 : 0, M.prof);
        copy.removeAttribute('aria-hidden');
        right.style.transform = '';
      }
      return;
    }

    if (desktop.matches && G) {
      // 1. Split progress. Panel narrowing (p) and column narrowing (q) share the previous timing,
      //    now spread over [0 .. Ysplit].
      var tSplit = clamp(0, y / G.Ysplit, 1);
      var sSplit = smoothstep(tSplit);
      var p = Math.pow(sSplit, 1.45);
      var q = sSplit;
      set('--p', p.toFixed(5));
      set('--q', q.toFixed(5));
      var panelW = G.sw + (1 - p) * (G.fw - G.sw);
      var cardLeft = q * (G.sw + G.gap);

      // 2. About me card surface: fades in as the gap between the panel's right edge and the card's
      //    left edge opens, and is fully drawn once that gap reaches the column gap.
      var gapNow = cardLeft - panelW;
      var s = smoothstep(clamp(0, gapNow / G.gap, 1));
      set('--s', s.toFixed(4));
      // Surface clip: hide the card surface left of the panel's right edge (relative to the card box).
      var rightW = G.fw - cardLeft;
      var clipL = clamp(0, panelW - cardLeft, rightW + 2);
      set('--clip-l', clipL.toFixed(2) + 'px');
      // Square off the revealed surface's left corners while it is still joined to the panel.
      set('--clip-r', (30 * s).toFixed(2) + 'px');
      var revealed = Math.max(0, rightW - clipL);
      var tRev = smoothstep(clamp(0, revealed / 32, 1));
      var prR = 32 * ((1 - tRev) * (1 - s) + s);
      set('--pr-r', prR.toFixed(2) + 'px');

      // Text stays fixed within the frame while the card's left edge moves: offset from the card's
      // content edge to the open-panel text position (copyLeft). Never negative, so text never
      // crosses the card's padding edge.
      var dx = Math.max(0, G.copyLeft - (cardLeft + G.textLeft));
      copy.style.setProperty('--dx', dx.toFixed(2) + 'px');

      // 3. External links populate smoothly into the sidebar over [YlinksStart .. YlinksEnd].
      var rLinks = clamp(0, (y - G.YlinksStart) / (G.YlinksEnd - G.YlinksStart), 1);
      applyProfile(rLinks, G.prof);

      // 4. Right column vertical motion:
      //    - [0 .. yPin]      : moves 1:1 with the panel until the panel pins at stickyTop.
      //    - [yPin .. Ysplit] : About me card stays pinned at the panel top while the split completes.
      //    - [Ysplit ..]      : pure 1:1 native scroll (translateY = 0).
      if (y >= G.Ysplit) {
        right.style.transform = '';
      } else {
        var yPin = Math.max(0, G.frameTop - G.stickyTop);
        var desiredScreenTop = y <= yPin ? G.frameTop - y : G.stickyTop;
        var natScreenTop = G.frameTop + G.rightCssTop - y;
        var ty = desiredScreenTop - natScreenTop;
        right.style.transform = Math.abs(ty) < 0.01 ? '' : 'translateY(' + ty.toFixed(2) + 'px)';
      }
    } else if (!desktop.matches && M) {
      copy.style.opacity = '';
      copy.style.transform = '';
      copy.style.visibility = '';
      copy.style.maskImage = '';
      copy.style.webkitMaskImage = '';
      copy.removeAttribute('aria-hidden');
      right.style.transform = '';

      var rMob = clamp(0, (y - M.yStart) / (M.yEnd - M.yStart), 1);
      applyProfile(rMob, M.prof);
    }
  }

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  desktop.addEventListener('change', measure);
  reduce.addEventListener('change', measure);
  measure();
})();
