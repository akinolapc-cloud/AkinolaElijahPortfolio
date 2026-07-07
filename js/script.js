(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------
     PRELOADER
     ------------------------------------------------------------------ */
  var preloader = document.getElementById('preloader');
  var preloaderText = document.getElementById('preloaderText');
  var bootLine = 'initializing portfolio...';

  function typeBootLine(cb) {
    if (reduceMotion) { preloaderText.textContent = bootLine; return cb(); }
    var i = 0;
    (function tick() {
      if (i <= bootLine.length) {
        preloaderText.textContent = bootLine.slice(0, i);
        i++;
        setTimeout(tick, 28);
      } else {
        setTimeout(cb, 260);
      }
    })();
  }

  function finishPreload() {
    preloader.classList.add('is-done');
    document.body.style.overflow = '';
    setTimeout(function () { preloader.style.display = 'none'; }, 1000);
    startHeroTyping();
    revealInitial();
  }

  document.body.style.overflow = 'hidden';
  var preloadStarted = false;
  function beginPreloadOnce() {
    if (preloadStarted) return;
    preloadStarted = true;
    typeBootLine(finishPreload);
  }
  window.addEventListener('load', beginPreloadOnce);
  // Safety fallback in case load event is delayed
  setTimeout(beginPreloadOnce, 2500);

  /* ------------------------------------------------------------------
     CUSTOM CURSOR
     ------------------------------------------------------------------ */
  var cursorDot = document.querySelector('.cursor-dot');
  if (cursorDot && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    var cx = 0, cy = 0, tx = 0, ty = 0;
    window.addEventListener('mousemove', function (e) {
      tx = e.clientX; ty = e.clientY;
    });
    (function loop() {
      cx += (tx - cx) * 0.22;
      cy += (ty - cy) * 0.22;
      cursorDot.style.transform = 'translate(' + cx + 'px,' + cy + 'px) translate(-50%,-50%)';
      requestAnimationFrame(loop);
    })();
    document.querySelectorAll('a, button, .tag, .project').forEach(function (el) {
      el.addEventListener('mouseenter', function () { cursorDot.classList.add('is-active'); });
      el.addEventListener('mouseleave', function () { cursorDot.classList.remove('is-active'); });
    });
  }

  /* ------------------------------------------------------------------
     NAV — scroll state + mobile menu
     ------------------------------------------------------------------ */
  var nav = document.getElementById('nav');
  window.addEventListener('scroll', function () {
    nav.classList.toggle('is-scrolled', window.scrollY > 30);
  }, { passive: true });

  var burger = document.getElementById('navBurger');
  var mobileMenu = document.getElementById('mobileMenu');
  burger.addEventListener('click', function () {
    burger.classList.toggle('is-open');
    mobileMenu.classList.toggle('is-open');
  });
  mobileMenu.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () {
      burger.classList.remove('is-open');
      mobileMenu.classList.remove('is-open');
    });
  });

  /* ------------------------------------------------------------------
     HERO — typed "code editor" signature animation
     ------------------------------------------------------------------ */
  var codeLines = [
    { t: 'kw', v: 'const' }, { t: 'txt', v: ' ' }, { t: 'var', v: 'engineer' }, { t: 'txt', v: ' = {\n' },
    { t: 'txt', v: '  ' }, { t: 'key', v: 'name' }, { t: 'punc', v: ': ' }, { t: 'str', v: "'Akinola Elijah'" }, { t: 'punc', v: ',\n' },
    { t: 'txt', v: '  ' }, { t: 'key', v: 'role' }, { t: 'punc', v: ': ' }, { t: 'str', v: "'Frontend Developer'" }, { t: 'punc', v: ',\n' },
    { t: 'txt', v: '  ' }, { t: 'key', v: 'experience' }, { t: 'punc', v: ': ' }, { t: 'num', v: '9' }, { t: 'txt', v: ' ' }, { t: 'com', v: '// years' }, { t: 'punc', v: ',\n' },
    { t: 'txt', v: '  ' }, { t: 'key', v: 'stack' }, { t: 'punc', v: ': [' }, { t: 'str', v: "'React'" }, { t: 'punc', v: ', ' }, { t: 'str', v: "'Tailwind'" }, { t: 'punc', v: ', ' }, { t: 'str', v: "'WordPress'" }, { t: 'punc', v: '],\n' },
    { t: 'txt', v: '  ' }, { t: 'key', v: 'focus' }, { t: 'punc', v: ': ' }, { t: 'str', v: "'interfaces that feel inevitable'" }, { t: 'punc', v: ',\n' },
    { t: 'txt', v: '  ' }, { t: 'key', v: 'available' }, { t: 'punc', v: ': ' }, { t: 'kw2', v: 'true' }, { t: 'punc', v: ',\n' },
    { t: 'txt', v: '};' }
  ];

  var typeClassMap = {
    kw: 'tok-key', kw2: 'tok-num', key: 'tok-key', var: 'tok-punc',
    str: 'tok-str', num: 'tok-num', punc: 'tok-punc', com: 'tok-com', txt: ''
  };

  function startHeroTyping() {
    var el = document.getElementById('typedCode');
    if (!el) return;

    if (reduceMotion) {
      el.innerHTML = codeLines.map(function (seg) {
        var span = document.createElement('span');
        return renderSeg(seg);
      }).join('');
      return;
    }

    var flat = [];
    codeLines.forEach(function (seg) {
      for (var i = 0; i < seg.v.length; i++) {
        flat.push({ ch: seg.v[i], cls: typeClassMap[seg.t] || '' });
      }
    });

    var idx = 0;
    var built = '';
    var cursor = '<span class="type-cursor">&nbsp;</span>';

    function renderBuilt() {
      el.innerHTML = built + cursor;
    }

    function tick() {
      if (idx >= flat.length) {
        el.innerHTML = built;
        return;
      }
      var item = flat[idx];
      var safe = item.ch === '<' ? '&lt;' : item.ch === '>' ? '&gt;' : item.ch;
      if (item.cls) {
        built += '<span class="' + item.cls + '">' + safe + '</span>';
      } else {
        built += safe;
      }
      renderBuilt();
      idx++;
      var delay = item.ch === '\n' ? 90 : (Math.random() * 18 + 10);
      setTimeout(tick, delay);
    }
    tick();
  }

  function renderSeg(seg) {
    var cls = typeClassMap[seg.t] || '';
    var v = seg.v.replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return cls ? '<span class="' + cls + '">' + v + '</span>' : v;
  }

  /* ------------------------------------------------------------------
     SCROLL REVEAL — IntersectionObserver
     ------------------------------------------------------------------ */
  var revealTargets = document.querySelectorAll('.reveal-up, .reveal-line');

  function revealInitial() {
    if (!('IntersectionObserver' in window) || reduceMotion) {
      revealTargets.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.18, rootMargin: '0px 0px -60px 0px' });

    revealTargets.forEach(function (el) { io.observe(el); });
  }

  /* ------------------------------------------------------------------
     STAT COUNTERS
     ------------------------------------------------------------------ */
  var statEls = document.querySelectorAll('.stat__num');
  if (statEls.length) {
    var statObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var target = parseInt(el.getAttribute('data-count'), 10) || 0;
        if (reduceMotion) { el.textContent = target; statObserver.unobserve(el); return; }
        var start = 0;
        var duration = 1400;
        var startTime = null;
        function step(ts) {
          if (!startTime) startTime = ts;
          var progress = Math.min((ts - startTime) / duration, 1);
          var eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = Math.floor(eased * target);
          if (progress < 1) requestAnimationFrame(step);
          else el.textContent = target;
        }
        requestAnimationFrame(step);
        statObserver.unobserve(el);
      });
    }, { threshold: 0.5 });
    statEls.forEach(function (el) { statObserver.observe(el); });
  }

  /* ------------------------------------------------------------------
     SKILL BARS
     ------------------------------------------------------------------ */
  var skillFills = document.querySelectorAll('.skillbar__fill');
  if (skillFills.length) {
    var skillObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var pct = el.getAttribute('data-fill') || 0;
        requestAnimationFrame(function () { el.style.width = pct + '%'; });
        skillObserver.unobserve(el);
      });
    }, { threshold: 0.4 });
    skillFills.forEach(function (el) { skillObserver.observe(el); });
  }

  /* ------------------------------------------------------------------
     TIMELINE fill + item highlight
     ------------------------------------------------------------------ */
  var timeline = document.querySelector('.timeline');
  var timelineFill = document.getElementById('timelineFill');
  var timelineItems = document.querySelectorAll('.timeline__item');

  if (timelineItems.length) {
    var tlObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) entry.target.classList.add('is-visible');
      });
    }, { threshold: 0.4 });
    timelineItems.forEach(function (el) { tlObserver.observe(el); });
  }

  function updateTimelineFill() {
    if (!timeline || !timelineFill) return;
    var rect = timeline.getBoundingClientRect();
    var vh = window.innerHeight;
    var total = rect.height;
    var visibleFromTop = vh * 0.75 - rect.top;
    var pct = Math.max(0, Math.min(1, visibleFromTop / total));
    timelineFill.style.height = (pct * 100) + '%';
  }
  window.addEventListener('scroll', updateTimelineFill, { passive: true });
  window.addEventListener('resize', updateTimelineFill);

  /* ------------------------------------------------------------------
     CONTACT FORM — front-end only demo submission
     ------------------------------------------------------------------ */
  var form = document.getElementById('contactForm');
  var submitLabel = document.getElementById('submitLabel');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (submitLabel.textContent === 'Message sent ✓') return;
      submitLabel.textContent = 'Sending…';
      setTimeout(function () {
        submitLabel.textContent = 'Message sent ✓';
        form.reset();
        setTimeout(function () { submitLabel.textContent = 'Send message'; }, 3000);
      }, 900);
    });
  }

  /* ------------------------------------------------------------------
     Init reveal fallback in case preloader/load already fired
     ------------------------------------------------------------------ */
  if (document.readyState === 'complete') {
    beginPreloadOnce();
  }

  updateTimelineFill();
})();


// Initialize EmailJS
emailjs.init({
    publicKey: "ZkzC-Pf65W7ZlRKlR",
});

const form = document.getElementById("contactForm");
const submitLabel = document.getElementById("submitLabel");

form.addEventListener("submit", function (e) {
    e.preventDefault();

    submitLabel.textContent = "Sending...";

    emailjs.sendForm(
        "service_162pdwu",
        "template_dz7fypq",
        "#contactForm"
    )
    .then(() => {
        alert("✅ Your message has been sent successfully!");

        form.reset();
        submitLabel.textContent = "Send message";
    })
    .catch((error) => {
        console.error("EmailJS Error:", error);

        alert("❌ Failed to send message. Please try again.");

        submitLabel.textContent = "Send message";
    });
});