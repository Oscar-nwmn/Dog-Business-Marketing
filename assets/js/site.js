/* Shared behaviour for the agency pages.

   CONTACT DETAILS: change them here and every text, call and email
   button on the site updates. */
var CONTACT = {
  phoneDisplay: '0481 XXX XXX',   // how the number is shown
  phoneDigits:  '0481XXXXXX',     // the same number, digits only
  email:        'hello@boostagency.com.au'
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

  /* nav gets a firmer surface once you scroll */
  var nav = document.getElementById('nav');
  if (nav) {
    var onScroll = function () { nav.classList.toggle('scrolled', window.scrollY > 20); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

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
