/* Homepage interactions. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hover = window.matchMedia('(hover: hover)').matches;
  var PICKUP = 'https://images.unsplash.com/photo-1789847000008-207fd9e23ed5?auto=format&fit=crop&w=600&q=80';
  function $(id) { return document.getElementById(id); }

  /* ---------- hero: slow photo parallax ---------- */
  var hero = $('hero'), heroImg = $('heroPhoto');
  if (heroImg && !reduce) {
    var ticking = false;
    var par = function () {
      var r = heroImg.parentNode.getBoundingClientRect();
      if (r.bottom > 0 && r.top < window.innerHeight) {
        var p = (window.innerHeight - r.top) / (window.innerHeight + r.height);
        heroImg.style.transform = 'translateY(' + (-p * 12).toFixed(2) + '%)';
      }
      ticking = false;
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(par); } }, { passive: true });
    par();
  }

  /* ---------- hero phone: a short looping conversation ---------- */
  var heroHost = $('heroPhone');
  if (heroHost && window.Phone) {
    var hp = Phone.mount(heroHost, { name: 'Paws & Co', initials: 'P&C' });
    var loop = async function (p) {
      while (true) {
        p.clear();
        p.time('Thu 9:14 pm');
        await p.say('Hi Sarah, Bella is booked in for a <b>Full Groom</b> on <b>Sat at 10:30am</b>. See you then!', { typingMs: 700 });
        await p.wait(1800);
        p.time('Sat 12:40 pm');
        await p.photo(PICKUP, 'Bella after her groom');
        await p.say('Bella is all done and looking gorgeous!', { typingMs: 600 });
        await p.reply('She looks amazing 😍');
        await p.wait(5200);
      }
    };
    var started = false;
    new IntersectionObserver(function (es) {
      if (es[0].isIntersecting && !started) { started = true; hp.run(loop); }
    }, { threshold: 0.2 }).observe(heroHost);
  }

  /* ---------- included tabs ---------- */
  var tabs = document.querySelectorAll('.inc-tab');
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      tabs.forEach(function (x) { x.classList.toggle('on', x === t); x.setAttribute('aria-selected', x === t); });
      document.querySelectorAll('.inc-panel').forEach(function (p) { p.classList.toggle('on', p.dataset.panel === t.dataset.tab); });
    });
  });

  /* ---------- story ---------- */
  var phoneHost = $('storyPhone');
  var steps = Array.prototype.slice.call(document.querySelectorAll('.story-step'));
  if (phoneHost && steps.length && window.Phone) {
    var phone = Phone.mount(phoneHost, { name: 'Paws & Co', initials: 'P&C' });
    var current = -1;
    var scripts = [
      async function (p) {
        p.clear(); p.time('Thu 9:14 pm');
        await p.say('Hi Sarah, Bella is booked in for a <b>Full Groom</b> on <b>Sat 14 Dec at 10:30am</b>. See you then!');
        await p.say('Need to change anything? Just tap below.', { chips: ['Reschedule', 'Add nail trim'] });
      },
      async function (p) {
        p.clear(); await p.wait(300);
        await p.notify('Paws & Co', 'Bella’s groom is tomorrow at 10:30am. Tap to confirm.');
        p.time('Fri 10:00 am');
        await p.say('Hi Sarah, just a reminder that Bella’s groom is <b>tomorrow at 10:30am</b>.', { chips: ['Confirm', 'Reschedule'] });
        await p.wait(2000); await p.reply('Confirm');
        await p.say('Perfect, see you and Bella tomorrow!', { typingMs: 700 });
      },
      async function (p) {
        p.clear(); p.time('Sat 12:40 pm');
        await p.photo(PICKUP, 'Bella after her groom');
        await p.say('Bella is all done and looking gorgeous. Ready for pickup whenever you are!');
        await p.reply('She looks amazing!! 😍');
      },
      async function (p) {
        p.clear(); p.time('Sat 2:00 pm');
        await p.say('Thanks for bringing Bella in today. How did we go?', { rating: true });
        await p.wait(2200); await p.reply('★★★★★');
        await p.say('That means the world! Would you share it on Google? It takes 20 seconds.', { chips: ['Leave a Google review'] });
      },
      async function (p) {
        p.clear(); await p.wait(300);
        await p.notify('Paws & Co', 'Bella is due for her next groom. Same time as last visit?');
        p.time('6 weeks later');
        await p.say('Hi Sarah, it’s been 6 weeks since Bella’s last groom, so she’s just about due. Want her usual Saturday morning?', { chips: ['Sat 25 Jan, 10:30am', 'See other times'] });
        await p.wait(1800); await p.reply('Sat 25 Jan, 10:30am');
        await p.say('Done! Bella is booked in. ✨', { typingMs: 700 });
      }
    ];
    var play = function (i) {
      if (i === current) return;
      current = i;
      steps.forEach(function (s, idx) { s.classList.toggle('active', idx === i); });
      phone.run(scripts[i]);
    };
    steps.forEach(function (s, idx) { s.addEventListener('click', function () { play(idx); }); });
    var mobile = window.matchMedia('(max-width: 900px)');
    var sio = new IntersectionObserver(function (es) {
      if (mobile.matches) return;
      es.forEach(function (e) { if (e.isIntersecting) play(Number(e.target.getAttribute('data-step'))); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(function (s) { sio.observe(s); });
    var st = false;
    new IntersectionObserver(function (es) { if (es[0].isIntersecting && !st) { st = true; if (current === -1) play(0); } }, { threshold: 0.2 }).observe(phoneHost);
  }

  /* ---------- reviews feed ---------- */
  var feed = $('rvFeed');
  if (feed) {
    var REVIEWS = [
      ['S', '#C2577A', 'Sarah K.', 'Bella came home looking like a show dog. The photo text made my day!', 'Thanks Sarah! Bella was an angel.'],
      ['T', '#3F6A7A', 'Tom W.', 'So easy to book online at night. Rex was calm and happy at pickup.', 'Thank you Tom, Rex is always welcome.'],
      ['P', '#2F4A3F', 'Priya S.', 'Luna’s first groom and they were so patient with her.', 'She did so well! See you next time, Luna.'],
      ['J', '#B4622F', 'James R.', 'Got a reminder right when Coco was due. Never have to think about it.', 'Love hearing that James, thank you!']
    ];
    var n = 4.8, count = 41, idx = 0, started2 = false;
    var add = function () {
      var r = REVIEWS[idx % REVIEWS.length]; idx++;
      var el = document.createElement('div');
      el.className = 'rv-item';
      el.innerHTML = '<span class="rev-av" style="background:' + r[1] + '">' + r[0] + '</span><div style="flex:1"><b style="font-weight:650">' + r[2] + '</b> <span class="gstars">★★★★★</span><p>' + r[3] + '</p></div>';
      feed.insertBefore(el, feed.firstChild);
      while (feed.children.length > 3) feed.removeChild(feed.lastChild);
      count++; n = Math.min(4.9, n + 0.02);
      $('rvCount').textContent = count;
      $('rvNum').textContent = n.toFixed(1);
      setTimeout(function () {
        var reply = document.createElement('div');
        reply.className = 'reply';
        reply.innerHTML = '<b>Paws &amp; Co replied:</b> ' + r[4];
        el.querySelector('div').appendChild(reply);
      }, 1400);
    };
    new IntersectionObserver(function (es) {
      if (es[0].isIntersecting && !started2) {
        started2 = true; add();
        if (!reduce) setInterval(add, 3800);
      }
    }, { threshold: 0.3 }).observe(feed);
  }

  /* ---------- admin ---------- */
  var aTabs = document.querySelectorAll('.admin-tab');
  aTabs.forEach(function (t) {
    t.addEventListener('click', function () {
      aTabs.forEach(function (x) { x.classList.toggle('on', x === t); });
      document.querySelectorAll('.admin-view').forEach(function (v) { v.classList.toggle('on', v.dataset.view === t.dataset.view); });
    });
  });
  document.querySelectorAll('[data-toast]').forEach(function (b) {
    b.addEventListener('click', function () {
      var old = b.textContent; b.textContent = b.dataset.toast + ' ✓';
      setTimeout(function () { b.textContent = old; }, 1800);
    });
  });
  var readyBtn = document.querySelector('[data-ready]');
  if (readyBtn) readyBtn.addEventListener('click', function () {
    readyBtn.textContent = 'Photo sent to Sarah';
    readyBtn.className = 'tag';
  });
  var waiting = 2;
  document.querySelectorAll('[data-reply]').forEach(function (b) {
    b.addEventListener('click', function () {
      var out = b.parentNode.querySelector('.reply-out');
      out.textContent = 'You replied: ' + b.dataset.reply;
      var tag = document.createElement('span'); tag.className = 'tag'; tag.textContent = 'Replied';
      b.parentNode.replaceChild(tag, b);
      waiting--;
      $('revSub').textContent = waiting ? waiting + ' waiting for a reply' : 'All caught up';
      var c = document.querySelector('.admin-tab[data-view="reviews"] .count');
      if (c) { if (waiting) c.textContent = waiting; else c.remove(); }
    });
  });
  var saved = $('savedNote'), savedT;
  function save() { saved.classList.add('show'); clearTimeout(savedT); savedT = setTimeout(function () { saved.classList.remove('show'); }, 1600); }
  var edHead = $('edHead');
  if (edHead) {
    edHead.addEventListener('input', function () { $('pvHead').textContent = edHead.value || ' '; save(); });
    $('edPrice').addEventListener('input', function (e) {
      var v = e.target.value.replace(/\D/g, ''); e.target.value = v;
      $('pvPrice').textContent = '$' + (v || '0'); save();
    });
    $('edPhotos').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      this.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
      $('pvImg').src = b.dataset.src; save();
    });
    $('edSwatches').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      this.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
      $('pvBtn').style.background = b.dataset.c; save();
    });
  }

  /* ---------- customisation preview ---------- */
  var STYLES = {
    sweet:   { c1: '#3B2A24', c2: '#F7DCD3', bg: '#FFF9F5', rad: '26px', font: "'Young Serif', Georgia, serif", logo: 'Paws &amp; Co', head: 'Fresh, fluffy and so loved.', img: 'photo-1709777571247-39ad71a2d86e' },
    modern:  { c1: '#2F4A3F', c2: '#E3EBE5', bg: '#F7F9F6', rad: '12px', font: "'Plus Jakarta Sans Variable', sans-serif", logo: 'The Groom Room', head: 'Calm grooming, booked in a minute.', img: 'photo-1594592237655-9f7e51330b93' },
    luxe:    { c1: '#1C1C1C', c2: '#EFE7DA', bg: '#FBF8F3', rad: '2px', font: 'Didot, "Bodoni 72", Georgia, serif', logo: 'MAISON POOCH', head: 'The art of the perfect groom.', img: 'photo-1736196674354-b5e918a64644' },
    coastal: { c1: '#24506A', c2: '#DCEBF2', bg: '#F6FAFB', rad: '40px', font: "'Plus Jakarta Sans Variable', sans-serif", logo: 'Salty Paws', head: 'Beach days need bath days.', img: 'photo-1611173622933-91942d394b04' }
  };
  var sp = $('sitePreview');
  document.querySelectorAll('.style-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('.style-btn').forEach(function (x) { x.classList.toggle('on', x === b); });
      var s = STYLES[b.dataset.style];
      sp.style.setProperty('--c1', s.c1); sp.style.setProperty('--c2', s.c2);
      sp.style.setProperty('--bgc', s.bg); sp.style.setProperty('--rad', s.rad);
      sp.style.setProperty('--hfont', s.font);
      $('spLogo').innerHTML = s.logo; $('spHead').textContent = s.head;
      $('spImg').src = 'https://images.unsplash.com/' + s.img + '?auto=format&fit=crop&w=600&q=75';
    });
  });

  /* ---------- ads bubble ---------- */
  var ads = $('ads');
  if (ads) {
    var head = ads.querySelector('.ads-head');
    head.addEventListener('click', function () {
      var open = ads.classList.toggle('open');
      head.setAttribute('aria-expanded', open);
    });
  }

  /* ---------- calculator ---------- */
  var rCalls = $('rCalls'), rPrice = $('rPrice'), rLost = $('rLost');
  if (rCalls) {
    var big = $('calcBig'), shown = 0, target = 0, raf = null;
    var fill = function (i) { i.style.setProperty('--fill', ((i.value - i.min) / (i.max - i.min) * 100) + '%'); };
    var money = function (n) { return '$' + Math.round(n).toLocaleString('en-AU'); };
    var animateTo = function (v) {
      target = v;
      if (reduce) { big.textContent = money(v); return; }
      if (raf) return;
      var step = function () {
        shown += (target - shown) * 0.18;
        if (Math.abs(target - shown) < 1) shown = target;
        big.textContent = money(shown);
        raf = shown === target ? null : requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    var calc = function () {
      var calls = +rCalls.value, price = +rPrice.value, lost = +rLost.value;
      $('oCalls').textContent = calls; $('oPrice').textContent = '$' + price; $('oLost').textContent = lost + ' in 10';
      [rCalls, rPrice, rLost].forEach(fill);
      var weekJobs = calls * (lost / 10);
      var week = weekJobs * price;
      $('calcJobs').textContent = Math.round(weekJobs * 4.33);
      $('calcMonth').textContent = money(week * 4.33);
      $('calcPay').textContent = Math.max(1, Math.ceil(57 / price));
      animateTo(week);
    };
    [rCalls, rPrice, rLost].forEach(function (r) { r.addEventListener('input', calc); });
    calc();
  }

  /* ---------- Meta ads rough guide ---------- */
  var adB = $('adBudget');
  if (adB) {
    var fmt = function (n) { return Math.round(n).toLocaleString('en-AU'); };
    var round = function (n) { var m = n > 10000 ? 1000 : n > 1000 ? 100 : 10; return Math.round(n / m) * m; };
    var adCalc = function () {
      var b = +adB.value;
      adB.style.setProperty('--fill', ((b - adB.min) / (adB.max - adB.min) * 100) + '%');
      $('adBudgetOut').textContent = '$' + fmt(b);
      var imp = b / 12 * 1000;          // about $12 per 1,000 views
      var reach = imp / 2.2;            // each person sees it about twice
      var clicks = imp * 0.015;         // about 1.5% click
      $('adImp').textContent = fmt(round(imp));
      $('adReach').textContent = fmt(round(reach));
      $('adClicks').textContent = fmt(round(clicks));
      $('adBook').textContent = Math.max(1, Math.round(clicks * 0.02)) + ' to ' + Math.max(2, Math.round(clicks * 0.05));
    };
    adB.addEventListener('input', adCalc);
    adCalc();
  }

  /* ---------- floating example button ---------- */
  var fx = $('floatEx'), ex = $('example'), contact = $('contact');
  if (fx && hero) {
    var vis = { hero: true, ex: false };
    var update = function () { fx.classList.toggle('show', !vis.hero && !vis.ex); };
    new IntersectionObserver(function (es) { vis.hero = es[0].isIntersecting; update(); }, { threshold: 0.05 }).observe(hero);
    if (ex) new IntersectionObserver(function (es) { vis.ex = es[0].isIntersecting; update(); }, { threshold: 0.2 }).observe(ex);
  }
})();
