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
