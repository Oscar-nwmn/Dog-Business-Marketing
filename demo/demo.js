/* Paws & Co example site: a booking flow that works end to end in the browser,
   then plays every automatic text the client would receive. Nothing is sent. */
(function () {
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var TIMES = ['8:30am', '10:30am', '1:00pm', '3:00pm'];
  var CLOSED = [0, 1];
  var PICKUP = 'https://images.unsplash.com/photo-1789847000008-207fd9e23ed5?auto=format&fit=crop&w=600&q=80';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function short(d) { return DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()].slice(0, 3); }
  function long(d) { return LONG[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()]; }
  function isOpen(d) { return CLOSED.indexOf(d.getDay()) === -1; }
  // a stable pretend calendar: some slots are taken, the same ones every visit
  function taken(d, i) { return ((d.getDate() * 7 + i * 3 + d.getMonth()) % 5) === 0; }

  /* ---- page chrome ---- */
  var nav = $('#pcNav');
  window.addEventListener('scroll', function () { nav.classList.toggle('scrolled', window.scrollY > 10); }, { passive: true });

  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    reveals.forEach(function (r) { io.observe(r); });
  } else reveals.forEach(function (r) { r.classList.add('in'); });

  var today = new Date();
  var todayRow = $('#hours li[data-d="' + today.getDay() + '"]');
  if (todayRow) todayRow.classList.add('today');

  (function nextFree() {
    for (var i = 1; i < 10; i++) {
      var d = addDays(today, i);
      if (!isOpen(d)) continue;
      for (var t = 0; t < TIMES.length; t++) {
        if (!taken(d, t)) {
          $('#nextFree').textContent = 'Next free: ' + (i === 1 ? 'tomorrow' : LONG[d.getDay()]) + ', ' + TIMES[t];
          return;
        }
      }
    }
  })();

  /* ---- phone ---- */
  var phoneHost = $('#bookPhone');
  var phone = Phone.mount(phoneHost, { name: 'Paws & Co', initials: 'P&C' });
  function emptyPhone() {
    phone.stop();
    $('.phone-thread', phoneHost).innerHTML =
      '<div class="phone-empty"><svg width="34" height="34" viewBox="0 0 24 24" fill="none"><path d="M7 17l-3 3V6a2 2 0 012-2h12a2 2 0 012 2v9a2 2 0 01-2 2z" stroke="#8A979F" stroke-width="1.6" stroke-linejoin="round"/></svg>No messages yet.<br>Book a groom to see what you’d receive.</div>';
  }
  emptyPhone();

  /* ---- booking ---- */
  var booker = $('#booker');
  var steps = $$('.step', booker);
  var bars = $$('.progress i', booker);
  var state = {};

  function reset() {
    state = { service: null, addons: [], dog: '', breed: '', weeks: 6, temper: 'Relaxed', date: null, time: null, owner: '', mobile: '' };
    $$('.opt.on', $('#optService')).forEach(function (o) { o.classList.remove('on'); });
    $$('.opt.on', $('#optAddons')).forEach(function (o) { o.classList.remove('on'); });
    $('#dogName').value = ''; $('#dogBreed').value = '';
    $('#ownName').value = ''; $('#ownPhone').value = '';
    $('#breedHint').textContent = 'We use the breed to remind you when the next groom is due.';
    $$('.opt', $('#optTemper')).forEach(function (o, i) { o.classList.toggle('on', i === 0); });
    $('#phoneCap').textContent = 'This is your phone. Finish booking and watch your confirmation arrive.';
    emptyPhone();
    renderCal();
    validate();
  }

  function go(n) {
    steps.forEach(function (s) { s.classList.toggle('active', +s.dataset.step === n); });
    bars.forEach(function (b, i) { b.classList.toggle('done', i < n - 1 || n === 5); });
    if (n === 4) renderSummary();
    var top = booker.getBoundingClientRect().top + window.scrollY - 100;
    if (Math.abs(window.scrollY - top) > 200) window.scrollTo({ top: top, behavior: 'smooth' });
  }

  function current() { return +$('.step.active', booker).dataset.step; }

  booker.addEventListener('click', function (e) {
    if (e.target.closest('[data-next]')) go(current() + 1);
    if (e.target.closest('[data-back]')) go(current() - 1);
  });

  function validate() {
    var s1 = !!state.service;
    var s2 = state.dog.length > 0 && !!state.breed;
    var s3 = !!state.date && !!state.time;
    var digits = state.mobile.replace(/\D/g, '');
    var s4 = state.owner.length > 0 && digits.length >= 8;
    $('[data-step="1"] [data-next]', booker).disabled = !s1;
    $('[data-step="2"] [data-next]', booker).disabled = !s2;
    $('[data-step="3"] [data-next]', booker).disabled = !s3;
    $('#confirmBtn').disabled = !s4;
  }

  // step 1
  function pickService(btn) {
    $$('.opt', $('#optService')).forEach(function (o) { o.classList.toggle('on', o === btn); });
    state.service = { id: btn.dataset.id, name: btn.dataset.name.replace('&amp;', '&'), price: +btn.dataset.price };
    validate();
  }
  $('#optService').addEventListener('click', function (e) { var b = e.target.closest('.opt'); if (b) pickService(b); });
  $('#optAddons').addEventListener('click', function (e) {
    var b = e.target.closest('.opt'); if (!b) return;
    b.classList.toggle('on');
    state.addons = $$('.opt.on', $('#optAddons')).map(function (o) { return { name: o.dataset.name, price: +o.dataset.price }; });
  });
  $$('[data-book]').forEach(function (b) {
    b.addEventListener('click', function () {
      go(1);
      var opt = $('#optService .opt[data-id="' + b.dataset.book + '"]');
      if (opt) pickService(opt);
      $('#book').scrollIntoView({ behavior: 'smooth' });
    });
  });

  // step 2
  $('#dogName').addEventListener('input', function (e) { state.dog = e.target.value.trim(); hint(); validate(); });
  $('#dogBreed').addEventListener('change', function (e) {
    var o = e.target.selectedOptions[0];
    state.breed = e.target.value ? o.textContent : '';
    state.weeks = o && o.dataset.w ? +o.dataset.w : 6;
    hint(); validate();
  });
  $('#optTemper').addEventListener('click', function (e) {
    var b = e.target.closest('.opt'); if (!b) return;
    $$('.opt', $('#optTemper')).forEach(function (o) { o.classList.toggle('on', o === b); });
    state.temper = $('b', b).textContent;
  });
  function hint() {
    if (!state.breed) return;
    var who = state.dog ? esc(state.dog) : 'your dog';
    $('#breedHint').innerHTML = state.breed.replace(/ \(.*\)/, '') + 's usually need a groom every <b>' + state.weeks + ' weeks</b>. We’ll text you when ' + who + ' is due.';
  }

  // step 3
  function renderCal() {
    var cal = $('#cal');
    cal.innerHTML = '';
    ['M', 'T', 'W', 'T', 'F', 'S', 'S'].forEach(function (d) { cal.insertAdjacentHTML('beforeend', '<div class="cal-dow">' + d + '</div>'); });
    var start = addDays(today, 1);
    var lead = (start.getDay() + 6) % 7;
    for (var i = 0; i < lead; i++) cal.insertAdjacentHTML('beforeend', '<span></span>');
    for (var k = 0; k < 14; k++) {
      var d = addDays(start, k);
      var b = document.createElement('button');
      b.className = 'cal-day';
      b.type = 'button';
      b.innerHTML = d.getDate() + '<small>' + MONTHS[d.getMonth()].slice(0, 3) + '</small>';
      b.dataset.iso = d.toISOString();
      if (!isOpen(d)) b.disabled = true;
      cal.appendChild(b);
    }
    $('#calMonth').textContent = MONTHS[start.getMonth()] + (addDays(start, 13).getMonth() !== start.getMonth() ? ' to ' + MONTHS[addDays(start, 13).getMonth()] : '');
    state.date = null; state.time = null;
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
    state.time = b.textContent;
    validate();
  });

  // step 4
  $('#ownName').addEventListener('input', function (e) { state.owner = e.target.value.trim(); validate(); });
  $('#ownPhone').addEventListener('input', function (e) { state.mobile = e.target.value; validate(); });

  function total() {
    return state.service.price + state.addons.reduce(function (a, x) { return a + x.price; }, 0);
  }
  function renderSummary() {
    var rows = [
      ['Service', state.service.name],
      ['Add ons', state.addons.length ? state.addons.map(function (a) { return a.name; }).join(', ') : 'None'],
      ['Dog', esc(state.dog) + ', ' + state.breed],
      ['When', long(state.date) + ', ' + state.time],
      ['Total, pay on pickup', '$' + total()]
    ];
    $('#summary').innerHTML = rows.map(function (r) { return '<div><span>' + r[0] + '</span><b>' + r[1] + '</b></div>'; }).join('');
  }

  // confirm
  var ICONS = {
    msg: '<svg viewBox="0 0 24 24" fill="none"><path d="M7 17l-3 3V6a2 2 0 012-2h12a2 2 0 012 2v9a2 2 0 01-2 2z" stroke="#3F6A7A" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none"><path d="M12 3a6 6 0 00-6 6v3.5L4.5 16h15L18 12.5V9a6 6 0 00-6-6zM10 19a2 2 0 004 0" stroke="#3F6A7A" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    cam: '<svg viewBox="0 0 24 24" fill="none"><rect x="3.5" y="7" width="17" height="12.5" rx="3" stroke="#3F6A7A" stroke-width="1.8"/><circle cx="12" cy="13.2" r="3.2" stroke="#3F6A7A" stroke-width="1.8"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none"><path d="M12 4l2.5 5 5.5.8-4 3.9 1 5.5L12 16.6 7 19.2l1-5.5-4-3.9 5.5-.8z" stroke="#3F6A7A" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none"><rect x="3.5" y="5" width="17" height="15.5" rx="3.5" stroke="#3F6A7A" stroke-width="1.8"/><path d="M3.5 10h17" stroke="#3F6A7A" stroke-width="1.8"/></svg>'
  };

  $('#confirmBtn').addEventListener('click', function () {
    var dog = esc(state.dog), owner = esc(state.owner);
    var appt = state.date;
    var dayBefore = addDays(appt, -1);
    var rebook = addDays(appt, state.weeks * 7 - 3);
    var last3 = state.mobile.replace(/\D/g, '').slice(-3);

    $('#doneTitle').textContent = state.dog + ' is booked in!';
    $('#doneSub').textContent = state.service.name + ', ' + long(appt) + ' at ' + state.time + '. $' + total() + ' on pickup.';

    var items = [
      [ICONS.msg, 'Confirmation text', 'Sent <em>just now</em> to your mobile ending ' + last3],
      [ICONS.bell, 'Reminder with one-tap confirm', '<em>' + long(dayBefore) + ', 10:00am</em>'],
      [ICONS.cam, 'Ready for pickup photo', '<em>' + long(appt) + '</em>, the moment ' + dog + ' is finished'],
      [ICONS.star, 'Quick review request', '<em>About an hour after pickup</em>'],
      [ICONS.cal, 'Rebooking reminder', '<em>' + long(rebook) + '</em>. ' + state.breed.replace(/ \(.*\)/, '') + 's are due every ' + state.weeks + ' weeks']
    ];
    $('#nextList').innerHTML = items.map(function (it) {
      return '<li><span class="dot">' + it[0] + '</span><div><b>' + it[1] + '</b><span>' + it[2] + '</span></div></li>';
    }).join('');

    go(5);
    $('#phoneCap').textContent = 'Fast forwarding through ' + state.dog + '’s visit so you can see every text you’d get.';

    var svc = state.service.name, when = short(appt) + ' at ' + state.time, time = state.time, weeks = state.weeks;
    phone.run(async function (p) {
      p.clear();
      p.time('Just now');
      await p.say('Hi ' + owner + ', ' + dog + ' is booked in for a <b>' + esc(svc) + '</b> on <b>' + when + '</b>. See you then! 🐾');
      await p.wait(2600);

      await p.notify('Paws & Co', 'Reminder: ' + state.dog + '’s groom is tomorrow at ' + time + '.');
      p.time(short(dayBefore) + ', 10:00 am');
      await p.say('Hi ' + owner + ', just a reminder ' + dog + '’s groom is <b>tomorrow at ' + time + '</b>.', { chips: ['Confirm', 'Reschedule'] });
      await p.wait(1400);
      await p.reply('Confirm');
      await p.say('Perfect, see you both tomorrow!', { typingMs: 600 });
      await p.wait(2200);

      p.time(short(appt) + ', on pickup');
      await p.photo(PICKUP, dog + ' after the groom');
      await p.say(dog + ' is all done and looking gorgeous. Ready for pickup whenever you are!');
      await p.wait(2600);

      await p.notify('Paws & Co', state.dog + ' is due for a groom. Same time as last visit?');
      p.time(weeks + ' weeks later');
      await p.say('Hi ' + owner + ', it’s been ' + weeks + ' weeks since ' + dog + '’s last groom, so ' + dog + ' is just about due. Want the same time?', { chips: ['Book it', 'Other times'] });
      $('#phoneCap').textContent = 'That’s every automatic text, from booking to rebooking. Your salon could send these too.';
    });
  });

  $('#againBtn').addEventListener('click', function () { reset(); go(1); });

  reset();
})();
