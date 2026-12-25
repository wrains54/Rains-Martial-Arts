/* Shared by every page: menu, booking form, class times, hero video. */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function each(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }

  /* Weekly times and ages. If a class time changes, change it here AND on the
     schedule page and that class's own page. day: 1 = Monday. */
  var CLASSES = {
    'Young Warriors':     { min: 4, max: 7,  days: [1, 3],       at: '17:45', text: '5:45 to 6:15 PM' },
    'Kids Karate':        { min: 7, max: 12, days: [1, 3],       at: '16:30', text: '4:30 to 5:30 PM' },
    'Kids Kickboxing':    { min: 7, max: 14, days: [2, 4],       at: '18:30', text: '6:30 to 7:30 PM' },
    'Karate (All Ages)':  { min: 8,          days: [2, 4],       at: '17:30', text: '5:30 to 6:30 PM' },
    "Women's Kickboxing": {                  days: [1, 3],       at: '18:30', text: '6:30 to 7:30 PM' },
    'Adult Kickboxing':   { min: 15,         days: [1, 2, 3, 4], at: '19:30', text: '7:30 to 8:30 PM' },
    'Fight Night':        {                  days: [5],          at: '19:00', text: '7:00 to 9:00 PM' },
    'Private Lessons':    {}
  };

  each('[data-year]', function (el) { el.textContent = new Date().getFullYear(); });

  /* ---- Pop-ups: focus goes in, stays in, and comes back out ---- */
  var openLayer = null, lastFocus = null;
  function setInert(layer, on) {
    Array.prototype.forEach.call(document.body.children, function (el) {
      if (el !== layer && !/^(SCRIPT|STYLE)$/.test(el.tagName) && !el.hasAttribute('data-layer') && el.id !== 'navBackdrop') el.inert = on;
    });
  }
  function show(layer, trigger, focusEl) {
    if (openLayer) hide(true);
    openLayer = layer; lastFocus = trigger || document.activeElement;
    layer.inert = false; layer.classList.add('open'); setInert(layer, true);
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(function () { (focusEl || layer.querySelector('button, a, input')).focus({ preventScroll: true }); });
  }
  function hide(keepFocus) {
    if (!openLayer) return;
    var layer = openLayer; openLayer = null;
    layer.classList.remove('open'); layer.inert = true; setInert(layer, false);
    document.body.style.overflow = '';
    if (layer.id === 'navDrawer') { $('navBackdrop').classList.remove('open'); $('navToggle').setAttribute('aria-expanded', 'false'); }
    if (!keepFocus && lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  each('[data-layer]', function (el) { el.inert = true; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });

  /* ---- Menu ---- */
  var toggle = $('navToggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      show($('navDrawer'), toggle);
      $('navBackdrop').classList.add('open'); toggle.setAttribute('aria-expanded', 'true');
    });
    $('navClose').addEventListener('click', function () { hide(); });
    $('navBackdrop').addEventListener('click', function () { hide(); });
    each('#navDrawer li a', function (a) { a.addEventListener('click', function () { hide(true); }); });
  }

  /* ---- Home buttons: if they came from the home page, go back to the same spot on it ---- */
  each('[data-back]', function (a) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || location.hash || history.length < 2 || !document.referrer) return;
      var from = new URL(document.referrer);
      if (from.origin === location.origin && /\/(index\.html|home\.html)?$/.test(from.pathname)) { e.preventDefault(); history.back(); }
    });
  });

  /* ---- Hero video ---- */
  var video = $('heroVideo'), pause = $('heroPause');
  if (video && pause) {
    var paint = function () {
      pause.setAttribute('aria-label', video.paused ? 'Play video' : 'Pause video');
      pause.innerHTML = video.paused
        ? '<svg viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><path d="M4 2l12 7-12 7z"/></svg>'
        : '<svg viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><path d="M3 2h4v14H3zM11 2h4v14h-4z"/></svg>';
    };
    video.addEventListener('play', paint); video.addEventListener('pause', paint);
    var stopped = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var start = function () { if (stopped || !video.paused) return; var p = video.play(); if (p && p.catch) p.catch(function () {}); };
    pause.addEventListener('click', function (e) { e.stopPropagation(); stopped = !video.paused; if (stopped) video.pause(); else start(); });
    pause.hidden = false;
    video.muted = true; start(); paint();
    /* Phones in low power mode block autoplay until the first tap, so try again then */
    document.addEventListener('click', start);
  }

  /* ---- Booking bar on phones: shows once the hero is gone ---- */
  var bar = $('stickyBar'), hero = document.querySelector('[data-hero]');
  if (bar && hero && !bar.hasAttribute('data-always') && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (e) {
      var hidden = e[0].isIntersecting;
      bar.classList.toggle('hidden', hidden); bar.inert = hidden;
    }, { rootMargin: '-60px 0px 0px 0px' }).observe(hero);
  }

  /* ---- Booking form ---- */
  var sheet = $('trialSheet'), form = $('trialForm');
  if (!sheet) return;
  var who = $('ffor'), cls = $('fclass'), time = $('ftime'), send = $('fsend');
  var FREE = 'Your first 3 classes are free. No gear needed, all levels welcome.';

  function copy() {
    var promo = $('fpromo').value, c = cls.value, t, d, b;
    if (c === 'Private Lessons') { t = 'Book a private lesson'; d = "Tell us what you want to work on. We'll reach out to set a time and go over rates."; b = 'Request a lesson'; }
    else if (c === 'Fight Night') { t = 'Come to Fight Night'; d = 'Friday kickboxing sparring, 7:00 to 9:00 PM. Drop in, no clearance needed. $10, or included with membership. If you have never trained, start with a regular class first.'; b = "Tell us you're coming"; }
    else if (promo) { t = 'Claim your January special'; d = 'Try 3 classes free first. Join by January 31 and your first month is $50.'; b = 'Request my free trial'; }
    else { t = 'Book your free trial'; d = FREE; b = 'Request my free trial'; }
    $('sheetTitle').textContent = t; $('sheetDesc').textContent = d; send.textContent = b;
  }

  function upcoming(name, n) {
    var c = CLASSES[name], out = [], now = new Date(), d = new Date(), at = c.at.split(':');
    d.setHours(+at[0], +at[1], 0, 0);
    for (var i = 0; i < 90 && out.length < n; i++, d.setDate(d.getDate() + 1)) {
      if (d > now && c.days.indexOf(d.getDay()) > -1 && !(window.RMAClosures && RMAClosures.isClosed(d)))
        out.push(d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) + ', ' + c.text);
    }
    return out;
  }
  function option(value, text) { var o = document.createElement('option'); o.value = value; o.textContent = text; return o; }
  function fillTimes() {
    var keep = time.value, name = cls.value;
    time.textContent = '';
    if (!name) { time.disabled = true; time.appendChild(option('', 'Pick a class first')); return; }
    time.disabled = false;
    if (name === 'Private Lessons') { time.appendChild(option("Private lesson, we'll contact you", "We'll contact you to set a time")); return; }
    time.appendChild(option('', 'Choose a day'));
    upcoming(name, 6).forEach(function (t) { time.appendChild(option(t, t)); });
    time.value = keep; if (time.selectedIndex < 0) time.selectedIndex = 0;
  }

  /* A friendly nudge when the age and the class don't line up. It never blocks. */
  function ageHint() {
    var hint = $('ageHint'), c = CLASSES[cls.value], child = who.value === 'My Child' || who.value === 'Me and my child';
    var age = parseInt((child ? $('fchildage') : $('fage')).value, 10), msg = '';
    if (c && age && ((c.min && age < c.min) || (c.max && age > c.max))) {
      msg = cls.value + ' is for ages ' + (c.max ? c.min + ' to ' + c.max : c.min + ' and up') + '. You can still send this and we will help you find the right class.';
    }
    hint.textContent = msg; hint.hidden = !msg;
  }
  function people() {
    var child = who.value === 'My Child' || who.value === 'Me and my child', both = who.value === 'Me and my child';
    $('childFields').hidden = !child; $('ownClassRow').hidden = !both;
    ['fchildname', 'fchildage'].forEach(function (id) { $(id).required = child; $(id).disabled = !child; });
    $('fownclass').disabled = !both;
    $('fclassLabel').textContent = child ? "Your child's class" : 'Class';
  }
  function sync() { people(); fillTimes(); ageHint(); copy(); }

  who.addEventListener('change', function () { people(); ageHint(); });
  cls.addEventListener('change', function () { fillTimes(); ageHint(); copy(); });
  $('fage').addEventListener('change', ageHint); $('fchildage').addEventListener('change', ageHint);
  if (window.RMAClosures) RMAClosures.onUpdate(fillTimes);
  window.addEventListener('pageshow', sync);
  sync();

  function openForm(trigger) {
    var d = trigger ? trigger.dataset : {};
    if (d.class) cls.value = d.class;
    $('fpromo').value = d.promo || '';
    sync(); $('sendFail').hidden = true;
    show(sheet, trigger, who);
    sheet.querySelector('.sheet-panel').scrollTop = 0;
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-open-trial]');
    if (b) { e.preventDefault(); openForm(b); }
  });
  $('sheetClose').addEventListener('click', function () { hide(); });
  $('sheetBackdrop').addEventListener('click', function () { hide(); });
  if (location.hash === '#trial') { history.replaceState(null, '', location.pathname + location.search); openForm(null); }

  /* ---- January pop-up: once per visit, home page only ---- */
  var pop = $('promoPop');
  if (pop) {
    $('promoClose').addEventListener('click', function () { hide(); });
    $('promoNo').addEventListener('click', function () { hide(); });
    $('promoBackdrop').addEventListener('click', function () { hide(); });
    var seen = false;
    try { seen = sessionStorage.getItem('promoSeen') === '1'; sessionStorage.setItem('promoSeen', '1'); } catch (e) {}
    if (!seen && !openLayer && !location.hash) setTimeout(function () { if (!openLayer) show(pop, null, $('promoClose')); }, 700);
  }

  /* Checks, in plain words, next to the field */
  function problem(el) {
    var v = el.value.trim();
    if (el.required && !v) return el.tagName === 'SELECT' ? 'Please choose one.' : 'Please fill this in.';
    if (el.type === 'tel' && v.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '').length !== 10) return 'Please enter a 10 digit phone number.';
    if (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Please check the email, like you@example.com.';
    if (el.id === 'fchildage' && v && (+v < 4 || +v > 17)) return 'Classes start at age 4. For 18 and up, choose "Me".';
    if (el.type === 'number' && !el.checkValidity()) return 'Please enter an age in whole years.';
    return '';
  }
  function mark(el) {
    var msg = el.disabled ? '' : problem(el), id = el.id + 'Err', box = $(id);
    if (msg && !box) { box = document.createElement('p'); box.id = id; box.className = 'f-err'; el.parentNode.appendChild(box); }
    if (box) { box.textContent = msg; box.hidden = !msg; }
    if (msg) { el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', id); }
    else { el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); }
    return !msg;
  }
  form.noValidate = true;
  form.addEventListener('change', function (e) { if (e.target.hasAttribute('aria-invalid')) mark(e.target); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = Array.prototype.filter.call(form.querySelectorAll('.f-row input, .f-row select, .f-row textarea'), function (el) { return !mark(el); });
    if (bad.length) { bad[0].focus(); return; }
    var label = send.textContent;
    send.disabled = true; send.textContent = 'Sending'; $('sendFail').hidden = true;
    fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form)).toString() })
      .then(function (r) {
        if (!r.ok) throw new Error(r.status);
        location.href = 'thank-you.html?' + new URLSearchParams({ c: cls.value, t: time.value }).toString();
      })
      .catch(function () { $('sendFail').hidden = false; $('sendFail').focus(); })
      .then(function () { send.disabled = false; send.textContent = label; });
  });
})();
