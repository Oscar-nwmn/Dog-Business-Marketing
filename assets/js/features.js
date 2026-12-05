/* Features tour: seven live demos, each driving its own phone. */
(function () {
  var PICKUP = 'https://images.unsplash.com/photo-1789847000008-207fd9e23ed5?auto=format&fit=crop&w=600&q=80';
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function $(id) { return document.getElementById(id); }
  function fmt(d) { return DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()]; }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  // a chip choice that the visitor can make, or that makes itself after a pause
  function choice(defaultVal, ms) {
    var resolve;
    var picked = new Promise(function (r) { resolve = r; });
    return {
      onChip: function (c) { resolve(c); },
      wait: function (p) { return Promise.race([picked, p.wait(ms || 2600).then(function () { return defaultVal; })]); }
    };
  }

  function flash(row) {
    if (!row) return;
    row.classList.add('flash');
    setTimeout(function () { row.classList.remove('flash'); }, 1200);
  }

  function setStatus(el, text, cls) {
    el.textContent = text;
    el.className = 'status ' + (cls || '');
  }

  function singleSelect(group, onChange) {
    group.addEventListener('click', function (e) {
      var b = e.target.closest('.choice');
      if (!b) return;
      group.querySelectorAll('.choice').forEach(function (c) { c.classList.toggle('on', c === b); });
      if (onChange) onChange(b);
    });
  }

  // mount a phone and run its intro the first time it scrolls into view
  function lazyPhone(hostId, intro) {
    var host = $(hostId);
    var phone = Phone.mount(host, { name: 'Paws & Co', initials: 'P&C' });
    var done = false;
    var io = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting && !done) { done = true; phone.run(intro); io.disconnect(); }
    }, { threshold: 0.35 });
    io.observe(host);
    return phone;
  }

  /* ---------- 1. Booking ---------- */
  (function () {
    var dayRow = $('bkDay');
    var start = addDays(new Date(), 1);
    for (var i = 0; i < 5; i++) {
      var d = addDays(start, i);
      var b = document.createElement('button');
      b.className = 'choice' + (i === 1 ? ' on' : '');
      b.innerHTML = DAYS[d.getDay()] + '<small>' + d.getDate() + ' ' + MONTHS[d.getMonth()] + '</small>';
      b.dataset.v = fmt(d);
      dayRow.appendChild(b);
    }
    [$('bkService'), dayRow, $('bkTime')].forEach(function (g) { singleSelect(g); });

    function sel(id) { return $(id).querySelector('.choice.on'); }

    function script(p) {
      var svc = sel('bkService'), day = sel('bkDay'), time = sel('bkTime');
      return (async function () {
        p.clear();
        p.time('Just now');
        await p.say('Hi Sarah, Bella is booked in for a <b>' + svc.dataset.v + '</b> on <b>' + day.dataset.v + ' at ' + time.textContent + '</b>. $' + svc.dataset.p + ', pay on pickup.');
        await p.say('Add anything for Bella?', { chips: ['Nail trim +$15', 'Teeth clean +$20'] });
      })();
    }

    var phone = lazyPhone('phoneBooking', script);
    $('bkGo').addEventListener('click', function () { phone.run(script); });
  })();

  /* ---------- 2. Rebooking ---------- */
  (function () {
    var name = $('rbName'), breed = $('rbBreed'), weeks = $('rbWeeks'), out = $('rbWeeksOut');

    function fill() {
      var pct = (weeks.value - weeks.min) / (weeks.max - weeks.min) * 100;
      weeks.style.setProperty('--fill', pct + '%');
    }
    function update() {
      var w = +weeks.value;
      out.textContent = w + (w === 1 ? ' week' : ' weeks');
      fill();
      var today = new Date();
      var due = addDays(today, w * 7);
      var sent = addDays(due, -3);
      $('tl0').textContent = 'Today';
      $('tl1').textContent = fmt(sent);
      $('tl2').textContent = fmt(due);
    }
    breed.addEventListener('change', function () { weeks.value = breed.value; update(); });
    weeks.addEventListener('input', update);
    update();

    function dogName() { return esc((name.value || 'Bella').trim() || 'Bella'); }

    function script(p) {
      var n = dogName(), w = +weeks.value;
      var slot = fmt(addDays(new Date(), w * 7)).replace(/^\w+ /, 'Sat ');
      return (async function () {
        p.clear();
        await p.wait(250);
        await p.notify('Paws & Co', n + ' is due for a groom. Want the usual time?');
        p.time(w + ' weeks after last groom');
        var c = choice('Book it', 2600);
        await p.say('Hi Sarah, it’s been ' + w + ' weeks since ' + n + '’s last groom, so ' + n + ' is just about due. Same time as last visit, Saturday 10:30am?', {
          chips: ['Book it', 'Other times'], onChip: c.onChip
        });
        var picked = await c.wait(p);
        await p.reply(picked);
        if (picked === 'Book it') {
          await p.say(n + ' is booked in. See you soon! ✨', { typingMs: 700 });
        } else {
          await p.say('No problem. Here are the next free times:', { typingMs: 700, chips: ['Fri 2:00pm', 'Sat 8:30am', 'Sat 1:00pm'] });
        }
      })();
    }
    var phone = lazyPhone('phoneRebook', script);
    $('rbGo').addEventListener('click', function () { phone.run(script); });
  })();

  /* ---------- 3. Day before confirm ---------- */
  (function () {
    var status = $('cfStatus'), row = $('cfBella');

    function script(p) {
      return (async function () {
        p.clear();
        setStatus(status, 'Waiting', 'warn');
        await p.wait(250);
        await p.notify('Paws & Co', 'Reminder: Bella’s groom is tomorrow at 10:30am.');
        p.time('Yesterday 10:00 am');
        var c = choice('Confirm', 6000);
        await p.say('Hi Sarah, just a reminder that Bella’s full groom is <b>tomorrow at 10:30am</b>. Can you make it?', {
          chips: ['Confirm', 'Reschedule'], onChip: c.onChip
        });
        var picked = await c.wait(p);
        await p.reply(picked);
        if (picked === 'Confirm') {
          setStatus(status, 'Confirmed', 'ok'); flash(row);
          await p.say('Perfect, see you and Bella tomorrow!', { typingMs: 700 });
        } else {
          setStatus(status, 'Rescheduling', 'open'); flash(row);
          await p.say('All good. Here are some other times this week:', { typingMs: 700, chips: ['Thu 1:00pm', 'Fri 8:30am'] });
        }
      })();
    }
    var phone = lazyPhone('phoneConfirm', script);
    $('cfReset').addEventListener('click', function () { phone.run(script); });
  })();

  /* ---------- 4. Pickup photo ---------- */
  (function () {
    var status = $('phStatus'), btn = $('phGo');

    function intro(p) {
      return (async function () {
        p.clear();
        setStatus(status, 'In progress', 'warn');
        p.time('Today 9:00 am');
        await p.say('Morning Sarah! Just confirming Bella’s full groom today at 10:30am.', { typing: false });
        await p.reply('See you then!');
      })();
    }
    function send(p) {
      return (async function () {
        setStatus(status, 'Ready', 'ok');
        p.time('12:40 pm');
        await p.photo(PICKUP, 'Bella after her groom');
        await p.say('Bella is all done and looking gorgeous. Ready for pickup whenever you are!');
        await p.wait(900);
        await p.reply('Omg she looks amazing!! On my way 😍');
        btn.textContent = 'Replay';
      })();
    }
    var phone = lazyPhone('phonePhoto', intro);
    btn.addEventListener('click', function () {
      if (btn.textContent.trim() === 'Replay') {
        btn.innerHTML = btn.dataset.html;
        phone.run(intro);
      } else {
        phone.run(send);
      }
    });
    btn.dataset.html = btn.innerHTML;
  })();

  /* ---------- 5. Missed call ---------- */
  (function () {
    function intro(p) {
      return (async function () {
        p.clear();
        p.time('Tuesday 11:02 am');
      })();
    }
    function script(p) {
      return (async function () {
        p.clear();
        await p.call(2600);
        p.time('Tuesday 11:02 am');
        var c = choice('Book online', 3200);
        await p.say('Hi, sorry we missed your call! We’re mid-groom right now. You can book online and pick any free time, or we can call you back within the hour.', {
          typingMs: 1000, chips: ['Book online', 'Call me back'], onChip: c.onChip
        });
        var picked = await c.wait(p);
        await p.reply(picked);
        if (picked === 'Book online') {
          await p.say('Here are this week’s free times. Tap one to grab it:', { typingMs: 700, chips: ['Wed 9:00am', 'Thu 1:00pm', 'Sat 3:00pm'] });
        } else {
          await p.say('Done! We’ll ring you before 12. Talk soon.', { typingMs: 700 });
        }
      })();
    }
    var phone = lazyPhone('phoneMissed', intro);
    $('msGo').addEventListener('click', function () { phone.run(script); });
  })();

  /* ---------- 6. Reviews ---------- */
  (function () {
    var BASE_AVG = 4.7, BASE_COUNT = 38;
    var total = BASE_AVG * BASE_COUNT, count = BASE_COUNT;

    function show() {
      $('rvAvg').textContent = (total / count).toFixed(1);
      $('rvCount').textContent = count;
    }

    function script(p) {
      return (async function () {
        p.clear();
        total = BASE_AVG * BASE_COUNT; count = BASE_COUNT; show();
        p.time('Today 2:00 pm');
        var resolve;
        var rated = new Promise(function (r) { resolve = r; });
        await p.say('Thanks for bringing Bella in today! How did we go?', { rating: true, onRate: function (n) { resolve(n); } });
        var n = await rated;
        await p.reply('★★★★★'.slice(0, n));
        if (n >= 4) {
          total += n; count += 1; show();
          await p.say('That means the world to us! Would you share it on Google? It takes about 20 seconds.', { typingMs: 700, chips: ['Leave a Google review'] });
        } else {
          total += n; count += 1; show();
          await p.say('Thank you for being honest. Our owner will call you today to make it right. You’re also welcome to leave a Google review here:', { typingMs: 900, chips: ['Leave a Google review'] });
        }
      })();
    }
    var phone = lazyPhone('phoneReviews', script);
    $('rvReset').addEventListener('click', function () { phone.run(script); });
  })();

  /* ---------- 7. Waitlist ---------- */
  (function () {
    var btn = $('wlGo'), row = $('wlRow'), who = $('wlWho'), status = $('wlStatus');
    var ORIGINAL = who.innerHTML;

    function reset() {
      who.innerHTML = ORIGINAL;
      setStatus(status, 'Confirmed', 'ok');
    }
    function intro(p) {
      return (async function () {
        p.clear();
        reset();
        p.time('Last week');
        await p.say('Hi Jess, Thursday is full, but you’re on the waitlist. We’ll text you the second a spot opens.', { typing: false });
        await p.reply('Thanks!');
      })();
    }
    function script(p) {
      return (async function () {
        setStatus(status, 'Open', 'open'); flash(row);
        who.innerHTML = '<span style="color:var(--ink-3)">Slot open</span><small>Offering to the waitlist</small>';
        await p.wait(700);
        await p.notify('Paws & Co', 'A spot just opened this Thursday at 11:00am. Want it?');
        p.time('Wednesday 7:42 am');
        var c = choice('Yes please!', 2600);
        await p.say('Hi Jess, a spot just opened <b>this Thursday at 11:00am</b> for a full groom. Want it for Biscuit?', {
          chips: ['Yes please!', 'No thanks'], onChip: c.onChip
        });
        var picked = await c.wait(p);
        await p.reply(picked);
        if (picked === 'Yes please!') {
          who.innerHTML = 'Biscuit<small>Spoodle, full groom, from waitlist</small>';
          setStatus(status, 'Filled', 'ok'); flash(row);
          await p.say('It’s yours! Biscuit is booked in for Thursday at 11:00am. 🎉', { typingMs: 700 });
        } else {
          await p.say('No worries! We’ll offer it to the next person.', { typingMs: 700 });
        }
        btn.textContent = 'Replay';
      })();
    }
    var phone = lazyPhone('phoneWaitlist', intro);
    btn.addEventListener('click', function () {
      if (btn.textContent === 'Replay') { btn.textContent = 'Coco cancels'; phone.run(intro); }
      else phone.run(script);
    });
  })();
})();
