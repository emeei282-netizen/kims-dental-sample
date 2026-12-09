(function () {
  'use strict';

  /* ---------- 히어로 슬라이드 (메인 전용) ---------- */
  var slides = Array.prototype.slice.call(document.querySelectorAll('.hero .slide'));
  var cur = document.getElementById('cur');
  var idx = 0;
  var timer = null;

  function go(n) {
    if (!slides.length) return;
    idx = (n + slides.length) % slides.length;
    slides.forEach(function (s, i) { s.classList.toggle('on', i === idx); });
    if (cur) cur.textContent = ('0' + (idx + 1)).slice(-2);
  }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function play() { stop(); timer = setInterval(function () { go(idx + 1); }, 7000); }

  var prev = document.getElementById('prev');
  var next = document.getElementById('next');
  if (prev && next && slides.length) {
    prev.addEventListener('click', function () { go(idx - 1); play(); });
    next.addEventListener('click', function () { go(idx + 1); play(); });
    play();
  }

  /* ---------- GNB 고정 (서브페이지는 sticky 사용) ---------- */
  var gnb = document.getElementById('gnb');
  if (gnb && !gnb.classList.contains('sub')) {
    var onScroll = function () {
      gnb.classList.toggle('fixed', window.scrollY >= 56);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- 같은 페이지 앵커 이동 보정 ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href').slice(1);
      if (!id) return;
      var el = document.getElementById(id);
      if (!el) return;
      e.preventDefault();
      var gap = (gnb && gnb.classList.contains('sub')) ? gnb.offsetHeight + 8 : 88;
      var y = el.getBoundingClientRect().top + window.scrollY - gap;
      window.scrollTo({ top: y, behavior: 'smooth' });
    });
  });

  /* ---------- 공지 팝업 ---------- */
  (function () {
    var popup = document.getElementById('popup');
    if (!popup) return;

    var KEY = 'kims_popup_hidden_day';

    function today() {
      var d = new Date();
      return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    }
    function read() {
      try { return window.localStorage.getItem(KEY); } catch (e) { return window.__kimsPopupDay || null; }
    }
    function write(v) {
      window.__kimsPopupDay = v;
      try { window.localStorage.setItem(KEY, v); } catch (e) { /* 저장 불가 시에도 닫기 동작 */ }
    }
    function open() {
      popup.hidden = false;
      requestAnimationFrame(function () { popup.classList.add('show'); });
    }
    function close() {
      popup.classList.remove('show');
      popup.setAttribute('aria-hidden', 'true');
      window.setTimeout(function () { popup.hidden = true; }, 300);
    }

    popup.hidden = true;
    if (read() !== today()) {
      window.setTimeout(open, 400);
    }

    var x = document.getElementById('popupX');
    var closeBtn = document.getElementById('popupClose');
    var todayBtn = document.getElementById('popupToday');

    if (x) x.addEventListener('click', close);
    if (closeBtn) closeBtn.addEventListener('click', close);
    if (todayBtn) {
      todayBtn.addEventListener('click', function () {
        write(today());
        close();
      });
    }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !popup.hidden) close();
    });
  })();

  /* ---------- 모바일 메뉴 ---------- */
  (function () {
    var btn = document.getElementById('mbtn');
    var panel = document.getElementById('mnav');
    var dim = document.getElementById('mnavDim');
    var closeBtn = document.getElementById('mnavX');
    if (!btn || !panel) return;

    var mq = window.matchMedia('(max-width: 960px)');

    function isOpen() { return document.body.classList.contains('mnav-open'); }

    function setOpen(on) {
      document.body.classList.toggle('mnav-open', on);
      btn.setAttribute('aria-expanded', on ? 'true' : 'false');
      btn.setAttribute('aria-label', on ? '메뉴 닫기' : '메뉴 열기');
      panel.setAttribute('aria-hidden', on ? 'false' : 'true');
      if (on) {
        var first = panel.querySelector('a, button');
        if (first) first.focus();
      } else if (panel.contains(document.activeElement)) {
        btn.focus({ preventScroll: true });
      }
    }

    btn.addEventListener('click', function () { setOpen(!isOpen()); });
    if (closeBtn) closeBtn.addEventListener('click', function () { setOpen(false); });
    if (dim) dim.addEventListener('click', function () { setOpen(false); });
    panel.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen()) setOpen(false);
    });
    function onMq() { if (!mq.matches && isOpen()) setOpen(false); }
    if (mq.addEventListener) mq.addEventListener('change', onMq);
    else if (mq.addListener) mq.addListener(onMq);
  })();
})();

