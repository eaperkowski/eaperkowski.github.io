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
    frame.classList.remove('rm-scrolled');
    set('--p', '1');
    set('--q', '1');
    set('--links', '1');
    copy.style.opacity = '';
    copy.style.transform = '';
    copy.style.visibility = '';
    copy.style.maskImage = '';
    copy.style.webkitMaskImage = '';
    copy.style.width = '';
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
      // Vertically center the About me copy in the open panel: split the free space inside
      // the panel's padding equally above and below the copy.
      var copyH = copy.getBoundingClientRect().height;
      var openInnerH = openH - px(cs.borderTopWidth) - px(cs.borderBottomWidth) - px(cs.paddingTop) - px(cs.paddingBottom);
      var copyTop = px(cs.paddingTop) + Math.max(0, (openInnerH - copyH) / 2);
      set('--copy-top', copyTop.toFixed(1) + 'px');

      // Scroll schedule:
      // [0 .. 100]       : About me dissolves smoothly in sync with panel narrowing so the panel
      //                    never sits wide and empty.
      // [0 .. Ynarrow]   : Panel shuttles from full width (fw) to sidebar width (sw) while My Research
      //                    smoothly narrows from full width (fw, left 0) to right-column width
      //                    (fw - sw - gap, left sw + gap).
      // [Ynarrow .. Yarr]: My Research immediately glides up beside the sidebar into exact
      //                    top-alignment at y = Yarr with C1 continuity into 1:1 native scrolling.
      // [YlinksStart .. YlinksEnd]: Sidebar expands and reveals each link only after its full row
      //                    height is cleared, preventing any bottom-edge clipping.
      var Ynarrow = 118;
      var YcopyEnd = 102;
      var Yarr = 260;
      var YlinksStart = 118;
      var YlinksEnd = 290;

      var rightCssTop = Yarr + stickyTop - frameTop;
      set('--right-top', rightCssTop.toFixed(1) + 'px');

      // Reduced-motion static positions (open at top; scrolled beside sidebar).
      var rmTopOpen = openH + gap;
      var rmTopScrolled = Math.max(0, 160 + stickyTop - frameTop);
      set('--rm-top-open', rmTopOpen.toFixed(1) + 'px');
      set('--rm-top-scrolled', rmTopScrolled.toFixed(1) + 'px');

      var startScreenTop = frameTop + openH + gap;
      var clearScreenTop = stickyTop + openH + gap;

      G = {
        fw: fw,
        sw: sw,
        gap: gap,
        openH: openH,
        copyLeft: copyLeft,
        copyW: copyW,
        stickyTop: stickyTop,
        frameTop: frameTop,
        rightCssTop: rightCssTop,
        rmTopScrolled: rmTopScrolled,
        startScreenTop: startScreenTop,
        clearScreenTop: clearScreenTop,
        Ynarrow: Ynarrow,
        YcopyEnd: YcopyEnd,
        YlinksStart: YlinksStart,
        YlinksEnd: YlinksEnd,
        Yarr: Yarr,
        prof: profInfo
      };

      // Measure .right height at its final narrow column width (--q: 1).
      if (reduce.matches) frame.classList.add('rm-scrolled');
      var rightH = right.getBoundingClientRect().height;
      if (reduce.matches) frame.classList.remove('rm-scrolled');
      var topForHeight = reduce.matches ? Math.max(rmTopOpen, rmTopScrolled) : rightCssTop;
      frame.style.minHeight = Math.ceil(topForHeight + rightH) + 'px';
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
        applyProfile(scrolled ? 1 : 0, G.prof);
        copy.style.opacity = '';
        copy.style.transform = '';
        copy.style.visibility = '';
        copy.style.maskImage = '';
        copy.style.webkitMaskImage = '';
        copy.setAttribute('aria-hidden', scrolled ? 'true' : 'false');
        right.style.transform = '';
      } else if (!desktop.matches && M) {
        applyProfile(scrolled ? 1 : 0, M.prof);
        copy.removeAttribute('aria-hidden');
        right.style.transform = '';
      }
      return;
    }

    if (desktop.matches && G) {
      // 1. Panel narrowing (p) and My Research narrowing (q) over [0 .. Ynarrow].
      var tNarrow = clamp(0, y / G.Ynarrow, 1);
      var sNarrow = smoothstep(tNarrow);
      var p = Math.pow(sNarrow, 1.45);
      var q = sNarrow;
      set('--p', p.toFixed(5));
      set('--q', q.toFixed(5));
      var panelW = G.sw + (1 - p) * (G.fw - G.sw);

      // 2. About me copy: smooth intact fade synchronized with panel narrowing over [0 .. YcopyEnd].
      var tCopy = clamp(0, y / G.YcopyEnd, 1);
      var copyOpacity = 1 - smoothstep(tCopy);
      if (copyOpacity <= 0.004) {
        copy.style.opacity = '0';
        copy.style.visibility = 'hidden';
        copy.style.transform = 'translateX(-18px)';
        copy.style.maskImage = '';
        copy.style.webkitMaskImage = '';
        copy.setAttribute('aria-hidden', 'true');
      } else {
        copy.style.visibility = '';
        copy.style.opacity = copyOpacity.toFixed(4);
        var tx = -18 * smoothstep(tCopy);
        copy.style.transform = tx < -0.05 ? 'translateX(' + tx.toFixed(2) + 'px)' : '';
        // Wide soft feather safeguard only where the narrowing panel edge meets the copy box.
        var availW = panelW - (G.copyLeft + tx) - 24;
        if (availW < G.copyW) {
          var fadeEnd = Math.max(0, availW);
          var fadeStart = Math.max(0, fadeEnd - 120);
          var mask = 'linear-gradient(to right, #000 ' + fadeStart.toFixed(1) + 'px, transparent ' + fadeEnd.toFixed(1) + 'px)';
          copy.style.maskImage = mask;
          copy.style.webkitMaskImage = mask;
        } else {
          copy.style.maskImage = '';
          copy.style.webkitMaskImage = '';
        }
        copy.setAttribute('aria-hidden', copyOpacity < 0.2 ? 'true' : 'false');
      }

      // 3. External links populate smoothly into the sidebar over [YlinksStart .. YlinksEnd].
      var rLinks = clamp(0, (y - G.YlinksStart) / (G.YlinksEnd - G.YlinksStart), 1);
      applyProfile(rLinks, G.prof);

      // 4. My Research (.right) vertical motion:
      //    - [0 .. yPin]      : moves 1:1 with the panel as the panel pins to stickyTop.
      //    - [yPin .. Ynarrow]: stays cleanly below the narrowing panel while both narrow to columns.
      //    - [Ynarrow .. Yarr]: glides briskly up beside the sidebar into top-alignment at Yarr
      //                         with C1 continuity into 1:1 native scrolling.
      //    - [Yarr ..]        : pure 1:1 native scroll (translateY = 0).
      if (y >= G.Yarr) {
        right.style.transform = '';
      } else {
        var desiredScreenTop;
        var yPin = Math.max(0, G.frameTop - G.stickyTop);
        if (y <= yPin) {
          desiredScreenTop = G.startScreenTop - y;
        } else if (y <= G.Ynarrow) {
          desiredScreenTop = G.clearScreenTop;
        } else {
          var span = G.Yarr - G.Ynarrow;
          var s = (y - G.Ynarrow) / span;
          var h00 = 2 * s * s * s - 3 * s * s + 1;
          var h10 = s * s * s - 2 * s * s + s;
          var h01 = -2 * s * s * s + 3 * s * s;
          var h11 = s * s * s - s * s;
          var m0 = -span * 1.25;
          var m1 = -span;
          desiredScreenTop = h00 * G.clearScreenTop + h10 * m0 + h01 * G.stickyTop + h11 * m1;
        }
        var natScreenTop = G.frameTop + G.rightCssTop - y;
        var ty = desiredScreenTop - natScreenTop;
        right.style.transform = 'translateY(' + ty.toFixed(2) + 'px)';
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
