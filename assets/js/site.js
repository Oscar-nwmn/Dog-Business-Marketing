/* Shared behaviour for the agency pages.

   CONTACT DETAILS: change them here and every text, call and email
   button on the site updates. */
var CONTACT = {
  phoneDisplay: '0481 XXX XXX',   // how the number is shown
  phoneDigits:  '0481XXXXXX',     // the same number, digits only
  email:        'hello@newmanagency.co'
};

(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* contact links */
  document.querySelectorAll('[data-phone-text]').forEach(function (el) { el.textContent = CONTACT.phoneDisplay; });
  document.querySelectorAll('[data-email-text]').forEach(function (el) { el.textContent = CONTACT.email; });
  document.querySelectorAll('[data-tel]').forEach(function (el) { el.href = 'tel:' + CONTACT.phoneDigits; });
  document.querySelectorAll('[data-sms]').forEach(function (el) {
    var body = el.getAttribute('data-body');
    el.href = 'sms:' + CONTACT.phoneDigits + (body ? '?&body=' + encodeURIComponent(body) : '');
  });
  document.querySelectorAll('[data-mail]').forEach(function (el) {
    var s = el.getAttribute('data-subject');
    el.href = 'mailto:' + CONTACT.email + (s ? '?subject=' + encodeURIComponent(s) : '');
  });

  /* Text and call links open the phone's Messages or Phone app. On a computer they
     can't, so a click copies the number instead and says so. */
  var touch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  var note = function (msg) {
    var t = document.getElementById('copyNote');
    if (!t) { t = document.createElement('div'); t.id = 'copyNote'; t.className = 'copy-note'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('show'); }, 3200);
  };
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="sms:"], a[href^="tel:"]');
    if (!a || touch) return;
    e.preventDefault();
    var done = function () { note('Oscar\u2019s number ' + CONTACT.phoneDisplay + ' is copied. Text it from your phone.'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(CONTACT.phoneDisplay).then(done, function () { note('Text Oscar on ' + CONTACT.phoneDisplay); });
    else note('Text Oscar on ' + CONTACT.phoneDisplay);
  });

  /* the nav sits over the homepage photo; everywhere else it's solid */
  var nav = document.getElementById('nav');
  if (nav && !document.getElementById('hero')) nav.classList.add('solid');

  /* reveal on scroll */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (r) { io.observe(r); });
  } else {
    reveals.forEach(function (r) { r.classList.add('in'); });
  }

  /* magnetic buttons */
  if (!reduce && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.magnetic').forEach(function (b) {
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.setProperty('--bx', ((e.clientX - r.left - r.width / 2) * 0.16).toFixed(1) + 'px');
        b.style.setProperty('--by', ((e.clientY - r.top - r.height / 2) * 0.26).toFixed(1) + 'px');
      });
      b.addEventListener('mouseleave', function () { b.style.setProperty('--bx', '0px'); b.style.setProperty('--by', '0px'); });
    });
  }

  /* FAQ */
  document.querySelectorAll('.faq-item').forEach(function (item) {
    var q = item.querySelector('.faq-q');
    q.addEventListener('click', function () {
      var open = !item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(function (o) { o.classList.remove('open'); o.querySelector('.faq-q').setAttribute('aria-expanded', 'false'); });
      if (open) { item.classList.add('open'); q.setAttribute('aria-expanded', 'true'); }
    });
  });

  /* scale live iframe previews to fit their frames */
  function scaleFrames() {
    document.querySelectorAll('[data-scale]').forEach(function (box) {
      var f = box.querySelector('iframe');
      if (f) f.style.transform = 'scale(' + (box.clientWidth / 1280) + ')';
    });
  }
  scaleFrames();
  window.addEventListener('resize', scaleFrames);
})();