/* ---------- 유튜브 숏폼 : data-video-src 가 있으면 영상으로 교체 ---------- */
(function () {
  var frame = document.querySelector('.shorts-frame');
  if (!frame) return;
  var src = (frame.getAttribute('data-video-src') || '').trim();
  if (!src) return;

  var m = src.match(/(?:youtu\.be\/|youtube\.com\/(?:shorts\/|watch\?v=|embed\/))([\w-]{11})/);
  var url = m ? 'https://www.youtube.com/embed/' + m[1] + '?rel=0&playsinline=1' : src;

  var f = document.createElement('iframe');
  f.src = url;
  f.title = '킴스치과 유튜브 숏폼';
  f.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture');
  f.setAttribute('allowfullscreen', '');
  frame.innerHTML = '';
  frame.appendChild(f);
  frame.classList.add('has-video');
})();

/* ---------- 사진 크게 보기 (라이트박스) ---------- */
(function () {
  var items = Array.prototype.slice.call(document.querySelectorAll('[data-lb]'));
  var lb = document.getElementById('lb');
  if (!items.length || !lb) return;

  var img = document.getElementById('lbImg');
  var cap = document.getElementById('lbCap');
  var count = document.getElementById('lbCount');
  var btnX = document.getElementById('lbX');
  var btnPrev = document.getElementById('lbPrev');
  var btnNext = document.getElementById('lbNext');
  var idx = 0;
  var lastFocus = null;

  function pad(n) { return ('0' + n).slice(-2); }

  function show(n) {
    idx = (n + items.length) % items.length;
    var el = items[idx];
    var pic = el.querySelector('img');
    var src = el.getAttribute('data-lb') || (pic ? pic.getAttribute('src') : '');
    var title = el.getAttribute('data-cap') || '';
    if (!title) {
      var fc = el.querySelector('figcaption, h3');
      title = fc ? fc.textContent.trim() : '';
    }
    img.src = src;
    img.alt = title;
    cap.textContent = title;
    count.textContent = pad(idx + 1) + ' / ' + pad(items.length);
  }

  function open(n) {
    lastFocus = document.activeElement;
    show(n);
    lb.hidden = false;
    requestAnimationFrame(function () { lb.classList.add('on'); });
    document.body.classList.add('lb-open');
    btnX.focus({ preventScroll: true });
  }

  function close() {
    lb.classList.remove('on');
    document.body.classList.remove('lb-open');
    window.setTimeout(function () { lb.hidden = true; }, 220);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  items.forEach(function (el, i) {
    el.addEventListener('click', function () { open(i); });
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); }
    });
  });

  btnX.addEventListener('click', close);
  btnPrev.addEventListener('click', function (e) { e.stopPropagation(); show(idx - 1); });
  btnNext.addEventListener('click', function (e) { e.stopPropagation(); show(idx + 1); });

  lb.addEventListener('click', function (e) {
    if (e.target === lb || e.target.classList.contains('lb-fig')) close();
  });
  img.addEventListener('click', function (e) { e.stopPropagation(); });

  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); show(idx - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); show(idx + 1); }
  });
})();

