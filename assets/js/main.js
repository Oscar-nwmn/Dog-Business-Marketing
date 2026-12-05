// Groomhaus v3 interactions: before/after drag slider, scroll-reveal,
// animated stat counters, FAQ accordion, and a confetti burst on the main CTA.

(function () {
  /* ---- Before / after drag slider ---- */
  var slider = document.querySelector('.ba-slider');
  if (slider) {
    var after = slider.querySelector('.ba-after');
    var handle = slider.querySelector('.ba-handle');
    var dragging = false;

    function setPos(clientX) {
      var rect = slider.getBoundingClientRect();
      var pct = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      after.style.clipPath = 'inset(0 0 0 ' + (pct * 100) + '%)';
      handle.style.left = (pct * 100) + '%';
    }
    function start(e) { dragging = true; move(e); }
    function move(e) { if (!dragging) return; setPos(e.touches ? e.touches[0].clientX : e.clientX); }
    function end() { dragging = false; }

    handle.addEventListener('mousedown', start);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', end);
    handle.addEventListener('touchstart', start, { passive: true });
    window.addEventListener('touchmove', move, { passive: true });
    window.addEventListener('touchend', end);

    handle.setAttribute('tabindex', '0');
    handle.setAttribute('role', 'slider');
    handle.setAttribute('aria-label', 'Drag to compare before and after');
    handle.addEventListener('keydown', function (e) {
      var rect = slider.getBoundingClientRect();
      var current = parseFloat(handle.style.left) || 50;
      if (e.key === 'ArrowLeft') setPos(rect.left + rect.width * ((current - 5) / 100));
      if (e.key === 'ArrowRight') setPos(rect.left + rect.width * ((current + 5) / 100));
    });
  }

  /* ---- Scroll reveal ---- */
  var revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length && 'IntersectionObserver' in window) {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) entry.target.classList.add('in');
      });
    }, { threshold: 0.15 });
    revealEls.forEach(function (el) { revealIO.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---- Animated stat counters ---- */
  var counters = document.querySelectorAll('[data-count]');
  if (counters.length && 'IntersectionObserver' in window) {
    var seen = new WeakSet();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting || seen.has(entry.target)) return;
        seen.add(entry.target);
        var el = entry.target;
        var target = parseFloat(el.getAttribute('data-count'));
        var suffix = el.getAttribute('data-suffix') || '';
        var start = null, duration = 1100;
        function step(ts) {
          if (!start) start = ts;
          var progress = Math.min(1, (ts - start) / duration);
          var eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = Math.round(target * eased) + suffix;
          if (progress < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.5 });
    counters.forEach(function (c) { io.observe(c); });
  }

  /* ---- FAQ accordion ---- */
  document.querySelectorAll('.faq-item').forEach(function (item) {
    var q = item.querySelector('.faq-q');
    if (!q) return;
    q.addEventListener('click', function () {
      var wasOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(function (o) { o.classList.remove('open'); });
      if (!wasOpen) item.classList.add('open');
    });
  });

  /* ---- Confetti burst on primary CTAs ---- */
  var confettiColors = ['#FF5E62', '#FFC94A', '#1FBFA8', '#FF5DA2', '#FF9D3D'];
  function burstConfetti(x, y) {
    for (var i = 0; i < 18; i++) {
      var piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.background = confettiColors[i % confettiColors.length];
      piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
      document.body.appendChild(piece);
      var angle = Math.random() * Math.PI * 2;
      var dist = 60 + Math.random() * 90;
      var dx = Math.cos(angle) * dist;
      var dy = Math.sin(angle) * dist - 40;
      piece.animate(
        [
          { transform: 'translate(' + x + 'px,' + y + 'px) rotate(0deg)', opacity: 1 },
          { transform: 'translate(' + (x + dx) + 'px,' + (y + dy + 120) + 'px) rotate(' + (Math.random() * 360) + 'deg)', opacity: 0 }
        ],
        { duration: 900 + Math.random() * 400, easing: 'cubic-bezier(.2,.7,.3,1)' }
      ).onfinish = function (p) { return function () { p.remove(); }; }(piece);
    }
  }
  document.querySelectorAll('.btn-solid').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      burstConfetti(e.clientX, e.clientY);
    });
  });
})();
