/* Paws & Co example site.
   Everything runs in the browser: services priced by size, a full booking flow,
   the automatic texts, loyalty card, gallery, reviews and gift cards.
   Nothing is sent or stored. Exposes window.Paws for the guide and owner admin. */
(function () {
  var EMBED = document.documentElement.classList.contains('embed');

  /* ---------- your salon's name on it ----------
     The agency homepage passes ?salon=&suburb= (or keeps them for the visit),
     and the live preview there calls window.renameSalon as the owner types. */
  var SAL = { name: 'Paws & Co', suburb: 'Sydney' };
  var initialsOf = function (n) {
    if (n === 'Paws & Co') return 'P&C';
    var w = n.replace(/&/g, ' ').split(/\s+/).filter(Boolean);
    return (w.length > 1 ? w[0][0] + w[1][0] : n.slice(0, 2)).toUpperCase();
  };
  /* wrap every "Paws & Co" in the page once, so renaming only ever touches those words */
  var tagged = false;
  var tagSalon = function () {
    tagged = true;
    var tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n, hits = [];
    while ((n = tw.nextNode())) if (n.nodeValue.indexOf('Paws & Co') > -1 && !(n.parentNode.closest && n.parentNode.closest('[data-salon]'))) hits.push(n);
    hits.forEach(function (node) {
      var parts = node.nodeValue.split('Paws & Co'), frag = document.createDocumentFragment();
      parts.forEach(function (t, i) {
        if (t) frag.appendChild(document.createTextNode(t));
        if (i < parts.length - 1) { var sp = document.createElement('span'); sp.setAttribute('data-salon', ''); sp.textContent = 'Paws & Co'; frag.appendChild(sp); }
      });
      node.parentNode.replaceChild(frag, node);
    });
  };
  window.renameSalon = function (name, suburb) {
    if (!tagged) tagSalon();
    name = (name || '').trim().slice(0, 32) || 'Paws & Co';
    suburb = (suburb || '').trim().slice(0, 28) || 'Sydney';
    document.querySelectorAll('[data-salon], .phone-name').forEach(function (el) { el.textContent = name; });
    document.querySelectorAll('[data-suburb]').forEach(function (el) { el.textContent = suburb; });
    document.querySelectorAll('.phone-avatar, .own-head i').forEach(function (el) { el.textContent = initialsOf(name); });
    document.title = name + ' | Dog grooming in ' + suburb;
    SAL.name = name; SAL.suburb = suburb;
    var of = document.getElementById('ownFull'); if (of) of.href = '../admin/index.html' + (name !== 'Paws & Co' ? '?salon=' + encodeURIComponent(name) : '');
  };
  var startSalon = (function () {
    var q = new URLSearchParams(location.search), n = q.get('salon'), sb = q.get('suburb');
    if (!n) { try { var st = JSON.parse(sessionStorage.getItem('na-salon') || 'null'); if (st) { n = st.name; sb = st.suburb; } } catch (e) {} }
    return n ? { name: n, suburb: sb } : null;
  })();
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var TIMES = ['8:30am', '10:30am', '1:00pm', '3:00pm'];
  var CLOSED = [0, 1];
  var IMG = function (id, w) { return 'https://images.unsplash.com/' + id + '?auto=format&fit=crop&w=' + (w || 600) + '&q=75'; };
  var PICKUP = IMG('photo-1789847000008-207fd9e23ed5', 600);

  var SERVICES = [
    { id: 'bath',  name: 'Bath and tidy', img: 'photo-1647002380358-fc70ed2f04e0', desc: 'Warm bath, blow dry, brush out, nails, ears, and a tidy around the face, feet and bottom.', time: 'About 1 to 1.5 hours', p: { s: 60, m: 70, l: 85, g: 100 } },
    { id: 'full',  name: 'Full groom', img: 'photo-1789846958599-f9a52b76f0da', desc: 'Everything in the bath and tidy, plus a full haircut in the style you choose. Our most loved.', time: 'About 2 to 3 hours', p: { s: 85, m: 95, l: 120, g: 145 } },
    { id: 'puppy', name: 'Puppy intro', img: 'photo-1760596687646-c60bf7abdfa9', desc: 'A gentle first visit for puppies under 6 months. Sounds, the table, the dryer, and lots of praise.', time: 'About 45 minutes', p: { s: 50, m: 50, l: 50, g: 50 } },
    { id: 'shed',  name: 'De-shed spa', img: 'photo-1581887936036-3f4f7f0b6679', desc: 'Deep conditioning bath and a thorough undercoat blow out. Less fur on your couch for weeks.', time: 'About 2 hours', p: { s: 70, m: 85, l: 105, g: 125 } }
  ];
  var SIZE_NAMES = { s: 'Small', m: 'Medium', l: 'Large', g: 'Giant' };

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function short(d) { return DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()].slice(0, 3); }
  function long(d) { return LONG[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()]; }
  function isOpen(d) { return CLOSED.indexOf(d.getDay()) === -1; }
  function taken(d, i) { return ((d.getDate() * 7 + i * 3 + d.getMonth()) % 5) === 0; }

  var toastEl = $('#toast'), toastT;
  function toast(msg) {
    if (EMBED) return;
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 2600);
  }

  /* ---------- chrome ---------- */
  var hdr = $('#hdr');
  window.addEventListener('scroll', function () { hdr.classList.toggle('scrolled', window.scrollY > 10); }, { passive: true });

  var reveals = $$('.reveal');
  if (!EMBED && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.1 });
    reveals.forEach(function (r) { io.observe(r); });
  } else reveals.forEach(function (r) { r.classList.add('in'); });

  var today = new Date();
  var tRow = $('#hours li[data-d="' + today.getDay() + '"]'); if (tRow) tRow.classList.add('today');
  (function () {
    for (var i = 1; i < 10; i++) {
      var d = addDays(today, i); if (!isOpen(d)) continue;
      for (var t = 0; t < TIMES.length; t++) if (!taken(d, t)) {
        $('#nextFree').textContent = (i === 1 ? 'Tomorrow' : LONG[d.getDay()]) + ', ' + TIMES[t]; return;
      }
    }
  })();

  $$('.faq-item').forEach(function (item) {
    var q = $('.faq-q', item);
    q.addEventListener('click', function () {
      var open = !item.classList.contains('open');
      $$('.faq-item.open').forEach(function (o) { o.classList.remove('open'); $('.faq-q', o).setAttribute('aria-expanded', 'false'); });
      if (open) { item.classList.add('open'); q.setAttribute('aria-expanded', 'true'); }
    });
  });

  /* ---------- services by size ---------- */
  var size = 'm';
  var menu = $('#menuList');
  function renderMenu(animate) {
    menu.innerHTML = SERVICES.map(function (s) {
      return '<article class="svc">' +
        '<img src="' + IMG(s.img, 300) + '" alt="" loading="lazy">' +
        '<div><h3>' + s.name + '</h3><p>' + s.desc + '</p><div class="meta">' + s.time + '</div></div>' +
        '<div class="svc-price"><b class="' + (animate ? 'flip' : '') + '">$' + s.p[size] + '</b><button class="btn btn-soft btn-sm" type="button" data-book="' + s.id + '">Book</button></div>' +
        '</article>';
    }).join('');
  }
  renderMenu(false);
  var sizes = $('#sizes'), pill = $('.pill', sizes);
  function movePill() {
    var on = $('button.on', sizes);
    pill.style.left = on.offsetLeft + 'px';
    pill.style.width = on.offsetWidth + 'px';
  }
  sizes.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    $$('button', sizes).forEach(function (x) { x.classList.toggle('on', x === b); });
    size = b.dataset.size; movePill(); renderMenu(true);
  });
  window.addEventListener('resize', movePill);
  setTimeout(movePill, 50);
  if (document.fonts) document.fonts.ready.then(movePill);

  /* ---------- phone ---------- */
  var phoneHost = $('#bookPhone');
  var phone = Phone.mount(phoneHost, { name: SAL.name, initials: 'P&C' });
  function emptyPhone() {
    phone.stop();
    $('.phone-thread', phoneHost).innerHTML = '<div class="phone-empty"><svg width="34" height="34" viewBox="0 0 24 24" fill="none"><path d="M7 17l-3 3V6a2 2 0 012-2h12a2 2 0 012 2v9a2 2 0 01-2 2z" stroke="#A08A82" stroke-width="1.6" stroke-linejoin="round"/></svg>No messages yet.<br>Book a groom to see what you’d receive.</div>';
  }
  emptyPhone();

  /* ---------- booking ---------- */
  var booker = $('#booker');
  var steps = $$('.step', booker);
  var bars = $$('.progress i', booker);
  var state;
  var listeners = [];

  $('#optService').innerHTML = SERVICES.map(function (s) {
    return '<button class="opt" type="button" data-id="' + s.id + '"><b>' + s.name + '</b><span>From $' + s.p.s + ', ' + s.time.replace('About ', '').toLowerCase() + '</span></button>';
  }).join('');

  function svcById(id) { for (var i = 0; i < SERVICES.length; i++) if (SERVICES[i].id === id) return SERVICES[i]; }

  function reset() {
    state = { service: null, addons: [], dog: '', breed: '', weeks: 6, size: '', temper: 'Relaxed', cut: 'Not sure yet', cutNote: '', breedOther: false, date: null, time: null, owner: '', mobile: '' };
    $$('.opt.on', $('#optService')).forEach(function (o) { o.classList.remove('on'); });
    $$('.opt.on', $('#optAddons')).forEach(function (o) { o.classList.remove('on'); });
    $$('.opt.on', $('#optSize')).forEach(function (o) { o.classList.remove('on'); });
    $('#dogName').value = ''; $('#dogBreed').value = ''; $('#dogBreedOther').value = ''; $('#breedOtherWrap').hidden = true; $('#cutOther').value = ''; $('#cutOther').hidden = true; $$('.opt', $('#optCut')).forEach(function (o, i) { o.classList.toggle('on', i === 0); });
    $('#ownName').value = ''; $('#ownPhone').value = '';
    $('#breedHint').textContent = 'We use the breed to remind you when the next groom is due.';
    $$('.opt', $('#optTemper')).forEach(function (o, i) { o.classList.toggle('on', i === 0); });
    $('#phoneCap').textContent = 'This is your phone. Finish booking and watch your confirmation arrive.';
    emptyPhone(); renderCal(); validate();
  }
  function go(n) {
    steps.forEach(function (s) { s.classList.toggle('active', +s.dataset.step === n); });
    bars.forEach(function (b, i) { b.classList.toggle('done', i < n - 1 || n === 5); });
    if (n === 4) renderSummary();
    var top = booker.getBoundingClientRect().top + window.scrollY - 100;
    if (Math.abs(window.scrollY - top) > 240) window.scrollTo({ top: top, behavior: 'smooth' });
  }
  function current() { return +$('.step.active', booker).dataset.step; }
  booker.addEventListener('click', function (e) {
    if (e.target.closest('[data-next]')) go(current() + 1);
    if (e.target.closest('[data-back]')) go(current() - 1);
  });
  function validate() {
    $('[data-step="1"] [data-next]', booker).disabled = !state.service;
    $('[data-step="2"] [data-next]', booker).disabled = !(state.dog && state.breed && state.size && (state.cut !== 'Other' || state.cutNote));
    $('[data-step="3"] [data-next]', booker).disabled = !(state.date && state.time);
    $('#confirmBtn').disabled = !(state.owner && state.mobile.replace(/\D/g, '').length >= 8);
  }
  function pickService(id) {
    $$('.opt', $('#optService')).forEach(function (o) { o.classList.toggle('on', o.dataset.id === id); });
    state.service = svcById(id); validate();
  }
  $('#optService').addEventListener('click', function (e) { var b = e.target.closest('.opt'); if (b) pickService(b.dataset.id); });
  $('#optAddons').addEventListener('click', function (e) {
    var b = e.target.closest('.opt'); if (!b) return;
    b.classList.toggle('on');
    state.addons = $$('.opt.on', $('#optAddons')).map(function (o) { return { name: o.dataset.name, price: +o.dataset.price }; });
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-book]'); if (!b) return;
    go(1); pickService(b.dataset.book);
    $('#book').scrollIntoView({ behavior: 'smooth' });
  });

  function pickSize(s) {
    $$('.opt', $('#optSize')).forEach(function (o) { o.classList.toggle('on', o.dataset.size === s); });
    state.size = s; validate();
  }
  $('#dogName').addEventListener('input', function (e) { state.dog = e.target.value.trim(); hint(); validate(); });
  $('#dogBreed').addEventListener('change', function (e) {
    var o = e.target.selectedOptions[0];
    state.breedOther = e.target.value === '__other';
    $('#breedOtherWrap').hidden = !state.breedOther;
    state.breed = state.breedOther ? $('#dogBreedOther').value.trim() : (e.target.value ? o.textContent : '');
    if (state.breedOther) $('#dogBreedOther').focus();
    state.weeks = o && o.dataset.w ? +o.dataset.w : 6;
    if (o && o.dataset.s && !state.size) pickSize(o.dataset.s);
    hint(); validate();
  });
  $('#dogBreedOther').addEventListener('input', function (e) { state.breed = e.target.value.trim(); hint(); validate(); });
  $('#optCut').addEventListener('click', function (e) {
    var b = e.target.closest('.opt'); if (!b) return;
    $$('.opt', $('#optCut')).forEach(function (o) { o.classList.toggle('on', o === b); });
    state.cut = b.dataset.cut;
    $('#cutOther').hidden = state.cut !== 'Other';
    if (state.cut === 'Other') $('#cutOther').focus();
    validate();
  });
  $('#cutOther').addEventListener('input', function (e) { state.cutNote = e.target.value.trim(); validate(); });
  $('#optSize').addEventListener('click', function (e) { var b = e.target.closest('.opt'); if (b) pickSize(b.dataset.size); });
  $('#optTemper').addEventListener('click', function (e) {
    var b = e.target.closest('.opt'); if (!b) return;
    $$('.opt', $('#optTemper')).forEach(function (o) { o.classList.toggle('on', o === b); });
    state.temper = $('b', b).textContent;
  });
  function breedShort() { return state.breedOther ? state.breed : state.breed.replace(/ \(.*\)/, '').replace(/ or .*/, ''); }
  function hint() {
    if (!state.breed) return;
    var who = state.dog ? esc(state.dog) : 'your dog';
    $('#breedHint').innerHTML = state.breedOther ? 'We’ll work out the best time between grooms for ' + who + ' and text you when they’re due.' : breedShort() + 's usually need a groom every <b>' + state.weeks + ' weeks</b>. We’ll text you when ' + who + ' is due.';
  }

  function renderCal() {
    var cal = $('#cal'); cal.innerHTML = '';
    ['M', 'T', 'W', 'T', 'F', 'S', 'S'].forEach(function (d) { cal.insertAdjacentHTML('beforeend', '<div class="cal-dow">' + d + '</div>'); });
    var start = addDays(today, 1);
    var lead = (start.getDay() + 6) % 7;
    for (var i = 0; i < lead; i++) cal.insertAdjacentHTML('beforeend', '<span></span>');
    for (var k = 0; k < 14; k++) {
      var d = addDays(start, k);
      var b = document.createElement('button');
      b.className = 'cal-day'; b.type = 'button';
      b.innerHTML = d.getDate() + '<small>' + MONTHS[d.getMonth()].slice(0, 3) + '</small>';
      b.dataset.iso = d.toISOString();
      if (!isOpen(d)) b.disabled = true;
      cal.appendChild(b);
    }
    var endM = addDays(start, 13).getMonth();
    $('#calMonth').textContent = MONTHS[start.getMonth()] + (endM !== start.getMonth() ? ' to ' + MONTHS[endM] : '');
    $('#slots').innerHTML = '<span class="hint">Choose a day to see free times.</span>';
  }
  $('#cal').addEventListener('click', function (e) {
    var b = e.target.closest('.cal-day'); if (!b || b.disabled) return;
    $$('.cal-day', $('#cal')).forEach(function (x) { x.classList.toggle('on', x === b); });
    state.date = new Date(b.dataset.iso); state.time = null;
    var slots = $('#slots'); slots.innerHTML = '';
    TIMES.forEach(function (t, i) {
      var s = document.createElement('button');
      s.className = 'opt'; s.type = 'button'; s.textContent = t;
      if (taken(state.date, i)) s.disabled = true;
      slots.appendChild(s);
    });
    validate();
  });
  $('#slots').addEventListener('click', function (e) {
    var b = e.target.closest('.opt'); if (!b || b.disabled) return;
    $$('.opt', $('#slots')).forEach(function (x) { x.classList.toggle('on', x === b); });
    state.time = b.textContent; validate();
  });

  $('#ownName').addEventListener('input', function (e) { state.owner = e.target.value.trim(); validate(); });
  $('#ownPhone').addEventListener('input', function (e) { state.mobile = e.target.value; validate(); });

  function basePrice() { return state.service.p[state.size || 'm']; }
  function total() { return basePrice() + state.addons.reduce(function (a, x) { return a + x.price; }, 0); }
  function renderSummary() {
    var rows = [
      ['Service', state.service.name + ', ' + SIZE_NAMES[state.size].toLowerCase() + ' dog'],
      ['Add ons', state.addons.length ? state.addons.map(function (a) { return a.name; }).join(', ') : 'None'],
      ['Dog', esc(state.dog) + ', ' + esc(state.breed)],
      ['Cut', state.cut === 'Other' ? esc(state.cutNote) : state.cut],
      ['When', long(state.date) + ', ' + state.time],
      ['Total, pay on pickup', '$' + total()]
    ];
    $('#summary').innerHTML = rows.map(function (r) { return '<div><span>' + r[0] + '</span><b>' + r[1] + '</b></div>'; }).join('');
  }

  var ICON = {
    msg: '<svg viewBox="0 0 24 24" fill="none"><path d="M7 17l-3 3V6a2 2 0 012-2h12a2 2 0 012 2v9a2 2 0 01-2 2z" stroke="#B5705C" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none"><path d="M12 3a6 6 0 00-6 6v3.5L4.5 16h15L18 12.5V9a6 6 0 00-6-6zM10 19a2 2 0 004 0" stroke="#B5705C" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    cam: '<svg viewBox="0 0 24 24" fill="none"><rect x="3.5" y="7" width="17" height="12.5" rx="3" stroke="#B5705C" stroke-width="1.8"/><circle cx="12" cy="13.2" r="3.2" stroke="#B5705C" stroke-width="1.8"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none"><path d="M12 4l2.5 5 5.5.8-4 3.9 1 5.5L12 16.6 7 19.2l1-5.5-4-3.9 5.5-.8z" stroke="#B5705C" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none"><rect x="3.5" y="5" width="17" height="15.5" rx="3.5" stroke="#B5705C" stroke-width="1.8"/><path d="M3.5 10h17" stroke="#B5705C" stroke-width="1.8"/></svg>'
  };

  $('#confirmBtn').addEventListener('click', function () {
    var dog = esc(state.dog), owner = esc(state.owner);
    var appt = state.date, dayBefore = addDays(appt, -1), rebook = addDays(appt, state.weeks * 7 - 3);
    var last3 = state.mobile.replace(/\D/g, '').slice(-3);
    var booking = {
      dog: state.dog, owner: state.owner, breed: state.breed, size: SIZE_NAMES[state.size], service: state.service.name,
      time: state.time, date: appt, total: total(), temper: state.temper, addons: state.addons.map(function (a) { return a.name; }),
      schedule: [
        { icon: 'msg', title: 'Booking confirmation', when: 'Sent just now', text: 'Hi ' + state.owner + ', ' + state.dog + ' is booked in for a ' + state.service.name + ' on ' + short(appt) + ' at ' + state.time + '. See you then!' },
        { icon: 'bell', title: 'Day-before reminder', when: long(dayBefore) + ', 10:00am', text: 'Just a reminder ' + state.dog + '’s groom is tomorrow at ' + state.time + '. Tap to confirm or reschedule.' },
        { icon: 'cam', title: 'Ready-for-pickup photo', when: long(appt) + ', when you tap ready', text: state.dog + ' is all done and looking gorgeous. Ready for pickup whenever you are!' },
        { icon: 'star', title: 'Google review request', when: long(appt) + ', 1 hour after pickup', text: 'Thanks for bringing ' + state.dog + ' in today! How did we go?' },
        { icon: 'cal', title: 'Rebooking reminder', when: long(rebook), text: 'It’s been ' + state.weeks + ' weeks since ' + state.dog + '’s last groom. Want the same time?' }
      ]
    };

    $('#doneTitle').textContent = state.dog + ' is booked in!';
    $('#doneSub').textContent = state.service.name + ', ' + long(appt) + ' at ' + state.time + '. $' + total() + ' on pickup.';
    var items = [
      [ICON.msg, 'Confirmation text', 'Sent <em>just now</em> to your mobile ending ' + last3],
      [ICON.bell, 'Reminder with one-tap confirm', '<em>' + long(dayBefore) + ', 10:00am</em>'],
      [ICON.cam, 'Ready-for-pickup photo', '<em>' + long(appt) + '</em>, the moment ' + dog + ' is finished'],
      [ICON.star, 'Quick review request', '<em>About an hour after pickup</em>'],
      [ICON.cal, 'Rebooking reminder', '<em>' + long(rebook) + '</em>. ' + (state.breedOther ? 'Timed to ' + esc(state.dog) + '’s coat' : breedShort() + 's are due every ' + state.weeks + ' weeks')]
    ];
    $('#nextList').innerHTML = items.map(function (it) { return '<li><span class="dot">' + it[0] + '</span><div><b>' + it[1] + '</b><span>' + it[2] + '</span></div></li>'; }).join('');
    go(5);
    $('#phoneCap').textContent = 'Fast forwarding through ' + state.dog + '’s visit so you can see every text you’d get.';

    var svc = state.service.name, when = short(appt) + ' at ' + state.time, time = state.time, weeks = state.weeks, dogRaw = state.dog;
    phone.run(async function (p) {
      p.clear(); p.time('Just now');
      await p.say('Hi ' + owner + ', ' + dog + ' is booked in for a <b>' + esc(svc) + '</b> on <b>' + when + '</b>. See you then! 🐾');
      await p.wait(2600);
      await p.notify(SAL.name, 'Reminder: ' + dogRaw + '’s groom is tomorrow at ' + time + '.');
      p.time(short(dayBefore) + ', 10:00 am');
      await p.say('Hi ' + owner + ', just a reminder ' + dog + '’s groom is <b>tomorrow at ' + time + '</b>.', { chips: ['Confirm', 'Reschedule'] });
      await p.wait(1400); await p.reply('Confirm');
      await p.say('Perfect, see you both tomorrow!', { typingMs: 600 });
      await p.wait(2200);
      p.time(short(appt) + ', on pickup');
      await p.photo(PICKUP, dog + ' after the groom');
      await p.say(dog + ' is all done and looking gorgeous. Ready for pickup whenever you are!');
      await p.wait(2400);
      p.time(short(appt) + ', an hour later');
      await p.say('Thanks for bringing ' + dog + ' in today! How did we go? Tap to leave a quick Google review.', { chips: ['Leave a review'] });
      await p.wait(2400);
      await p.notify(SAL.name, dogRaw + ' is due for a groom. Same time as last visit?');
      p.time(weeks + ' weeks later');
      await p.say('Hi ' + owner + ', it’s been ' + weeks + ' weeks since ' + dog + '’s last groom, so ' + dog + ' is just about due. Want the same time?', { chips: ['Book it', 'Other times'] });
      $('#phoneCap').textContent = 'That’s every automatic text, from booking to rebooking.';
    });

    // loyalty card follows the dog that was just booked
    $('#csName').textContent = state.dog + '’s card';
    listeners.forEach(function (fn) { fn(booking); });
  });
  $('#againBtn').addEventListener('click', function () { reset(); go(1); });
  reset();

  /* ---------- missed call ---------- */
  function missedCall() {
    var target = $('.book-phone');
    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    $('#phoneCap').textContent = 'You rang while the groomer had clippers in hand. Here’s what happens next.';
    phone.run(async function (p) {
      p.clear();
      await p.wait(900);
      p.time('Today, missed call');
      await p.say('Hi, sorry we missed your call! We’re mid-groom right now. Book online any time, or reply and we’ll call you back within the hour.', { typingMs: 1100, chips: ['Book online', 'Call me back'] });
      await p.wait(2200); await p.reply('Call me back');
      await p.say('No worries! We’ll ring you before 12. 🐾', { typingMs: 700 });
      $('#phoneCap').textContent = 'Missed calls get a text within seconds, so callers don’t ring the next groomer.';
    });
  }
  [$('#hdrPhone'), $('#callBtn')].forEach(function (el) {
    el.addEventListener('click', function (e) { e.preventDefault(); missedCall(); toast('Calling ' + SAL.name + '... no answer, they’re mid-groom'); });
  });

  /* ---------- loyalty card ---------- */
  var stampsEl = $('#stamps'), stamps = 3;
  var PAW = '<svg viewBox="0 0 24 24" style="color:#FFF1E8"><use href="#paw"/></svg>';
  function renderStamps() {
    var html = '';
    for (var i = 1; i <= 6; i++) {
      if (i === 6) html += '<span class="stamp free' + (stamps >= 6 ? ' on' : '') + '">Free<br>groom</span>';
      else html += '<span class="stamp' + (i <= stamps ? ' on' : '') + '">' + PAW + '</span>';
    }
    stampsEl.innerHTML = html;
    var left = 6 - stamps;
    $('#csLeft').textContent = left > 0 ? left + (left === 1 ? ' more visit' : ' more visits') + ' to a free groom' : 'Free groom unlocked! We’ve texted you.';
    $('#stampBtn').textContent = stamps >= 6 ? 'Start a new card' : 'Add a visit';
  }
  renderStamps();
  $('#stampBtn').addEventListener('click', function () {
    if (stamps >= 6) stamps = 0; else stamps++;
    renderStamps();
    if (stamps === 6) toast('Free groom unlocked. A text is on its way!');
  });

  /* ---------- gallery lightbox ---------- */
  var lb = $('#lightbox');
  $('#galleryGrid').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    $('#lbImg').src = $('img', b).src.replace(/w=\d+/, 'w=1400');
    $('#lbImg').alt = $('img', b).alt;
    $('#lbCap').textContent = b.dataset.cap;
    lb.classList.add('open');
  });
  lb.addEventListener('click', function (e) { if (e.target === lb || e.target.closest('.lb-close')) lb.classList.remove('open'); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') lb.classList.remove('open'); });

  /* ---------- reviews carousel ---------- */
  var track = $('#rvTrack');
  $('#rvNext').addEventListener('click', function () { track.scrollBy({ left: 400, behavior: 'smooth' }); });
  $('#rvPrev').addEventListener('click', function () { track.scrollBy({ left: -400, behavior: 'smooth' }); });

  /* ---------- gift card ---------- */
  var gc = $('#gc');
  $('#amts').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    $$('button', $('#amts')).forEach(function (x) { x.classList.toggle('on', x === b); });
    $('#gcAmt').textContent = '$' + b.dataset.a;
  });
  $('#gcTo').addEventListener('input', function (e) { $('#gcToOut').textContent = e.target.value || 'someone special'; });
  $('#gcFrom').addEventListener('input', function (e) { $('#gcFromOut').textContent = e.target.value || 'you'; });
  $('#themes').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    $$('button', $('#themes')).forEach(function (x) { x.classList.toggle('on', x === b); });
    gc.style.background = b.dataset.bg; gc.style.setProperty('--gc-accent', b.dataset.ac);
  });
  $('#gcBuy').addEventListener('click', function () { toast('In the real site this goes to a secure checkout, then emails the card.'); });

  /* ---------- API for the guide and owner admin ---------- */
  window.Paws = {
    toast: toast,
    onBooked: function (fn) { listeners.push(fn); },
    missedCall: missedCall,
    setHeadline: function (t) { $('#heroTitle').textContent = t; },
    setHeroPhoto: function (id) { $('#heroImg').src = IMG(id, 1000); },
    setFullPrice: function (m) {
      var full = svcById('full'); var ratio = m / 95;
      full.p = { s: Math.round(85 * ratio), m: m, l: Math.round(120 * ratio), g: Math.round(145 * ratio) };
      renderMenu(true);
    },
    setBrand: function (c) { document.documentElement.style.setProperty('--cta', c); },
    setHoliday: function (on) { $('#holiday').classList.toggle('show', on); },
    goBooking: function () { $('#book').scrollIntoView({ behavior: 'smooth' }); },
    salon: function () { return SAL.name; }
  };
  if (startSalon) window.renameSalon(startSalon.name, startSalon.suburb);
})();