/* ---------- 카카오맵 리뷰 슬라이드 : 끊김 없는 연속 마키 ---------- */
(function () {
  var viewport = document.querySelector('.rv-viewport');
  var track = document.getElementById('rvTrack');
  if (!viewport || !track) return;

  var originals = Array.prototype.slice.call(track.children);
  var N = originals.length;
  if (!N) return;

  var cur = document.getElementById('rvCur');
  var bars = document.getElementById('rvBars');
  var prev = document.getElementById('rvPrev');
  var next = document.getElementById('rvNext');
  var barEls = [];

  /* 같은 카드를 한 벌 더 붙여 끝과 시작이 이어지도록 합니다. */
  originals.forEach(function (c) {
    var cl = c.cloneNode(true);
    cl.setAttribute('aria-hidden', 'true');
    cl.className += ' is-clone';
    track.appendChild(cl);
  });

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SPEED = reduce ? 0 : (window.innerWidth <= 768 ? 0.8 : 1.3); /* px / frame(60fps 기준) */
  var pos = 0;
  var target = null;
  var paused = false;
  var last = 0;
  var lastIdx = -1;

  function pad(n) { return ('0' + n).slice(-2); }

  function metrics() {
    var c = track.children[0];
    var w = c.getBoundingClientRect().width;
    var mr = parseFloat(window.getComputedStyle(c).marginRight) || 0;
    return { step: w + mr, half: (w + mr) * N };
  }

  function loop(v, h) {
    if (!h) return v;
    while (v <= -h) v += h;
    while (v > 0) v -= h;
    return v;
  }

  function paint() {
    var m = metrics();
    track.style.transform = 'translate3d(' + pos.toFixed(2) + 'px,0,0)';
    var k = Math.round(-pos / m.step) % N;
    if (k < 0) k += N;
    if (k !== lastIdx) {
      lastIdx = k;
      if (cur) cur.textContent = pad(k + 1);
      barEls.forEach(function (b, j) {
        var on = j === k;
        b.classList.toggle('on', on);
        b.setAttribute('aria-current', on ? 'true' : 'false');
      });
    }
  }

  if (bars) {
    originals.forEach(function (c, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', (i + 1) + '번째 리뷰');
      b.setAttribute('aria-current', 'false');
      b.addEventListener('click', function () { nudgeTo(-i * metrics().step); });
      bars.appendChild(b);
      barEls.push(b);
    });
  }

  function nudgeTo(v) {
    var m = metrics();
    target = loop(v, m.half);
  }
  function nudgeBy(dir) {
    var m = metrics();
    target = loop((target === null ? pos : target) + dir * m.step, m.half);
  }

  if (prev) prev.addEventListener('click', function () { nudgeBy(1); });
  if (next) next.addEventListener('click', function () { nudgeBy(-1); });

  ['mouseenter', 'focusin'].forEach(function (ev) { viewport.addEventListener(ev, function () { paused = true; }); });
  ['mouseleave', 'focusout'].forEach(function (ev) { viewport.addEventListener(ev, function () { paused = false; last = 0; }); });
  viewport.addEventListener('touchstart', function () { paused = true; }, { passive: true });
  viewport.addEventListener('touchend', function () {
    window.setTimeout(function () { paused = false; last = 0; }, 1600);
  }, { passive: true });
  document.addEventListener('visibilitychange', function () { paused = document.hidden; last = 0; });

  function tick(t) {
    if (!last) last = t;
    var dt = Math.min(80, t - last);
    last = t;
    if (!paused) {
      var m = metrics();
      if (target !== null) {
        var d = target - pos;
        if (Math.abs(d) < 0.5) { pos = target; target = null; }
        else { pos += d * Math.min(1, dt / 90); }
      } else if (SPEED) {
        pos -= SPEED * dt / 16.6667;
      }
      pos = loop(pos, m.half);
      paint();
    }
    window.requestAnimationFrame(tick);
  }

  var rt = null;
  window.addEventListener('resize', function () {
    window.clearTimeout(rt);
    rt = window.setTimeout(function () { pos = loop(pos, metrics().half); paint(); }, 120);
  });

  paint();
  window.requestAnimationFrame(tick);
})();

/* ---------- 카카오맵 약도 : 패널 크기에 맞춰 확대/축소 ---------- */
(function () {
  var boxes = Array.prototype.slice.call(document.querySelectorAll('.map-embed'));
  if (!boxes.length) return;

  function fit(box) {
    var node = box.querySelector('.rm-fit');
    if (!node) return;
    var w = box.clientWidth;
    var h = box.clientHeight;
    if (!w || !h) return;
    var baseW = 640;
    var baseH = 360;
    /* cover 방식 : 가로를 기준으로 꽉 채워 좌우 여백이 생기지 않게 하고, 남는 세로는 가운데 크롭 */
    var s = Math.max(w / baseW, h / baseH);
    var x = (w - baseW * s) / 2;
    var y = (h - baseH * s) / 2;
    node.style.transform = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px) scale(' + s.toFixed(5) + ')';
  }

  function fitAll() { boxes.forEach(fit); }

  boxes.forEach(function (box) {
    if (window.ResizeObserver) new ResizeObserver(function () { fit(box); }).observe(box);
  });

  fitAll();
  window.addEventListener('resize', fitAll);
  window.addEventListener('load', fitAll);
  window.setTimeout(fitAll, 800);
  window.setTimeout(fitAll, 2200);
})();
