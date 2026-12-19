/* Anita Barnabas | portfolio interactions */
(function () {
  'use strict';

  var doc = document.documentElement;
  var body = document.body;
  doc.classList.add('js');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Page load (hero text reveal) ---------- */
  requestAnimationFrame(function () {
    requestAnimationFrame(function () { body.classList.add('is-loaded'); });
  });

  /* ---------- Header: scrolled state + hide on scroll down ---------- */
  var header = document.querySelector('.site-header');
  var lastY = window.scrollY;
  var ticking = false;
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 20);
    if (!body.classList.contains('nav-open')) {
      header.classList.toggle('is-hidden', y > 600 && y > lastY + 4);
      if (y < lastY - 4) header.classList.remove('is-hidden');
    }
    lastY = y;
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  /* ---------- Mobile navigation ---------- */
  var toggle = document.querySelector('.nav__toggle');
  var navLinks = document.getElementById('nav-links');
  function setNav(open) {
    body.classList.toggle('nav-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) header.classList.remove('is-hidden');
  }
  toggle.addEventListener('click', function () { setNav(!body.classList.contains('nav-open')); });
  navLinks.addEventListener('click', function (e) { if (e.target.closest('a')) setNav(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && body.classList.contains('nav-open')) { setNav(false); toggle.focus(); }
  });
  window.addEventListener('resize', function () { if (window.innerWidth > 900) setNav(false); });

  /* ---------- Active nav link ---------- */
  var navMap = {};
  navLinks.querySelectorAll('a[href^="#"]').forEach(function (a) { navMap[a.getAttribute('href').slice(1)] = a; });
  var sectionIds = { work: 'work', cases: 'cases', method: 'method', experience: 'experience', tools: 'tools', contact: 'contact' };
  if ('IntersectionObserver' in window) {
    var activeObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          Object.keys(navMap).forEach(function (k) { navMap[k].classList.remove('is-active'); });
          var link = navMap[sectionIds[entry.target.id]];
          if (link) link.classList.add('is-active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(sectionIds).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) activeObs.observe(el);
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll('.reveal, .reveal-group, .pipeline');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObs.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach(function (el) { revealObs.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Counters ---------- */
  var counters = document.querySelectorAll('.count');
  function format(n, sep) { return sep ? n.toLocaleString('en-US') : String(n); }
  function runCounter(el) {
    var to = parseInt(el.getAttribute('data-to'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    var sep = el.hasAttribute('data-sep');
    if (reduceMotion) { el.textContent = format(to, sep) + suffix; return; }
    var start = null, dur = 1600;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = format(Math.round(to * eased), sep) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var countObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { runCounter(entry.target); countObs.unobserve(entry.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { countObs.observe(c); });
  }

  /* ---------- Horizontal project slider ---------- */
  var slider = document.querySelector('.slider');
  if (slider) {
    var prevBtn = document.querySelector('.slider-btn[data-dir="-1"]');
    var nextBtn = document.querySelector('.slider-btn[data-dir="1"]');
    var bar = document.querySelector('.slider-progress span');

    function slideStep() {
      var s = slider.querySelector('.slide');
      var gap = parseFloat(getComputedStyle(slider).columnGap) || 24;
      return s ? s.getBoundingClientRect().width + gap : slider.clientWidth * 0.8;
    }
    function updateSlider() {
      var max = slider.scrollWidth - slider.clientWidth;
      var p = max > 0 ? slider.scrollLeft / max : 0;
      var slides = slider.querySelectorAll('.slide').length;
      var base = 100 / slides;
      bar.style.width = (base + (100 - base) * p) + '%';
      prevBtn.disabled = slider.scrollLeft <= 4;
      nextBtn.disabled = slider.scrollLeft >= max - 4;
    }
    [prevBtn, nextBtn].forEach(function (btn) {
      btn.addEventListener('click', function () {
        slider.scrollBy({ left: slideStep() * Number(btn.getAttribute('data-dir')), behavior: reduceMotion ? 'auto' : 'smooth' });
      });
    });
    slider.addEventListener('scroll', function () { requestAnimationFrame(updateSlider); }, { passive: true });
    window.addEventListener('resize', updateSlider);
    slider.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); nextBtn.click(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); prevBtn.click(); }
    });

    // Mouse drag (touch uses native scrolling)
    var isDown = false, startX = 0, startLeft = 0, moved = false;
    slider.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      isDown = true; moved = false; startX = e.clientX; startLeft = slider.scrollLeft;
    });
    window.addEventListener('pointermove', function (e) {
      if (!isDown) return;
      var dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 6) { moved = true; slider.classList.add('is-dragging'); }
      if (moved) slider.scrollLeft = startLeft - dx;
    });
    window.addEventListener('pointerup', function () {
      if (!isDown) return;
      isDown = false;
      if (moved) {
        slider.classList.remove('is-dragging');
        // snap to nearest slide
        var stepW = slideStep();
        slider.scrollTo({ left: Math.round(slider.scrollLeft / stepW) * stepW, behavior: 'smooth' });
      }
    });
    slider.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    slider.addEventListener('dragstart', function (e) { e.preventDefault(); });
    updateSlider();
  }

  /* ---------- Generic accessible tabs (library) ---------- */
  function setupTabs(list, onSelect) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      if (focus) tab.focus();
      onSelect(tab, tabs.indexOf(tab));
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(tab, false); });
      tab.addEventListener('keydown', function (e) {
        var idx = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') idx = (i + 1) % tabs.length;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') idx = (i - 1 + tabs.length) % tabs.length;
        if (e.key === 'Home') idx = 0;
        if (e.key === 'End') idx = tabs.length - 1;
        if (idx !== null) { e.preventDefault(); select(tabs[idx], true); }
      });
    });
    return { select: select, tabs: tabs };
  }

  var libTabs = document.querySelector('.library__tabs');
  if (libTabs) {
    setupTabs(libTabs, function (tab) {
      document.querySelectorAll('.library .doc').forEach(function (panel) {
        panel.hidden = panel.id !== tab.getAttribute('aria-controls');
      });
      if (window.innerWidth <= 1100) tab.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest', inline: 'center' });
    });
  }

  /* ---------- Complaint method stepper ---------- */
  var steps = [
    {
      title: 'Listen &amp; acknowledge',
      text: 'I let the customer explain without interrupting, and acknowledge what happened and how it affected them before I mention causes or policy.',
      say: '"I can see why a second charge would be worrying, especially right before your payment date."',
      done: 'The customer has finished explaining and the impact is acknowledged.'
    },
    {
      title: 'Clarify',
      text: 'I confirm what went wrong and what outcome the customer wants. I review earlier contacts first, so they never have to repeat themselves.',
      say: '"I\'m going to review the previous notes first, so you don\'t have to explain everything again."',
      done: 'The issue and the outcome the customer wants are restated and agreed.'
    },
    {
      title: 'Verify the facts',
      text: 'I confirm identity and authority, then check records in the system. I keep what the customer reports separate from what the system confirms.',
      say: '"Could you share your reference number? Please don\'t share your full card number or security code."',
      done: 'Evidence is collected and recorded. Facts are confirmed, not assumed.'
    },
    {
      title: 'Resolve or escalate',
      text: 'If it\'s within my authority, I fix it. If it isn\'t, I escalate with a complete package (scope, impact, evidence, steps already taken and the ask), so the next team can start without calling anyone back.',
      say: '"This needs our billing team to review. I\'m sending it with everything you\'ve told me, so you won\'t need to explain it again."',
      done: 'The fix is applied, or the receiving team has accepted the escalation.'
    },
    {
      title: 'Explain next steps',
      text: 'I tell the customer what happens next, who owns it and when they\'ll hear from me, using only commitments that have been confirmed.',
      say: '"Your reference is [Ticket ID]. I\'ll update you by [confirmed time], even if we\'re still waiting for an answer."',
      done: 'The customer has a reference, a named owner and an update time.'
    },
    {
      title: 'Document &amp; close',
      text: 'I record the case so anyone could pick it up, confirm the outcome with the customer, and only then close it.',
      say: '"Before I close this, can you confirm everything now looks right on your side?"',
      done: 'The outcome is confirmed with the customer and the record is complete.'
    }
  ];
  var stepNav = document.querySelector('.stepper__nav');
  if (stepNav) {
    var panel = document.querySelector('.stepper__panel');
    var el = {
      num: document.getElementById('step-num'),
      title: document.getElementById('step-title'),
      text: document.getElementById('step-text'),
      say: document.getElementById('step-say'),
      done: document.getElementById('step-done')
    };
    var current = 0, timer = null, userTook = false, inView = false;
    var stepper = setupTabs(stepNav, function (tab, i) {
      current = i;
      panel.classList.add('is-changing');
      setTimeout(function () {
        var s = steps[i];
        el.num.textContent = ('0' + (i + 1)).slice(-2);
        el.title.innerHTML = s.title;
        el.text.textContent = s.text;
        el.say.textContent = s.say;
        el.done.textContent = s.done;
        panel.classList.remove('is-changing');
      }, reduceMotion ? 0 : 260);
      if (window.innerWidth <= 900) {
        stepNav.scrollTo({ left: tab.offsetLeft - 20, behavior: reduceMotion ? 'auto' : 'smooth' });
      }
    });
    function schedule() {
      clearTimeout(timer);
      stepper.tabs.forEach(function (t) { t.classList.remove('is-timed'); });
      if (userTook || !inView || reduceMotion) return;
      var active = stepper.tabs[current];
      void active.offsetWidth;
      active.classList.add('is-timed');
      timer = setTimeout(function () {
        stepper.select(stepper.tabs[(current + 1) % stepper.tabs.length], false);
        schedule();
      }, 7000);
    }
    stepNav.addEventListener('click', function () { userTook = true; schedule(); });
    stepNav.addEventListener('keydown', function () { userTook = true; schedule(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
        schedule();
      }, { threshold: 0.4 }).observe(document.querySelector('.stepper'));
    }
  }

  /* ---------- Before / after rewrite toggle ---------- */
  var rewrite = document.querySelector('.rewrite');
  if (rewrite) {
    var list = rewrite.querySelector('.rewrite__list');
    var btns = rewrite.querySelectorAll('.rewrite__switch button');
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-version');
        list.setAttribute('data-state', v);
        btns.forEach(function (x) {
          var on = x === b;
          x.classList.toggle('is-active', on);
          x.setAttribute('aria-pressed', String(on));
        });
      });
    });
  }

  /* ---------- Lightbox ---------- */
  var lb = document.getElementById('lightbox');
  var lbImg = lb.querySelector('img');
  var lbCap = lb.querySelector('figcaption');
  var lbPrev = lb.querySelector('.lightbox__prev');
  var lbNext = lb.querySelector('.lightbox__next');
  var lbClose = lb.querySelector('.lightbox__close');
  var group = [], idx = 0, lastFocus = null;

  // group holds plain items: { src, alt, caption }
  function show(i) {
    idx = (i + group.length) % group.length;
    var item = group[idx];
    lbImg.src = item.src;
    lbImg.alt = item.alt;
    lbCap.textContent = item.caption;
    lbPrev.hidden = lbNext.hidden = group.length < 2;
    // Preload the next page so reading feels instant
    if (group.length > 1) { var pre = new Image(); pre.src = group[(idx + 1) % group.length].src; }
  }
  function openLb(trigger) {
    var start = 0;
    if (trigger.hasAttribute('data-reader')) {
      // Full-guide reader: every page of the document, shown as images
      var slug = trigger.getAttribute('data-reader');
      var pages = parseInt(trigger.getAttribute('data-pages'), 10);
      var title = trigger.getAttribute('data-title');
      group = [];
      for (var p = 1; p <= pages; p++) {
        var num = (p < 10 ? '0' : '') + p;
        group.push({
          src: 'assets/docs/pages/' + slug + '/' + num + '.jpg',
          alt: title + ', page ' + p + ' of ' + pages,
          caption: title + ' · Page ' + p + ' of ' + pages
        });
      }
      start = (parseInt(trigger.getAttribute('data-start'), 10) || 1) - 1;
      lb.classList.add('is-reader');
    } else {
      var name = trigger.getAttribute('data-lightbox');
      var triggers = Array.prototype.slice.call(document.querySelectorAll('[data-lightbox="' + name + '"]'));
      group = triggers.map(function (t, i) {
        var img = t.querySelector('img');
        return { src: img.getAttribute('src'), alt: img.alt, caption: img.alt + (triggers.length > 1 ? '  (' + (i + 1) + ' of ' + triggers.length + ')' : '') };
      });
      start = triggers.indexOf(trigger);
      lb.classList.remove('is-reader');
    }
    lastFocus = trigger;
    show(start);
    lb.hidden = false;
    body.style.overflow = 'hidden';
    requestAnimationFrame(function () { lb.classList.add('is-open'); });
    lbClose.focus();
  }
  function closeLb() {
    lb.classList.remove('is-open');
    body.style.overflow = '';
    setTimeout(function () { lb.hidden = true; lbImg.src = ''; }, reduceMotion ? 0 : 300);
    if (lastFocus) lastFocus.focus();
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-lightbox], [data-reader]');
    if (t) { e.preventDefault(); openLb(t); }
  });
  lbClose.addEventListener('click', closeLb);
  lbImg.addEventListener('contextmenu', function (e) { if (lb.classList.contains('is-reader')) e.preventDefault(); });
  lbPrev.addEventListener('click', function () { show(idx - 1); });
  lbNext.addEventListener('click', function () { show(idx + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lightbox__figure')) closeLb(); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowRight' && group.length > 1) show(idx + 1);
    if (e.key === 'ArrowLeft' && group.length > 1) show(idx - 1);
    if (e.key === 'Tab') {
      var f = Array.prototype.slice.call(lb.querySelectorAll('button')).filter(function (b) { return !b.hidden; });
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  // Swipe in lightbox
  var tx = null;
  lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (tx === null || group.length < 2) return;
    var dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
    tx = null;
  });

  /* ---------- Copy email ---------- */
  var copyBtn = document.getElementById('copy-email');
  var copyStatus = document.querySelector('.copy-status');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var email = copyBtn.getAttribute('data-email');
      function done() { copyStatus.textContent = 'Email address copied: ' + email; }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).then(done, fallback);
      } else { fallback(); }
      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = email; ta.setAttribute('readonly', ''); ta.style.position = 'absolute'; ta.style.left = '-9999px';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); done(); } catch (err) { copyStatus.textContent = email; }
        document.body.removeChild(ta);
      }
    });
  }
})();
