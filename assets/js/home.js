/* Homepage: hero parallax and glow, scroll driven phone story, calculator. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PICKUP = 'https://images.unsplash.com/photo-1789847000008-207fd9e23ed5?auto=format&fit=crop&w=600&q=80';

  /* ---- hero: soft glow follows the cursor, stage tilts gently ---- */
  var hero = document.getElementById('hero');
  var glow = hero && hero.querySelector('.hero-glow');
  var stage = document.getElementById('heroStage');
  if (hero && !reduce && window.matchMedia('(hover: hover)').matches) {
    hero.addEventListener('mousemove', function (e) {
      var r = hero.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width;
      var py = (e.clientY - r.top) / r.height;
      glow.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
      glow.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
      if (stage) {
        stage.style.transform = 'rotateY(' + ((px - 0.5) * 8).toFixed(2) + 'deg) rotateX(' + ((0.5 - py) * 6).toFixed(2) + 'deg)';
      }
    });
    hero.addEventListener('mouseleave', function () { if (stage) stage.style.transform = ''; });
  }

  /* ---- story: the phone plays whichever step is in view ---- */
  var phoneHost = document.getElementById('storyPhone');
  var steps = Array.prototype.slice.call(document.querySelectorAll('.story-step'));
  if (phoneHost && steps.length && window.Phone) {
    var phone = Phone.mount(phoneHost, { name: 'Paws & Co', initials: 'P&C' });
    var current = -1;

    var scripts = [
      async function (p) {
        p.clear();
        p.time('Thu 9:14 pm');
        await p.say('Hi Sarah, Bella is booked in for a <b>Full Groom</b> on <b>Sat 14 Dec at 10:30am</b>. See you then!');
        await p.say('Need to change anything? Just tap below.', { chips: ['Reschedule', 'Add nail trim'] });
      },
      async function (p) {
        p.clear();
        await p.wait(300);
        await p.notify('Paws & Co', 'Bella’s groom is tomorrow at 10:30am. Tap to confirm.');
        p.time('Fri 10:00 am');
        await p.say('Hi Sarah, just a reminder that Bella’s groom is <b>tomorrow at 10:30am</b>.', {
          chips: ['Confirm', 'Reschedule'],
          onChip: function (c) { confirmFlow(c); }
        });
        await p.wait(2200);
        await p.reply('Confirm');
        await p.say('Perfect, see you and Bella tomorrow!', { typingMs: 700 });
      },
      async function (p) {
        p.clear();
        p.time('Sat 12:40 pm');
        await p.photo(PICKUP, 'Bella after her groom');
        await p.say('Bella is all done and looking gorgeous. Ready for pickup whenever you are!');
        await p.reply('She looks amazing!! 😍');
      },
      async function (p) {
        p.clear();
        p.time('Sat 2:00 pm');
        await p.say('Thanks for bringing Bella in today. How did we go?', { rating: true, onRate: rated });
        await p.wait(2400);
        await p.reply('★★★★★');
        await p.say('That means the world! Would you share it on Google? It takes 20 seconds.', { chips: ['Leave a review'] });
      },
      async function (p) {
        p.clear();
        await p.wait(300);
        await p.notify('Paws & Co', 'Bella is due for her next groom. Same time as last visit?');
        p.time('6 weeks later');
        await p.say('Hi Sarah, it’s been 6 weeks since Bella’s last groom, so she’s just about due. Want her usual Saturday morning?', {
          chips: ['Sat 25 Jan, 10:30am', 'See other times']
        });
        await p.wait(1800);
        await p.reply('Sat 25 Jan, 10:30am');
        await p.say('Done! Bella is booked in. ✨', { typingMs: 700 });
      }
    ];

    function confirmFlow() { /* the scripted reply covers it */ }
    function rated() { /* the scripted reply covers it */ }

    function play(i) {
      if (i === current) return;
      current = i;
      steps.forEach(function (s, idx) { s.classList.toggle('active', idx === i); });
      phone.run(scripts[i]);
    }

    steps.forEach(function (s, idx) {
      s.addEventListener('click', function () { play(idx); });
    });

    var mobile = window.matchMedia('(max-width: 900px)');
    if ('IntersectionObserver' in window) {
      var sio = new IntersectionObserver(function (entries) {
        if (mobile.matches) return;
        entries.forEach(function (e) {
          if (e.isIntersecting) play(Number(e.target.getAttribute('data-step')));
        });
      }, { rootMargin: '-45% 0px -45% 0px' });
      steps.forEach(function (s) { sio.observe(s); });
    }

    // start once the section is near the screen, so the first message animates in view
    var started = false;
    var startIO = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting && !started) { started = true; if (current === -1) play(0); }
    }, { threshold: 0.2 });
    startIO.observe(phoneHost);
  }

  /* ---- calculator ---- */
  var rCalls = document.getElementById('rCalls');
  var rPrice = document.getElementById('rPrice');
  var rLost = document.getElementById('rLost');
  if (rCalls) {
    var oCalls = document.getElementById('oCalls');
    var oPrice = document.getElementById('oPrice');
    var oLost = document.getElementById('oLost');
    var big = document.getElementById('calcBig');
    var jobs = document.getElementById('calcJobs');
    var pay = document.getElementById('calcPay');
    var shown = 0, target = 0, raf = null;

    function fill(input) {
      var pct = (input.value - input.min) / (input.max - input.min) * 100;
      input.style.setProperty('--fill', pct + '%');
    }
    function money(n) { return '$' + Math.round(n).toLocaleString('en-AU'); }

    function animateTo(v) {
      target = v;
      if (raf || reduce) { if (reduce) { shown = v; big.textContent = money(v); } return; }
      var step = function () {
        shown += (target - shown) * 0.18;
        if (Math.abs(target - shown) < 1) shown = target;
        big.textContent = money(shown);
        raf = shown === target ? null : requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }

    function calc() {
      var calls = +rCalls.value, price = +rPrice.value, lost = +rLost.value;
      oCalls.textContent = calls;
      oPrice.textContent = '$' + price;
      oLost.textContent = lost + ' in 10';
      [rCalls, rPrice, rLost].forEach(fill);
      var lostJobs = calls * 4.33 * (lost / 10);
      jobs.textContent = Math.round(lostJobs);
      pay.textContent = Math.max(1, Math.ceil(249 / price));
      animateTo(lostJobs * price);
    }
    [rCalls, rPrice, rLost].forEach(function (r) { r.addEventListener('input', calc); });
    calc();
  }
})();
