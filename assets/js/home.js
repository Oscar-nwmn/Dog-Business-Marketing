/* Homepage interactions.
   Sliders, buttons and a phone that plays out what your clients see. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hover = window.matchMedia('(hover: hover)').matches;
  var PICKUP = 'https://images.unsplash.com/photo-1789847000008-207fd9e23ed5?auto=format&fit=crop&w=600&q=80';
  function $(id) { return document.getElementById(id); }
  function pickVal(name) { var b = document.querySelector('.pick[data-pick="' + name + '"]'); return b ? b.textContent : ''; }

  /* ---------- sentence pickers ---------- */
  var openMenu = null;
  function closeMenu() { if (openMenu) { openMenu.remove(); openMenu = null; } }
  var handlers = {};
  function onPick(name, fn) { handlers[name] = fn; }
  document.querySelectorAll('.pick').forEach(function (b) {
    b.setAttribute('aria-haspopup', 'listbox');
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      var was = openMenu && openMenu._for === b;
      closeMenu(); if (was) return;
      var m = document.createElement('div'); m.className = 'menu'; m.setAttribute('role', 'listbox'); m._for = b;
      b.dataset.options.split('|').forEach(function (o) {
        var it = document.createElement('button'); it.type = 'button'; it.textContent = o;
        if (o === b.textContent) it.className = 'on';
        it.addEventListener('click', function (ev) {
          ev.stopPropagation(); b.textContent = o; closeMenu();
          if (handlers[b.dataset.pick]) handlers[b.dataset.pick](o);
        });
        m.appendChild(it);
      });
      document.body.appendChild(m);
      var r = b.getBoundingClientRect();
      var left = Math.min(r.left + window.scrollX, window.scrollX + document.documentElement.clientWidth - m.offsetWidth - 12);
      m.style.left = Math.max(12, left) + 'px';
      m.style.top = (r.bottom + window.scrollY + 8) + 'px';
      openMenu = m;
      var first = m.querySelector('.on') || m.firstChild; first.focus({ preventScroll: true });
    });
  });
  document.addEventListener('click', closeMenu);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  window.addEventListener('resize', closeMenu);


  /* ---------- your salon's name, everywhere ----------
     Typed into "Now see it with your name on it". Kept for this visit only. */
  var SAL = { name: '', suburb: '' };
  try { var st0 = JSON.parse(sessionStorage.getItem('na-salon') || 'null'); if (st0) SAL = st0; } catch (e) {}
  var salName = function () { return SAL.name || 'Paws & Co'; };
  var poss = function (n) { return /s$/i.test(n) ? n + '’' : n + '’s'; };
  var slug = function () { return (SAL.name || 'Paws and Co').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '') + '.com.au'; };
  var initials = function () {
    if (!SAL.name) return 'P&C';
    var w = SAL.name.replace(/&/g, ' ').split(/\s+/).filter(Boolean);
    return (w.length > 1 ? w[0][0] + w[1][0] : SAL.name.slice(0, 2)).toUpperCase();
  };
  var demoUrl = function () {
    if (!SAL.name) return 'demo/index.html';
    return 'demo/index.html?salon=' + encodeURIComponent(SAL.name) + (SAL.suburb ? '&suburb=' + encodeURIComponent(SAL.suburb) : '');
  };
  var renameFrame = function (f) {
    try { if (f && f.contentWindow && f.contentWindow.renameSalon) f.contentWindow.renameSalon(SAL.name, SAL.suburb); } catch (e) {}
  };
  var applySalon = function () {
    var n = salName(), named = !!SAL.name;
    document.querySelectorAll('[data-salon-name]').forEach(function (el) { el.textContent = n; });
    document.querySelectorAll('[data-salon-init]').forEach(function (el) { el.textContent = initials(); });
    document.querySelectorAll('.phone-name').forEach(function (el) { el.textContent = n; });
    document.querySelectorAll('.phone-avatar').forEach(function (el) { el.textContent = initials(); });
    var url = $('salUrl'); if (url) url.innerHTML = '<b>' + slug().replace('.com.au', '') + '</b>.com.au';
    var oy = $('openYoursText'); if (oy) oy.textContent = named ? 'Open ' + poss(n) + ' website' : 'Open the full example site';
    document.querySelectorAll('[data-salon-link]').forEach(function (el) { el.href = demoUrl(); });
    var fx = $('floatEx'); if (fx && named) fx.lastChild.nodeValue = ' See ' + poss(n) + ' website';
    var ch = $('contactH'); if (ch) ch.textContent = named ? 'Let’s talk about ' + n + '.' : 'Let’s talk about your salon.';
    var body = named ? 'Hi Oscar, I run ' + n + (SAL.suburb ? ' in ' + SAL.suburb : '') + ' and I’d love a website like the example.' : 'Hi Oscar, I run a grooming salon and I’m interested in a website.';
    document.querySelectorAll('[data-salon-sms]').forEach(function (el) { el.href = 'sms:' + CONTACT.phoneDigits + '?&body=' + encodeURIComponent(body); });
    var sl = $('spLogo'); if (sl && named) sl.textContent = n;
    renameFrame($('exFrame')); renameFrame($('baFrame'));
    document.querySelectorAll('[data-salon-slug]').forEach(function (el) { el.textContent = slug().replace('.com.au', ''); });
    document.querySelectorAll('[data-admin-link]').forEach(function (el) { el.href = 'admin/index.html' + (named ? '?salon=' + encodeURIComponent(n) : ''); });
    var af = $('adminFrame');
    if (af) { try { var aw = af.contentWindow; if (aw && aw.document && aw.document.getElementById('salName')) { aw.document.getElementById('salName').textContent = n; aw.document.getElementById('salInit').textContent = initials(); } } catch (e) {} }
  };
  ['exFrame', 'baFrame'].forEach(function (id) { var f = $(id); if (f) f.addEventListener('load', function () { renameFrame(f); }); });
  var sn = $('salName'), ss = $('salSub');
  if (sn) {
    sn.value = SAL.name || ''; ss.value = SAL.suburb || '';
    var typed = function () {
      SAL = { name: sn.value.trim(), suburb: ss.value.trim() };
      try { sessionStorage.setItem('na-salon', JSON.stringify(SAL)); } catch (e) {}
      applySalon();
    };
    var cv = document.createElement('canvas').getContext('2d');
    var fit = function (el) {
      var cs = getComputedStyle(el); cv.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      el.style.width = Math.ceil(Math.max(cv.measureText(el.value || el.placeholder).width, 40) + 8) + 'px';
    };
    var fitBoth = function () { fit(sn); fit(ss); };
    sn.addEventListener('input', function () { fit(sn); typed(); }); ss.addEventListener('input', function () { fit(ss); typed(); });
    fitBoth(); window.addEventListener('resize', fitBoth);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitBoth);
    sn.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); ss.focus(); } });
    ss.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); ss.blur(); } });
  }

  /* ---------- nav turns solid after the hero ---------- */
  var nav = $('nav'), hero = $('hero');

  /* ---------- hero: five real moments, played on the phone ---------- */
  var heroHost = $('heroPhone'), moments = $('moments');
  if (heroHost && moments && window.Phone) {
    var hp = Phone.mount(heroHost, { name: salName(), initials: initials() });
    var dog = 'Bella';
    var SCENES = [
      async function (p) {
        p.time('Thu 9:14 pm'); await p.wait(500);
        await p.say('Hi Sarah, ' + dog + ' is booked in for a <b>medium full groom ($95)</b> on <b>Sat at 10:30am</b>. See you then!', { typingMs: 700 });
        await p.say('Need to change anything? Just tap below.', { chips: ['Reschedule', 'Add nail trim'] });
      },
      async function (p) {
        await p.notify(salName(), dog + '’s groom is tomorrow at 10:30am. Tap to confirm.');
        p.time('Fri 10:00 am');
        await p.say('Just a reminder that ' + dog + '’s groom is <b>tomorrow at 10:30am</b>.', { chips: ['Confirm', 'Reschedule'] });
        await p.wait(1100); await p.reply('Confirm');
        await p.say('Perfect, see you both tomorrow!', { typingMs: 500 });
      },
      async function (p) {
        p.time('Sat 12:40 pm'); await p.wait(300);
        await p.photo(PICKUP, dog + ' after the groom');
        await p.say(dog + ' is all done and looking gorgeous. Ready for pickup whenever you are!', { typingMs: 600 });
        await p.reply('Amazing!! 😍');
      },
      async function (p) {
        p.time('Sun 9:00 am'); await p.wait(300);
        await p.say('Thanks for bringing ' + dog + ' in yesterday. If you have a minute, a quick Google review would mean a lot.', { chips: ['Leave a review'], typingMs: 700 });
        await p.wait(1100); await p.reply('Done! 5 stars ⭐');
        await p.say('You’re a star, thank you Sarah!', { typingMs: 500 });
      },
      async function (p) {
        await p.notify(salName(), dog + ' is due for the next groom.');
        p.time('6 weeks later');
        await p.say('Hi Sarah, it’s been 6 weeks, so ' + dog + ' is just about due. Same time on Saturday?', { chips: ['Yes please', 'Other times'] });
        await p.wait(1200); await p.reply('Yes please');
        await p.say('Done! ' + dog + ' is booked in.', { typingMs: 500 });
      }
    ];
    var items = moments.querySelectorAll('li'), cur = -1, timer = null, auto = !reduce;
    var HOLD = 8200;
    var show = function (i) {
      cur = i;
      items.forEach(function (li, k) { li.classList.toggle('on', k === i); li.classList.toggle('done', k < i); });
      hp.run(async function (p) { p.clear(); await SCENES[i](p); });
      clearTimeout(timer);
      if (auto) timer = setTimeout(function () { show((cur + 1) % SCENES.length); }, HOLD);
    };
    moments.style.setProperty('--hold', HOLD + 'ms');
    moments.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      show([].indexOf.call(items, b.parentNode));
    });
    /* pause while the hero is off screen, so it isn't busy behind the rest of the page */
    new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { if (cur < 0) setTimeout(function () { show(0); }, 900); else if (auto && !timer) show(cur); }
      else { clearTimeout(timer); timer = null; }
    }, { threshold: 0.25 }).observe(moments);
  }

  /* ---------- example preview: a label that follows the cursor ---------- */
  var frame = $('showFrame'), tag = $('cursorTag');
  if (frame && tag && hover) {
    frame.addEventListener('mousemove', function (e) {
      var r = frame.getBoundingClientRect();
      tag.style.setProperty('--cx', (e.clientX - r.left) + 'px');
      tag.style.setProperty('--cy', (e.clientY - r.top) + 'px');
    });
  }

  /* ---------- what's included: one line open at a time ---------- */
  document.querySelectorAll('.idx-item').forEach(function (it) {
    it.querySelector('.idx-q').addEventListener('click', function () {
      var open = !it.classList.contains('open');
      document.querySelectorAll('.idx-item').forEach(function (o) { o.classList.remove('open'); o.querySelector('.idx-q').setAttribute('aria-expanded', 'false'); });
      if (open) { it.classList.add('open'); this.setAttribute('aria-expanded', 'true'); }
    });
  });

  /* ---------- story ---------- */
  var phoneHost = $('storyPhone');
  var steps = Array.prototype.slice.call(document.querySelectorAll('.story-step'));
  if (phoneHost && steps.length && window.Phone) {
    var phone = Phone.mount(phoneHost, { name: salName(), initials: initials() });
    var current = -1;
    var scripts = [
      async function (p) {
        p.clear(); p.time('Thu 9:14 pm');
        await p.say('Hi Sarah, Bella is booked in for a <b>Full Groom</b> on <b>Sat 14 Dec at 10:30am</b>. See you then!');
        await p.say('Need to change anything? Just tap below.', { chips: ['Reschedule', 'Add nail trim'] });
      },
      async function (p) {
        p.clear(); await p.wait(300);
        await p.notify(salName(), 'Bella’s groom is tomorrow at 10:30am. Tap to confirm.');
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
        await p.notify(salName(), 'Bella is due for her next groom. Same time as last visit?');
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
      ['Sarah K.', 'Bella came home looking like a show dog. The photo text made my day!', 'Thanks Sarah! Bella was an angel.'],
      ['Tom W.', 'So easy to book online at night. Rex was calm and happy at pickup.', 'Thank you Tom, Rex is always welcome.'],
      ['Priya S.', 'Luna’s first groom and they were so patient with her.', 'She did so well! See you next time, Luna.'],
      ['James R.', 'Got a reminder right when Coco was due. I never have to think about it.', 'Love hearing that James, thank you!']
    ];
    var n = 4.8, count = 41, idx = 0, started2 = false;
    var add = function () {
      var r = REVIEWS[idx % REVIEWS.length]; idx++;
      var el = document.createElement('div'); el.className = 'rv-item';
      el.innerHTML = '<div class="who"><span>' + r[0] + '</span><span class="stars">★★★★★</span></div><p>“' + r[1] + '”</p>';
      feed.insertBefore(el, feed.firstChild);
      while (feed.children.length > 3) feed.removeChild(feed.lastChild);
      count++; n = Math.min(4.9, n + 0.02);
      $('rvCount').textContent = count; $('rvNum').textContent = n.toFixed(1);
      setTimeout(function () {
        var rp = document.createElement('div'); rp.className = 'reply';
        rp.innerHTML = '<b>' + salName().replace(/&/g, '&amp;').replace(/</g, '&lt;') + ' replied:</b> ' + r[2];
        el.appendChild(rp);
      }, 1400);
    };
    new IntersectionObserver(function (es) {
      if (es[0].isIntersecting && !started2) { started2 = true; add(); if (!reduce) setInterval(add, 4200); }
    }, { threshold: 0.3 }).observe(feed);
  }

  /* ---------- customisation preview ---------- */
  var STYLES = {
    sweet:   { c1: '#3B2A24', c2: '#F7DCD3', bg: '#FFF9F5', rad: '26px', font: "'Young Serif', Georgia, serif", logo: 'Paws &amp; Co', head: 'Fresh, fluffy and so loved.', img: 'photo-1709777571247-39ad71a2d86e' },
    modern:  { c1: '#2F4A3F', c2: '#E3EBE5', bg: '#F7F9F6', rad: '12px', font: "'Albert Sans', sans-serif", logo: 'The Groom Room', head: 'Calm grooming, booked in a minute.', img: 'photo-1594592237655-9f7e51330b93' },
    luxe:    { c1: '#1C1C1C', c2: '#EFE7DA', bg: '#FBF8F3', rad: '2px', font: 'Didot, "Bodoni 72", Georgia, serif', logo: 'MAISON POOCH', head: 'The art of the perfect groom.', img: 'photo-1736196674354-b5e918a64644' },
    coastal: { c1: '#24506A', c2: '#DCEBF2', bg: '#F6FAFB', rad: '40px', font: "'Albert Sans', sans-serif", logo: 'Salty Paws', head: 'Beach days need bath days.', img: 'photo-1611173622933-91942d394b04' }
  };
  var sp = $('sitePreview');
  document.querySelectorAll('.style-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('.style-btn').forEach(function (x) { x.classList.toggle('on', x === b); });
      var s = STYLES[b.dataset.style];
      sp.style.setProperty('--c1', s.c1); sp.style.setProperty('--c2', s.c2);
      sp.style.setProperty('--bgc', s.bg); sp.style.setProperty('--rad', s.rad);
      sp.style.setProperty('--hfont', s.font);
      if (SAL.name) $('spLogo').textContent = SAL.name; else $('spLogo').innerHTML = s.logo; $('spHead').textContent = s.head;
      $('spImg').src = 'https://images.unsplash.com/' + s.img + '?auto=format&fit=crop&w=600&q=75';
    });
  });

  /* ---------- missed calls calculator ---------- */
  var money = function (n) { return '$' + Math.round(n).toLocaleString('en-AU'); };
  var fill = function (r) { r.style.setProperty('--fill', ((r.value - r.min) / (r.max - r.min) * 100) + '%'); };
  var rC = $('rCalls'), rP = $('rPrice'), rL = $('rLost');
  var shown = 0, target = 0, raf = null;
  var animate = function () {
    shown += (target - shown) * (reduce ? 1 : 0.18);
    if (Math.abs(target - shown) < 0.5) shown = target;
    $('calcWeek').textContent = money(shown);
    raf = shown === target ? null : requestAnimationFrame(animate);
  };
  var calc = function () {
    [rC, rP, rL].forEach(fill);
    var calls = +rC.value, price = +rP.value, lost = +rL.value;
    $('oCalls').textContent = calls; $('oPrice').textContent = '$' + price; $('oLost').textContent = lost + ' in 10';
    var weekJobs = calls * lost / 10, week = weekJobs * price;
    $('calcMonth').textContent = money(week * 4.33);
    $('calcJobs').textContent = Math.round(weekJobs * 4.33);
    var need = Math.max(1, Math.ceil(57 / price));
    $('calcPay').textContent = need === 1 ? 'one saved booking' : need + ' saved bookings';
    target = week; if (!raf) raf = requestAnimationFrame(animate);
  };
  if (rC) { [rC, rP, rL].forEach(function (r) { r.addEventListener('input', calc); }); calc(); }

  var vs = $('vsRows');
  if (vs) new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { vs.classList.add('in'); o.disconnect(); } }, { threshold: 0.4 }).observe(vs);

  /* ---------- Meta ads estimate ---------- */
  var adCalc = function () {
    var r = $('adBudget'), b = +r.value;
    $('adBudgetOut').textContent = '$' + b.toLocaleString('en-AU');
    r.style.setProperty('--fill', ((b - r.min) / (r.max - r.min) * 100) + '%');
    var fmt = function (n) { return Math.round(n).toLocaleString('en-AU'); };
    var round = function (n) { var m = n > 10000 ? 1000 : n > 1000 ? 100 : 10; return Math.round(n / m) * m; };
    var imp = b / 12 * 1000, reach = imp / 2.2, clicks = imp * 0.015;
    $('adImp').textContent = fmt(round(imp));
    $('adReach').textContent = fmt(round(reach));
    $('adClicks').textContent = fmt(round(clicks));
    $('adBook').textContent = Math.max(1, Math.round(clicks * 0.02)) + ' to ' + Math.max(2, Math.round(clicks * 0.05));
  };
  if ($('adBudget')) { $('adBudget').addEventListener('input', adCalc); adCalc(); }

  /* ---------- pricing: weekly or monthly ---------- */
  var bill = $('bill');
  if (bill) {
    var prices = document.querySelectorAll('.plan-price b');
    var countTo = function (el, to) {
      var from = parseInt(el.textContent.replace(/\D/g, ''), 10) || 0, t0 = null;
      if (reduce) { el.textContent = '$' + to; return; }
      var tick = function (ts) {
        if (!t0) t0 = ts;
        var k = Math.min(1, (ts - t0) / 650); k = 1 - Math.pow(1 - k, 3);
        el.textContent = '$' + Math.round(from + (to - from) * k);
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    bill.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var mode = b.dataset.bill;
      bill.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
      prices.forEach(function (el) {
        countTo(el, +el.dataset[mode]);
        var plan = el.closest('.plan');
        plan.querySelector('[data-unit]').textContent = mode === 'month' ? 'a month' : 'a week';
        var bl = plan.querySelector('.plan-billed'); bl.textContent = bl.getAttribute('data-billed-' + mode);
      });
    });
  }

  /* ---------- ownership ---------- */
  var OWN = {
    'I stay on a plan': { auto: 'Running', support: 'Running',
      t: 'Everything runs in the background, and Oscar is a text away for any change.',
      f: 'Nothing is bought in our name. Your domain is about $20 a year, paid by you, and your hosting is free.' },
    'I stop paying': { auto: 'Switches off', support: 'Ends',
      t: 'Give 30 days’ notice and your website stays online as a standard site at no cost, with every page, photo, price and contact detail.',
      f: 'Want booking and texts back later? Restart a plan, or ask about a one-off handover so you can run them yourself.' },
    'Newman Agency closes': { auto: 'Keeps running', support: 'Ends',
      t: 'Your site, booking and texts keep running, because they already sit in accounts in your name. You get every login and file, and Newman Agency is no longer involved.',
      f: 'Any paid service, like text messages, is billed to you directly at cost. You’re free to hire anyone else to look after it.' }
  };
  var ownSet = function (v) {
    var o = OWN[v]; if (!o) return;
    $('ownText').textContent = o.t; $('ownFoot').textContent = o.f;
    $('ownList').querySelectorAll('li[data-k]').forEach(function (li, i) {
      var word = o[li.getAttribute('data-k')];
      setTimeout(function () {
        li.classList.toggle('off', word === 'Switches off' || word === 'Ends');
        li.querySelector('em').textContent = word;
      }, i * 70);
    });
  };
  if ($('ownList')) {
    var seg = $('ownSeg');
    seg.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      seg.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
      ownSet(b.dataset.own);
    });
    ownSet(seg.querySelector('.on').dataset.own);
  }

  /* ---------- before and after ---------- */
  var ba = $('ba'), baR = $('baRange'), old = document.querySelector('.old');
  var scaleOld = function () { if (old) old.style.transform = 'scale(' + (old.parentNode.clientWidth / 1280) + ')'; };
  scaleOld(); window.addEventListener('resize', scaleOld);
  if (ba && baR) {
    var setX = function (v) { v = Math.max(0, Math.min(100, v)); ba.style.setProperty('--x', v + '%'); baR.value = v; };
    var hinted = false, dragging = false;
    var fromEvent = function (e) { var r = ba.getBoundingClientRect(); setX((e.clientX - r.left) / r.width * 100); };
    ba.addEventListener('pointerdown', function (e) {
      dragging = true; hinted = true; ba.classList.add('drag');
      try { ba.setPointerCapture(e.pointerId); } catch (err) {}
      fromEvent(e); e.preventDefault();
    });
    ba.addEventListener('pointermove', function (e) { if (dragging) fromEvent(e); });
    var stop = function () { dragging = false; ba.classList.remove('drag'); };
    ba.addEventListener('pointerup', stop); ba.addEventListener('pointercancel', stop); ba.addEventListener('lostpointercapture', stop);
    baR.addEventListener('input', function () { hinted = true; setX(+baR.value); });
    if (!reduce) new IntersectionObserver(function (es, o) {
      if (!es[0].isIntersecting || hinted) return; o.disconnect();
      var keys = [[0, 50], [700, 74], [1500, 30], [2300, 50]], t0 = null;
      var ease = function (k) { return k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; };
      var run = function (ts) {
        if (hinted) return;
        if (!t0) t0 = ts; var t = ts - t0, i = 1;
        while (i < keys.length - 1 && t > keys[i][0]) i++;
        var a = keys[i - 1], b = keys[i], k = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0])));
        setX(a[1] + (b[1] - a[1]) * ease(k));
        if (t < keys[keys.length - 1][0]) requestAnimationFrame(run);
      };
      setTimeout(function () { requestAnimationFrame(run); }, 400);
    }, { threshold: 0.5 }).observe(ba);
  }

  /* ---------- how it works: the line fills as you scroll ---------- */
  var howSteps = $('steps');
  if (howSteps) {
    var lis = howSteps.querySelectorAll('li');
    var stepTick = function () {
      var r = howSteps.getBoundingClientRect(), vh = window.innerHeight;
      var vertical = getComputedStyle(howSteps).gridTemplateColumns.split(' ').length === 1;
      var p = Math.min(1, Math.max(0, (vh * 0.75 - r.top) / (r.height + vh * 0.15)));
      howSteps.style.setProperty('--p', (p * 100).toFixed(1) + '%');
      lis.forEach(function (li) {
        var at = vertical ? li.offsetTop / howSteps.clientHeight : li.offsetLeft / howSteps.clientWidth;
        li.classList.toggle('done', p >= at - 0.001);
      });
    };
    window.addEventListener('scroll', stepTick, { passive: true }); window.addEventListener('resize', stepTick); stepTick();
  }

  /* ---------- nav and floating example link ---------- */
  var fx = $('floatEx'), ex = $('example');
  var vis = { hero: true, ex: false };
  var update = function () {
    if (fx) fx.classList.toggle('show', !vis.hero && !vis.ex);
    var mb = $('mbar'); if (mb) mb.classList.toggle('show', !vis.hero);
    if (nav) nav.classList.toggle('solid', !vis.hero);
  };
  if (hero) new IntersectionObserver(function (es) { vis.hero = es[0].isIntersecting; update(); }, { rootMargin: '-80px 0px 0px 0px' }).observe(hero);
  if (ex) new IntersectionObserver(function (es) { vis.ex = es[0].isIntersecting; update(); }, { threshold: 0.2 }).observe(ex);
  applySalon();
})();
