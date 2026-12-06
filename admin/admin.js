/* Salon owner admin, working demo.
   Everything here runs in the browser with example data: nothing is sent anywhere. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var money = function (n) { return '$' + Math.round(n).toLocaleString('en-AU'); };
  var IMG = function (id, w) { return 'https://images.unsplash.com/' + id + '?auto=format&fit=crop&w=' + (w || 240) + '&q=70'; };

  /* ---------- salon name (from the agency site, if they typed one) ---------- */
  var SALON = 'Paws & Co';
  try {
    var q = new URLSearchParams(location.search), qn = q.get('salon');
    if (qn) SALON = qn.slice(0, 32);
    else { var st = JSON.parse(sessionStorage.getItem('na-salon') || 'null'); if (st && st.name) SALON = st.name; }
  } catch (e) {}
  var initials = function (n) { if (n === 'Paws & Co') return 'P&C'; var w = n.replace(/&/g, ' ').split(/\s+/).filter(Boolean); return (w.length > 1 ? w[0][0] + w[1][0] : n.slice(0, 2)).toUpperCase(); };
  $('salName').textContent = SALON; $('salInit').textContent = initials(SALON);
  document.title = 'Salon admin | ' + SALON;

  /* ---------- reference lists ---------- */
  var BREEDS = ['Cavoodle', 'Groodle', 'Spoodle', 'Labradoodle', 'Poodle (toy or mini)', 'Poodle (standard)', 'Maltese', 'Maltese Shih Tzu', 'Shih Tzu', 'Bichon Frise', 'Schnauzer (miniature)', 'Golden Retriever', 'Labrador', 'Border Collie', 'Cocker Spaniel', 'Pomeranian', 'Samoyed', 'Siberian Husky', 'Staffy', 'Dachshund', 'West Highland Terrier', 'Mixed breed'];
  var CUTS = [
    ['Teddy bear', 'Round face, even body'], ['Puppy cut', 'One length all over'], ['Lion cut', 'Short body, full mane'],
    ['Lamb cut', 'Short body, fuller legs'], ['Kennel cut', 'Short and practical'], ['Summer shave', 'Very short for the heat'],
    ['Breed standard', 'Show style for the breed'], ['Schnauzer cut', 'Skirt and eyebrows'], ['Continental', 'Classic poodle clip'],
    ['Top knot', 'Hair tied up on the head'], ['Asian fusion', 'Rounded face and legs'], ['Face, feet and bottom', 'Tidy only, length kept'],
    ['Hand strip', 'For wiry coats'], ['Other', 'Describe it']
  ];
  var SERVICES = [
    { k: 'full', n: 'Full groom', p: { small: 75, medium: 95, large: 120, giant: 150 }, mins: 120, cut: true },
    { k: 'wash', n: 'Wash and tidy', p: { small: 55, medium: 65, large: 80, giant: 95 }, mins: 75, cut: false },
    { k: 'puppy', n: 'Puppy intro', p: { small: 50, medium: 50, large: 60, giant: 60 }, mins: 45, cut: false },
    { k: 'deshed', n: 'De-shed spa', p: { small: 70, medium: 85, large: 100, giant: 120 }, mins: 90, cut: false },
    { k: 'strip', n: 'Hand strip', p: { small: 90, medium: 110, large: 130, giant: 150 }, mins: 120, cut: true }
  ];
  var ADDONS = [['Nail grind', 15], ['Teeth clean', 20], ['Blueberry facial', 12], ['Paw balm', 10], ['Flea wash', 15]];
  var SIZES = [['small', 'Small', 'Up to 10kg'], ['medium', 'Medium', '10 to 20kg'], ['large', 'Large', '20 to 35kg'], ['giant', 'Giant', 'Over 35kg']];

  /* ---------- dogs and owners ---------- */
  var P = {
    white: 'photo-1709777571247-39ad71a2d86e', gold: 'photo-1594592237655-9f7e51330b93',
    pom: 'photo-1611173622933-91942d394b04', poodle: 'photo-1625277743460-43716b93507a', brush: 'photo-1528846104175-4fd300ee59da'
  };
  var DOGS = [
    { id: 'milo', name: 'Milo', breed: 'Labrador', size: 'large', age: '6 yrs', coat: 'Short, sheds a lot', owner: 'Ben Carter', phone: '0400 000 101', photo: P.gold, cut: 'Wash and de-shed', every: 8, temper: 'Easy going', allergy: '', vacc: 'Up to date (May 2026)', since: 'Mar 2024', visits: 14, spend: 1260, last: '17 Oct' },
    { id: 'bella', name: 'Bella', breed: 'Cavoodle', size: 'medium', age: '3 yrs', coat: 'Fleece, mats behind ears', owner: 'Sarah King', phone: '0400 000 102', photo: P.white, cut: 'Teddy bear', cutNote: 'Teddy bear face, 13mm body, keep ears long', every: 6, temper: 'A bit nervous of the dryer', allergy: 'Oatmeal shampoo', vacc: 'Up to date (Feb 2026)', since: 'Jun 2025', visits: 9, spend: 990, last: '31 Oct' },
    { id: 'biscuit', name: 'Biscuit', breed: 'Spoodle', size: 'medium', age: '2 yrs', coat: 'Curly', owner: 'Mia Lowe', phone: '0400 000 103', photo: P.pom, cut: 'Puppy cut', cutNote: 'All one length, 10mm', every: 6, temper: 'Very wriggly, loves treats', allergy: '', vacc: 'Up to date (Aug 2026)', since: 'Jan 2026', visits: 6, spend: 570, last: '24 Oct' },
    { id: 'archie', name: 'Archie', breed: 'Schnauzer (miniature)', size: 'small', age: '8 yrs', coat: 'Wiry', owner: 'James Reid', phone: '0400 000 104', photo: P.poodle, cut: 'Schnauzer cut', cutNote: 'Hand strip the back, keep eyebrows full', every: 8, temper: 'Calm, a little arthritic in back legs', allergy: '', vacc: 'Due Jan 2027', since: 'Nov 2023', visits: 22, spend: 2310, last: '10 Oct' },
    { id: 'luna', name: 'Luna', breed: 'Maltese', size: 'small', age: '14 wks', coat: 'Puppy coat', owner: 'Priya Shah', phone: '0400 000 105', photo: P.white, cut: 'Puppy intro', cutNote: 'First visit. Face, feet and bottom only, lots of breaks', every: 4, temper: 'First groom ever', allergy: '', vacc: 'Second round done', since: 'New', visits: 0, spend: 20, last: 'First visit' },
    { id: 'rex', name: 'Rex', breed: 'Border Collie', size: 'large', age: '5 yrs', coat: 'Double coat', owner: 'Tom Walsh', phone: '0400 000 106', photo: P.gold, cut: 'De-shed spa', every: 8, temper: 'Good boy, hates nail clips', allergy: '', vacc: 'Up to date (Apr 2026)', since: 'Jul 2025', visits: 7, spend: 640, last: '19 Sep' },
    { id: 'coco', name: 'Coco', breed: 'Poodle (toy or mini)', size: 'small', age: '4 yrs', coat: 'Curly', owner: 'Ana Pereira', phone: '0400 000 107', photo: P.poodle, cut: 'Continental', cutNote: 'Pom-poms on legs and tail, clean face', every: 5, temper: 'Diva, in the best way', allergy: 'Chicken treats', vacc: 'Up to date (Jul 2026)', since: 'Feb 2025', visits: 15, spend: 1430, last: '7 Nov' },
    { id: 'ted', name: 'Ted', breed: 'Groodle', size: 'giant', age: '3 yrs', coat: 'Wavy, mats easily', owner: 'Lucy Nguyen', phone: '0400 000 108', photo: P.gold, cut: 'Lamb cut', cutNote: 'Short body, fluffy legs, round head', every: 6, temper: 'Big softie', allergy: '', vacc: 'Up to date (Mar 2026)', since: 'Sep 2024', visits: 12, spend: 1720, last: '28 Oct' },
    { id: 'pip', name: 'Pip', breed: 'Shih Tzu', size: 'small', age: '9 yrs', coat: 'Long, silky', owner: 'Jo Taylor', phone: '0400 000 109', photo: P.pom, cut: 'Top knot', cutNote: 'Keep body long, tie up the top knot', every: 5, temper: 'Sleepy and sweet', allergy: '', vacc: 'Up to date (Jun 2026)', since: 'Aug 2023', visits: 28, spend: 2540, last: '14 Nov' },
    { id: 'nala', name: 'Nala', breed: 'Samoyed', size: 'large', age: '2 yrs', coat: 'Thick double coat', owner: 'Chris Allen', phone: '0400 000 110', photo: P.white, cut: 'De-shed spa', every: 6, temper: 'Talks the whole time', allergy: '', vacc: 'Up to date (Sep 2026)', since: 'Apr 2026', visits: 4, spend: 400, last: '30 Oct' },
    { id: 'ollie', name: 'Ollie', breed: 'Bichon Frise', size: 'small', age: '7 yrs', coat: 'Curly, white', owner: 'Grace Kim', phone: '0400 000 111', photo: P.white, cut: 'Asian fusion', cutNote: 'Round head, cylinder legs', every: 6, temper: 'Easy', allergy: '', vacc: 'Up to date (Jan 2026)', since: 'May 2024', visits: 16, spend: 1440, last: '21 Nov' },
    { id: 'frankie', name: 'Frankie', breed: 'Dachshund', size: 'small', age: '11 yrs', coat: 'Long hair', owner: 'Dan Brooks', phone: '0400 000 112', photo: P.brush, cut: 'Face, feet and bottom', every: 8, temper: 'Grumpy old man, muzzle for nails', allergy: '', vacc: 'Overdue, ask', since: 'Feb 2022', visits: 31, spend: 1980, last: '3 Oct' }
  ];
  var dog = function (id) { return DOGS.filter(function (d) { return d.id === id; })[0]; };

  /* ---------- today (Saturday 12 December, it's 10:45) ---------- */
  var NOW = 10.75;
  var TODAY = [
    { id: 'b1', g: 0, t: 8.5, dog: 'milo', svc: 'wash', addons: ['Nail grind'], price: 95, status: 'done', paid: true },
    { id: 'b2', g: 0, t: 10.5, dog: 'bella', svc: 'full', addons: ['Nail grind'], price: 110, status: 'now', paid: false },
    { id: 'b3', g: 1, t: 11, dog: 'biscuit', svc: 'full', addons: [], price: 95, status: 'next', paid: false, from: 'Waitlist' },
    { id: 'b4', g: 0, t: 13, dog: 'archie', svc: 'strip', addons: [], price: 90, status: 'next', paid: false },
    { id: 'b5', g: 1, t: 14, dog: 'luna', svc: 'puppy', addons: [], price: 50, status: 'new', paid: false, deposit: 20 },
    { id: 'b6', g: 0, t: 15, dog: 'coco', svc: 'wash', addons: ['Teeth clean'], price: 75, status: 'next', paid: false }
  ];
  var GROOMERS = ['Kate', 'Sam'];
  var svc = function (k) { return SERVICES.filter(function (s) { return s.k === k; })[0]; };
  var fmtT = function (t) { var h = Math.floor(t), m = Math.round((t - h) * 60), ap = h >= 12 ? 'pm' : 'am', hh = h > 12 ? h - 12 : h; return hh + ':' + (m < 10 ? '0' : '') + m + ap; };

  /* ---------- hours, closures ---------- */
  var DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  var HOURS = [
    { on: false, o: 8, c: 17 }, { on: true, o: 8, c: 17 }, { on: true, o: 8, c: 17 }, { on: true, o: 8, c: 19 },
    { on: true, o: 8, c: 17 }, { on: true, o: 8, c: 17 }, { on: false, o: 9, c: 14 }
  ];
  var CLOSURES = [{ from: '2026-12-24', to: '2027-01-04', reason: 'Christmas break', notify: true, affected: 4 }];
  var ymd = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  var parse = function (s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var MON3 = MONTHS.map(function (m) { return m.slice(0, 3); });
  var nice = function (s) { var d = parse(s); return d.getDate() + ' ' + MON3[d.getMonth()] + (d.getFullYear() !== 2026 ? ' ' + d.getFullYear() : ''); };
  var closedOn = function (s) { return CLOSURES.filter(function (c) { return s >= c.from && s <= c.to; })[0]; };
  var TODAY_DATE = new Date(2026, 11, 12);

  /* future bookings per date, generated the same way every time */
  var seed = function (s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return function () { h = (h * 1103515245 + 12345) >>> 0; return h / 4294967296; }; };
  var bookingsFor = function (s) {
    if (s === ymd(TODAY_DATE)) return TODAY.map(function (b) { return { t: b.t, g: b.g, dog: b.dog, svc: b.svc, mins: svc(b.svc).mins, isNew: b.status === 'new' }; });
    var d = parse(s), wd = (d.getDay() + 6) % 7, h = HOURS[wd];
    if (!h.on) return [];
    var r = seed(s), out = [];
    [0, 1].forEach(function (g) {
      var t = h.o + (r() < 0.5 ? 0 : 0.5) + g * (r() < 0.5 ? 0.5 : 1);
      while (t < h.c - 1) {
        if (t >= 12 && t < 13) { t = 13; continue; }
        if (r() < 0.72) {
          var dg = DOGS[Math.floor(r() * DOGS.length)], sv = SERVICES[Math.floor(r() * 4)];
          if (t < 12 && t + sv.mins / 60 > 12.5) { t = 13; continue; }
          if (t + sv.mins / 60 > h.c) break;
          out.push({ t: t, g: g, dog: dg.id, svc: sv.k, mins: sv.mins, isNew: r() < 0.12 });
          t += Math.ceil(sv.mins / 30) / 2 + (r() < 0.3 ? 0.5 : 0);
        } else t += 1;
      }
    });
    out.sort(function (a, b) { return a.t - b.t; });
    return out;
  };
  var countBetween = function (a, b) { var n = 0, d = parse(a), e = parse(b); while (d <= e) { var s = ymd(d); if (s > ymd(TODAY_DATE)) n += bookingsFor(s).length; d.setDate(d.getDate() + 1); } return n; };

  /* ---------- reviews ---------- */
  var REVIEWS = [
    { who: 'Sarah K.', stars: 5, when: '2 hours ago', text: 'Bella came home looking like a show dog. The photo text made my day!', reply: '' },
    { who: 'Tom W.', stars: 5, when: 'Yesterday', text: 'So easy to book online at night. Rex was calm and happy at pickup.', reply: '' },
    { who: 'Ana P.', stars: 5, when: '3 days ago', text: 'Lovely team, Coco’s coat has never looked better.', reply: 'Thank you Ana, Coco is a gem!' },
    { who: 'Dan B.', stars: 4, when: '1 week ago', text: 'Frankie can be a grump but they were very patient. Would love Sunday hours.', reply: 'Thanks Dan! Frankie is a legend. We’ll let you know if Sundays open up.' }
  ];

  /* ---------- insights data ---------- */
  var YEARS = {
    2025: { inc: [8200, 8400, 9100, 8800, 9400, 9900, 11200, 11800, 12100, 12900, 13600, 15200], grooms: 1268, ret: 64, newc: 212, avg: 96, online: 41, phone: 46, walk: 13, noshow: 3.9, rebook: 58, reviews: 37, rating: 4.5 },
    2026: { inc: [13900, 14200, 15100, 14800, 15600, 16100, 16900, 17300, 17800, 18400, 19200, 9800], grooms: 1724, ret: 78, newc: 184, avg: 104, online: 83, phone: 14, walk: 3, noshow: 0.8, rebook: 81, reviews: 126, rating: 4.9 }
  };
  var TOPSVC = [['Full groom', 812, 79100], ['Wash and tidy', 486, 34700], ['De-shed spa', 168, 15900], ['Hand strip', 94, 10400], ['Puppy intro', 112, 5800]];
  var HEAT = [[0, 0, 0, 0, 0, 0, 0, 0, 0], [3, 5, 6, 5, 4, 4, 5, 4, 2], [4, 6, 7, 6, 4, 5, 5, 3, 2], [3, 5, 6, 6, 5, 5, 6, 6, 5], [5, 7, 8, 7, 5, 6, 6, 5, 3], [8, 9, 9, 9, 8, 7, 6, 4, 0]];

  /* ---------- shell ---------- */
  var view = 'today';
  var TITLES = {
    today: ['Today', 'Saturday 12 December'], calendar: ['Calendar', 'Week by week'], clients: ['Clients and dogs', DOGS.length + ' dogs on file'],
    payments: ['Payments', 'This week'], insights: ['Insights', 'How the salon is going'], reviews: ['Reviews', 'From Google'],
    hours: ['Hours and closures', 'When people can book'], website: ['Website', 'Changes go live straight away']
  };
  var toastT;
  var toast = function (m) { var t = $('toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, 2600); };
  var go = function (v) {
    view = v;
    document.querySelectorAll('#nav button').forEach(function (b) { b.classList.toggle('on', b.dataset.view === v); });
    $('title').textContent = TITLES[v][0]; $('subtitle').textContent = TITLES[v][1];
    closeDrawer();
    RENDER[v]();
    window.scrollTo(0, 0);
  };
  $('nav').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) go(b.dataset.view); });

  /* ---------- today ---------- */
  var flagHtml = function (d, b) {
    var f = [];
    if (d.allergy) f.push('<span class="st red">Allergy: ' + esc(d.allergy) + '</span>');
    if (/nervous|first|grump|muzzle|arthritic/i.test(d.temper)) f.push('<span class="st warn">' + esc(d.temper) + '</span>');
    if (b && b.from) f.push('<span class="st blue">From the ' + b.from.toLowerCase() + '</span>');
    if (b && b.status === 'new') f.push('<span class="st blue">New client</span>');
    return f.length ? '<div class="flags">' + f.join('') + '</div>' : '';
  };
  var stateOf = function (b) {
    if (b.status === 'done') return '<span class="st ok">' + (b.paid ? 'Picked up, paid' : 'Ready for pickup') + '</span>';
    if (b.status === 'now') return '<span class="st red">On the table now</span>';
    if (b.status === 'new') return '<span class="st blue">Deposit paid</span>';
    return '<span class="st">Confirmed</span>';
  };
  var RENDER = {
    today: function () {
      var booked = TODAY.reduce(function (a, b) { return a + b.price; }, 0);
      var paid = TODAY.filter(function (b) { return b.paid; }).reduce(function (a, b) { return a + b.price; }, 0);
      var next = TODAY.filter(function (b) { return b.t > NOW; })[0];
      var rows = '';
      for (var h = 8; h < 16; h++) {
        var at = TODAY.filter(function (b) { return Math.floor(b.t) === h; });
        rows += '<div class="day-row" data-h="' + h + '"><div class="t">' + fmtT(h).replace(':00', '') + '</div><div class="slot">' +
          (at.length ? at.map(function (b) {
            var d = dog(b.dog), s = svc(b.svc);
            return '<button class="bk ' + (b.status === 'done' ? 'done' : b.status === 'now' ? 'now' : b.status === 'new' ? 'new' : '') + '" data-bk="' + b.id + '">' +
              '<span class="tm">' + fmtT(b.t) + '<small>' + s.mins + ' min</small></span>' +
              '<span class="who"><b>' + d.name + '</b> <span>' + d.breed + ', ' + d.size + '</span><small>' + s.n + (b.addons.length ? ' + ' + b.addons.join(', ') : '') + (s.cut && d.cut ? ' · ' + d.cut : '') + ' · ' + d.owner + ' · with ' + GROOMERS[b.g] + '</small>' + flagHtml(d, b) + '</span>' +
              '<span>' + stateOf(b) + '</span></button>';
          }).join('') : (h === 12 ? '<div class="free">Lunch, 12 to 1</div>' : '<div class="free">Free · <button data-quick="' + h + '">Book this time</button></div>')) +
          '</div></div>';
      }
      $('view').innerHTML =
        '<div class="nums"><div><b>' + TODAY.length + '</b><span>Grooms today</span></div><div><b>' + money(booked) + '</b><span>Booked today</span></div>' +
        '<div><b>' + money(paid) + '</b><span>Paid so far</span></div><div><b>' + (next ? fmtT(next.t) : 'Done') + '</b><span>' + (next ? 'Next: ' + dog(next.dog).name : 'All finished') + '</span></div></div>' +
        '<div class="grid g-2"><div class="panel"><div class="panel-h"><h2>Saturday 12 December</h2><p>Tap a booking for the dog\'s details</p></div><div class="day" id="day">' + rows + '</div></div>' +
        '<div class="grid" style="align-content:start">' +
        '<div class="panel"><div class="panel-h"><h2>Coming up this week</h2></div><div class="panel-b list">' +
        ['2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19'].map(function (s) { var n = bookingsFor(s).length, d = parse(s); return '<div class="list-row"><span>' + DAYS[(d.getDay() + 6) % 7] + ' ' + d.getDate() + ' Dec<small>' + n + ' grooms booked</small></span><span class="st ' + (n >= 9 ? 'ok' : '') + '">' + (n >= 9 ? 'Full' : (10 - n) + ' spots left') + '</span></div>'; }).join('') +
        '</div></div>' +
        '<div class="panel"><div class="panel-h"><h2>Needs you</h2></div><div class="panel-b list">' +
        '<div class="list-row"><span>2 reviews waiting for a reply</span><button class="btn small" data-go="reviews">Reply</button></div>' +
        '<div class="list-row"><span>Frankie\'s vaccinations are overdue<small>Dan Brooks, 0400 000 112</small></span><button class="btn small" data-toast="Reminder sent to Dan">Text Dan</button></div>' +
        '<div class="list-row"><span>Christmas break starts 24 Dec<small>' + CLOSURES[0].affected + ' clients already told to rebook</small></span><button class="btn small" data-go="hours">View</button></div>' +
        '</div></div>' +
        '<div class="panel"><div class="panel-h"><h2>Waitlist</h2><p>Offered first when someone cancels</p></div><div class="panel-b list">' +
        '<div class="list-row"><span>Ollie, Bichon Frise<small>Any Saturday morning</small></span><span class="st">Waiting</span></div>' +
        '<div class="list-row"><span>Nala, Samoyed<small>Before Christmas</small></span><span class="st">Waiting</span></div>' +
        '</div></div></div></div>';
      var day = $('day'), row = day.querySelector('[data-h="10"]');
      if (row) { var line = document.createElement('div'); line.className = 'nowline'; line.style.top = (row.offsetTop + 34) + 'px'; day.appendChild(line); }
    },

    /* ---------- calendar ---------- */
    calendar: function () {
      var start = new Date(TODAY_DATE); start.setDate(start.getDate() - ((start.getDay() + 6) % 7) + calWeek * 7);
      var days = []; for (var i = 0; i < 6; i++) { var d = new Date(start); d.setDate(start.getDate() + i); days.push(d); }
      var H0 = 8, H1 = 19, rowH = 72;
      var head = '<div class="h"></div>' + days.map(function (d) { var s = ymd(d); return '<div class="h' + (s === ymd(TODAY_DATE) ? ' today' : '') + '">' + DAYS[(d.getDay() + 6) % 7].slice(0, 3) + ' ' + d.getDate() + '<small>' + bookingsFor(s).length + ' booked</small><span class="lanes"><span>Kate</span><span>Sam</span></span></div>'; }).join('');
      var times = ''; for (var h = H0; h < H1; h++) times += '<div class="tc">' + fmtT(h).replace(':00', '') + '</div>';
      var cols = days.map(function (d) {
        var s = ymd(d), c = closedOn(s), wd = (d.getDay() + 6) % 7, hr = HOURS[wd];
        var cells = ''; for (var h = H0; h < H1; h++) cells += '<div class="cell"></div>';
        var inner = c ? '<div class="closed">Closed<br>' + esc(c.reason) + '</div>' : !hr.on ? '<div class="closed" style="color:var(--faint)">Closed</div>' :
          bookingsFor(s).map(function (b) { var dd = dog(b.dog); return '<button class="ev' + (b.isNew ? ' new' : '') + '" data-dog="' + b.dog + '" title="' + fmtT(b.t) + ' ' + dd.name + ', ' + svc(b.svc).n + ' with ' + GROOMERS[b.g || 0] + (b.isNew ? ', new client' : '') + '" style="top:' + ((b.t - H0) * rowH + 2) + 'px;height:' + (b.mins / 60 * rowH - 4) + 'px;left:' + (b.g ? 'calc(50% + 1px)' : '3px') + ';right:' + (b.g ? '3px' : 'calc(50% + 1px)') + '"><span class="t">' + fmtT(b.t) + '</span><b>' + dd.name + '</b><span class="sv">' + svc(b.svc).n + '</span></button>'; }).join('');
        return '<div class="col">' + cells + inner + '</div>';
      }).join('');
      var label = days[0].getDate() + ' ' + MON3[days[0].getMonth()] + ' to ' + days[5].getDate() + ' ' + MON3[days[5].getMonth()] + ' ' + days[5].getFullYear();
      $('view').innerHTML = '<div class="panel"><div class="panel-h"><h2>' + label + '</h2><div class="cal-nav"><button class="btn small" data-cal="-1">Previous</button><button class="btn small" data-cal="0">This week</button><button class="btn small" data-cal="1">Next</button></div></div>' +
        '<div class="week"><div style="display:contents">' + head + '</div><div>' + times + '</div>' + cols + '</div></div>' +
        '<p class="note" style="margin-top:10px">Each day has a column for Kate and one for Sam. A red corner marks a new client. Closures you add under Hours and closures show here and on your website straight away.</p>';
    },

    /* ---------- clients ---------- */
    clients: function () {
      var list = DOGS.filter(function (d) {
        if (clientFilter === 'due') return /Oct|Sep/.test(d.last);
        if (clientFilter === 'new') return d.since === 'New' || /2026/.test(d.since);
        if (clientFilter === 'notes') return d.allergy || /nervous|grump|muzzle|arthritic/i.test(d.temper);
        return true;
      });
      $('view').innerHTML = '<div class="filters">' + [['all', 'All dogs'], ['due', 'Due for a groom'], ['new', 'New this year'], ['notes', 'Allergies and care notes']].map(function (f) { return '<button class="chip' + (clientFilter === f[0] ? ' on' : '') + '" data-filter="' + f[0] + '">' + f[1] + '</button>'; }).join('') + '</div>' +
        '<div class="cl-grid">' + list.map(function (d) {
          return '<button class="dog" data-dog="' + d.id + '"><img src="' + IMG(d.photo, 160) + '" alt=""><span><b>' + d.name + '</b><small>' + d.breed + ' · ' + d.owner + '</small><small>Last groom ' + d.last + ' · every ' + d.every + ' weeks</small>' + (d.allergy ? '<span class="st red" style="margin-top:4px">Allergy</span>' : '') + '</span></button>';
        }).join('') + '</div>';
    },

    /* ---------- payments ---------- */
    payments: function () {
      var rows = [
        ['Sat 12 Dec', 'Ben Carter', 'Milo, wash and tidy + nails', 'Card', 95, 0],
        ['Sat 12 Dec', 'Priya Shah', 'Luna, puppy intro (deposit)', 'Online', 20, 0],
        ['Fri 11 Dec', 'Ana Pereira', 'Coco, full groom', 'Card', 105, 10],
        ['Fri 11 Dec', 'Lucy Nguyen', 'Ted, full groom', 'Card', 150, 0],
        ['Fri 11 Dec', 'Grace Kim', 'Gift card, $100', 'Online', 100, 0],
        ['Thu 10 Dec', 'Jo Taylor', 'Pip, full groom + teeth', 'Card', 95, 5],
        ['Thu 10 Dec', 'Chris Allen', 'Nala, de-shed spa', 'Tap to pay', 100, 0],
        ['Wed 9 Dec', 'James Reid', 'Archie, hand strip', 'Card', 90, 10]
      ];
      $('view').innerHTML = '<div class="nums"><div><b>$2,140</b><span>Taken this week</span></div><div><b>$180</b><span>Deposits held</span></div><div><b>$64</b><span>Tips</span></div><div><b>$0</b><span>Unpaid</span></div></div>' +
        '<div class="grid g-2"><div class="panel"><div class="panel-h"><h2>Recent payments</h2><button class="btn small" data-toast="Exported to a spreadsheet">Export</button></div><div class="scroll-x"><table class="tbl"><thead><tr><th>Date</th><th>Client</th><th>For</th><th>How</th><th class="r">Tip</th><th class="r">Amount</th></tr></thead><tbody>' +
        rows.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td><td class="r">' + (r[5] ? money(r[5]) : '') + '</td><td class="r"><b>' + money(r[4]) + '</b></td></tr>'; }).join('') +
        '</tbody></table></div></div><div class="grid" style="align-content:start"><div class="panel"><div class="panel-h"><h2>Next payout</h2></div><div class="panel-b"><b style="font-size:1.6rem;letter-spacing:-.03em">$2,086</b><p class="note">Lands in your bank on Monday 14 December, after card fees.</p></div></div>' +
        '<div class="panel"><div class="panel-h"><h2>Send a payment link</h2></div><div class="panel-b grid"><label class="field"><span>Client</span><select class="inp">' + DOGS.map(function (d) { return '<option>' + d.owner + ' (' + d.name + ')</option>'; }).join('') + '</select></label><label class="field"><span>Amount</span><input class="inp" value="95" inputmode="numeric"></label><button class="btn primary" data-toast="Payment link texted">Text the link</button></div></div></div></div>';
    },

    /* ---------- insights ---------- */
    insights: function () {
      var Y = YEARS[insYear], L = YEARS[insYear - 1];
      var total = Y.inc.reduce(function (a, b) { return a + b; }, 0);
      var pct = function (a, b) { if (!b) return ''; var p = Math.round((a - b) / b * 100); return '<em class="' + (p >= 0 ? 'up' : 'down') + '">' + (p >= 0 ? '+' : '') + p + '%</em>'; };
      var lastTotal = L ? L.inc.reduce(function (a, b) { return a + b; }, 0) : 0;
      var cmp = function (a, b, good) { if (b === undefined) return ''; var up = a >= b; return '<em class="' + ((good ? up : !up) ? 'up' : 'down') + '">' + (up ? '+' : '') + (Math.round((a - b) * 10) / 10) + '</em>'; };
      $('view').innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;gap:10px;flex-wrap:wrap"><div class="seg" id="yearSeg"><button data-year="2025"' + (insYear === 2025 ? ' class="on"' : '') + '>2025</button><button data-year="2026"' + (insYear === 2026 ? ' class="on"' : '') + '>2026</button></div><span class="note">' + (insYear === 2026 ? 'Year to date, December so far' : 'Full year') + '</span></div>' +
        '<div class="nums"><div><b>' + money(total) + '</b><span>Income</span>' + (L ? pct(total, lastTotal) : '') + '</div><div><b>' + Y.grooms.toLocaleString() + '</b><span>Grooms</span>' + (L ? pct(Y.grooms, L.grooms) : '') + '</div>' +
        '<div><b>' + Y.ret + '%</b><span>Returning clients</span>' + (L ? cmp(Y.ret, L.ret, true) : '') + '</div><div><b>' + money(Y.avg) + '</b><span>Average spend</span>' + (L ? pct(Y.avg, L.avg) : '') + '</div></div>' +
        '<div class="panel" style="margin-bottom:14px"><div class="panel-h"><h2>Income by month</h2><div class="legend"><span><i></i>' + insYear + '</span>' + (L ? '<span><i class="l"></i>' + (insYear - 1) + '</span>' : '') + '</div></div><div class="panel-b"><div class="chart" id="chart"></div></div></div>' +
        '<div class="grid g-3" style="margin-bottom:14px">' +
        '<div class="panel"><div class="panel-h"><h2>Who\'s booking</h2></div><div class="panel-b"><div class="split-bar"><i style="width:' + Y.ret + '%;background:var(--ink)"></i><i style="width:' + (100 - Y.ret) + '%;background:var(--red)"></i></div><div class="list-row"><span>Returning clients</span><b class="tnum">' + Y.ret + '%</b></div><div class="list-row"><span>New clients this year</span><b class="tnum">' + Y.newc + '</b></div><div class="list-row"><span>Rebooked within 8 weeks</span><b class="tnum">' + Y.rebook + '%</b></div></div></div>' +
        '<div class="panel"><div class="panel-h"><h2>How they book</h2></div><div class="panel-b"><div class="split-bar"><i style="width:' + Y.online + '%;background:var(--ink)"></i><i style="width:' + Y.phone + '%;background:#9A9A93"></i><i style="width:' + Y.walk + '%;background:#D6D5CF"></i></div><div class="list-row"><span>Online, any time</span><b class="tnum">' + Y.online + '%</b></div><div class="list-row"><span>Phone</span><b class="tnum">' + Y.phone + '%</b></div><div class="list-row"><span>Walk in</span><b class="tnum">' + Y.walk + '%</b></div></div></div>' +
        '<div class="panel"><div class="panel-h"><h2>Reliability</h2></div><div class="panel-b"><div class="list-row"><span>No-shows</span><b class="tnum">' + Y.noshow + '%</b></div><div class="list-row"><span>Google rating</span><b class="tnum">' + Y.rating + ' <span class="stars">★</span></b></div><div class="list-row"><span>New reviews</span><b class="tnum">' + Y.reviews + '</b></div><div class="list-row"><span>Missed calls texted back</span><b class="tnum">' + (insYear === 2026 ? '312' : '0') + '</b></div></div></div>' +
        '</div>' +
        '<div class="grid g-2"><div class="panel"><div class="panel-h"><h2>Top services</h2><p>By income</p></div><div class="panel-b">' + TOPSVC.map(function (t) { var f = insYear === 2026 ? 1 : 0.74; return '<div class="hbar"><span>' + t[0] + '<small class="note"> · ' + Math.round(t[1] * f) + ' grooms</small></span><span class="tr"><i style="width:' + Math.round(t[2] / TOPSVC[0][2] * 100) + '%"></i></span><span class="v">' + money(t[2] * f) + '</span></div>'; }).join('') + '</div></div>' +
        '<div class="panel"><div class="panel-h"><h2>Busiest times</h2><p>Darker is busier</p></div><div class="panel-b"><div class="heat"><span></span>' + ['8', '9', '10', '11', '12', '1', '2', '3', '4'].map(function (h) { return '<span>' + h + '</span>'; }).join('') +
        HEAT.map(function (r, i) { return '<span>' + DAYS[i].slice(0, 3) + '</span>' + r.map(function (v) { return '<i style="opacity:' + (v ? 0.12 + v / 9 * 0.88 : 0.04) + '" title="' + DAYS[i] + ': ' + v + ' grooms on average"></i>'; }).join(''); }).join('') + '</div><p class="note" style="margin-top:10px">Saturday mornings fill first. Tuesday afternoons are your quietest, a good time for a quiet-day offer.</p></div></div></div>';
      drawChart(Y, L);
    },

    /* ---------- reviews ---------- */
    reviews: function () {
      var waiting = REVIEWS.filter(function (r) { return !r.reply; }).length;
      $('navRev').textContent = waiting; $('navRev').style.display = waiting ? '' : 'none';
      $('view').innerHTML = '<div class="nums"><div><b>4.9</b><span>Google rating</span></div><div><b>126</b><span>Reviews</span></div><div><b>14</b><span>New this month</span></div><div><b>' + waiting + '</b><span>Waiting for a reply</span></div></div>' +
        '<div class="panel">' + REVIEWS.map(function (r, i) {
          return '<div class="rev"><div class="rev-top"><b>' + r.who + ' <span class="stars">' + '★★★★★'.slice(0, r.stars) + '</span></b><span class="note">' + r.when + '</span></div><p>' + esc(r.text) + '</p>' +
            (r.reply ? '<div class="reply"><b>You replied:</b> ' + esc(r.reply) + '</div>' : '<textarea class="inp" data-rv="' + i + '" placeholder="Write a reply">Thanks so much ' + r.who.split(' ')[0] + '! ' + (r.who === 'Sarah K.' ? 'Bella was an angel. See you both in six weeks.' : 'Rex is always welcome here.') + '</textarea><div style="margin-top:8px"><button class="btn primary small" data-reply="' + i + '">Post reply on Google</button></div>') + '</div>';
        }).join('') + '</div>';
    },

    /* ---------- hours and closures ---------- */
    hours: function () {
      var opt = function (v) { var o = ''; for (var h = 6; h <= 21; h += 0.5) o += '<option value="' + h + '"' + (h === v ? ' selected' : '') + '>' + fmtT(h) + '</option>'; return o; };
      $('view').innerHTML = '<div class="grid g-2"><div class="panel"><div class="panel-h"><h2>Closures and holidays</h2><button class="btn red" id="addClosure">Close the salon for some dates</button></div><div class="panel-b list">' +
        (CLOSURES.length ? CLOSURES.map(function (c, i) {
          return '<div class="list-row"><span><b>' + nice(c.from) + ' to ' + nice(c.to) + '</b><small>' + esc(c.reason) + ' · ' + (c.notify ? c.affected + ' booked clients texted to rebook' : 'Clients not texted') + ' · shown as a banner on your website</small></span><button class="btn small" data-delclose="' + i + '">Remove</button></div>';
        }).join('') : '<p class="note">No closures coming up.</p>') +
        '</div></div>' +
        '<div class="panel"><div class="panel-h"><h2>Opening hours</h2><button class="btn small" data-toast="Hours saved. Online booking now follows them.">Save hours</button></div><div class="panel-b">' +
        HOURS.map(function (h, i) { return '<div class="hrs-row' + (h.on ? '' : ' off') + '"><b>' + DAYS[i] + '</b><button class="switch' + (h.on ? ' on' : '') + '" data-day="' + i + '" aria-label="Open on ' + DAYS[i] + '"></button><span class="times">' + (h.on ? '<select class="inp" data-o="' + i + '">' + opt(h.o) + '</select> to <select class="inp" data-c="' + i + '">' + opt(h.c) + '</select>' : 'Closed') + '</span></div>'; }).join('') +
        '<p class="note" style="margin-top:12px">Clients can only book times inside these hours. Lunch is blocked from 12 to 1.</p></div></div></div>';
    },

    /* ---------- website ---------- */
    website: function () {
      var c = CLOSURES[0];
      $('view').innerHTML = '<div class="grid g-2"><div class="panel"><div class="panel-h"><h2>Homepage</h2><span class="note" id="savedNote"></span></div><div class="panel-b grid">' +
        '<label class="field"><span>Headline</span><input class="inp" id="wHead" value="' + esc(WEB.head) + '" maxlength="60"></label>' +
        '<div class="field"><span>Main photo</span><div class="thumbs" id="wPhotos">' + [P.white, P.gold, P.pom, P.poodle].map(function (p) { return '<button class="' + (WEB.photo === p ? 'on' : '') + '" data-ph="' + p + '"><img src="' + IMG(p, 160) + '" alt=""></button>'; }).join('') + '</div></div>' +
        '<div class="field"><span>Button colour</span><div class="sw" id="wSw">' + ['#3B2A24', '#173528', '#D2361F', '#24506A', '#7A4E8C'].map(function (x) { return '<button class="' + (WEB.col === x ? 'on' : '') + '" style="background:' + x + '" data-col="' + x + '" aria-label="Colour"></button>'; }).join('') + '</div></div>' +
        '<div class="list-row"><span>Show the closure banner<small>' + (c ? 'Closed ' + nice(c.from) + ' to ' + nice(c.to) : 'No closures set') + '</small></span><button class="switch' + (WEB.banner ? ' on' : '') + '" id="wBanner"></button></div>' +
        '<div class="field"><span>Prices <small>by dog size, shown on your site and used for bookings</small></span><div class="price-ed"><span class="hd">Service</span><span class="hd" style="text-align:right">Small</span><span class="hd" style="text-align:right">Medium</span><span class="hd" style="text-align:right">Large</span>' +
        SERVICES.map(function (s) { return '<span>' + s.n + '</span>' + ['small', 'medium', 'large'].map(function (z) { return '<input class="inp" data-price="' + s.k + ':' + z + '" value="' + s.p[z] + '" inputmode="numeric">'; }).join(''); }).join('') + '</div></div>' +
        '<button class="btn primary" id="wSave">Publish changes</button></div></div>' +
        '<div><div class="ed-prev"><div class="ed-banner' + (WEB.banner && c ? ' show' : '') + '" id="pBanner">' + (c ? 'We\'re closed ' + nice(c.from) + ' to ' + nice(c.to) + ' for our ' + c.reason.replace(/^(Holiday|Training course|Renovations|Sick leave|Public holiday)/, function (m) { return m.toLowerCase(); }) + '. Book now for January.' : '') + '</div>' +
        '<div class="ed-hero"><img id="pImg" src="' + IMG(WEB.photo, 900) + '" alt=""><div class="tx"><b id="pHead">' + esc(WEB.head) + '</b><span id="pBtn" style="background:' + WEB.col + ';color:#fff">Book online</span></div></div>' +
        '<div class="panel-b list" id="pPrices">' + priceRows() + '</div></div><p class="note" style="margin-top:8px">Live preview of your homepage.</p></div></div>';
    }
  };
  var WEB = { head: 'Gentle grooming for much loved dogs.', photo: P.white, col: '#3B2A24', banner: true };
  var priceRows = function () { return SERVICES.slice(0, 4).map(function (s) { return '<div class="list-row"><span>' + s.n + '</span><b class="tnum">from ' + money(s.p.small) + '</b></div>'; }).join(''); };
  var calWeek = 0, clientFilter = 'all', insYear = 2026;

  /* ---------- income chart (plain SVG) ---------- */
  var drawChart = function (Y, L) {
    var el = $('chart'), W = 860, H = 260, pl = 46, pb = 26, pt = 14, max = 22000;
    var bw = (W - pl) / 12, y = function (v) { return pt + (H - pt - pb) * (1 - v / max); };
    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Income by month">';
    [0, 5000, 10000, 15000, 20000].forEach(function (v) { svg += '<line class="gl" x1="' + pl + '" x2="' + W + '" y1="' + y(v) + '" y2="' + y(v) + '"/><text class="axis" x="' + (pl - 8) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + (v ? '$' + v / 1000 + 'k' : '$0') + '</text>'; });
    Y.inc.forEach(function (v, i) {
      var cur = insYear === 2026 && i === 11;
      svg += '<rect class="bar' + (cur ? ' cur' : '') + '" data-i="' + i + '" x="' + (pl + i * bw + bw * 0.2) + '" y="' + y(v) + '" width="' + bw * 0.6 + '" height="' + (H - pb - y(v)) + '" rx="3"/>';
      svg += '<text class="axis" x="' + (pl + i * bw + bw / 2) + '" y="' + (H - 6) + '" text-anchor="middle">' + MON3[i] + '</text>';
    });
    if (L) svg += '<polyline class="last" points="' + L.inc.map(function (v, i) { return (pl + i * bw + bw / 2) + ',' + y(v); }).join(' ') + '"/>';
    if (insYear === 2025) { var mx = pl + 6 * bw + 2; svg += '<line class="mark" x1="' + mx + '" x2="' + mx + '" y1="' + pt + '" y2="' + (H - pb) + '"/><text class="mark-t" x="' + (mx + 6) + '" y="' + (pt + 10) + '">New website live</text>'; }
    svg += '</svg><div class="tip" id="tip"></div>';
    el.innerHTML = svg;
    var tip = $('tip');
    el.querySelectorAll('.bar').forEach(function (b) {
      b.addEventListener('mouseenter', function () {
        var i = +b.dataset.i, r = el.getBoundingClientRect(), br = b.getBoundingClientRect();
        tip.innerHTML = '<b>' + MONTHS[i] + ' ' + insYear + '</b><br>' + money(Y.inc[i]) + (L ? ' · ' + (Y.inc[i] >= L.inc[i] ? '+' : '') + Math.round((Y.inc[i] - L.inc[i]) / L.inc[i] * 100) + '% on ' + (insYear - 1) : '') + (insYear === 2026 && i === 11 ? '<br>So far this month' : '');
        tip.style.left = (br.left - r.left + br.width / 2) + 'px'; tip.style.top = (br.top - r.top) + 'px'; tip.classList.add('show');
      });
      b.addEventListener('mouseleave', function () { tip.classList.remove('show'); });
    });
  };

  /* ---------- drawer: booking or dog details ---------- */
  var openDrawer = function (html) { $('drawerIn').innerHTML = html; $('drawer').classList.add('open'); $('drawer').setAttribute('aria-hidden', 'false'); };
  var closeDrawer = function () { $('drawer').classList.remove('open'); $('drawer').setAttribute('aria-hidden', 'true'); };
  var dogFacts = function (d) {
    return (d.allergy ? '<div class="alert"><b>Allergy:</b> ' + esc(d.allergy) + '. Use the hypoallergenic shampoo.</div>' : '') +
      '<div class="facts"><div><span>Breed</span>' + esc(d.breed) + '</div><div><span>Size</span>' + d.size[0].toUpperCase() + d.size.slice(1) + '</div>' +
      '<div><span>Age</span>' + d.age + '</div><div><span>Coat</span>' + esc(d.coat) + '</div>' +
      '<div class="wide"><span>Usual cut</span>' + esc(d.cut) + (d.cutNote ? ' · ' + esc(d.cutNote) : '') + '</div>' +
      '<div class="wide"><span>Temperament and care notes</span>' + esc(d.temper) + '</div>' +
      '<div><span>Vaccinations</span>' + esc(d.vacc) + '</div><div><span>Rebook every</span>' + d.every + ' weeks</div>' +
      '<div><span>Owner</span>' + esc(d.owner) + '</div><div><span>Phone</span>' + d.phone + '</div></div>';
  };
  var history = function (d) {
    if (!d.visits) return '<p class="note">First visit today.</p>';
    var rows = ['Full groom, ' + d.cut, 'Wash and tidy', 'Full groom, ' + d.cut].slice(0, Math.min(3, d.visits));
    var dates = [d.last, 'Sep', 'Jul'];
    return '<table class="tbl" style="border:1px solid var(--line);border-radius:10px"><tbody>' + rows.map(function (r, i) { return '<tr><td>' + dates[i] + '</td><td>' + esc(r) + '</td></tr>'; }).join('') + '</tbody></table><p class="note" style="margin-top:8px">' + d.visits + ' visits since ' + d.since + ' · ' + money(d.spend) + ' spent in total</p>';
  };
  var openBooking = function (id) {
    var b = TODAY.filter(function (x) { return x.id === id; })[0], d = dog(b.dog), s = svc(b.svc);
    openDrawer('<div class="dr-top"><div><p class="note">' + fmtT(b.t) + ' to ' + fmtT(b.t + s.mins / 60) + ' · today</p></div><button class="x" data-close aria-label="Close">×</button></div>' +
      '<div class="dr-dog"><img src="' + IMG(d.photo, 200) + '" alt=""><div><h2>' + d.name + '</h2><p class="note">' + esc(d.breed) + ' · ' + esc(d.owner) + '</p>' + stateOf(b) + '</div></div>' +
      '<div class="facts" style="margin-top:0"><div class="wide"><span>Booked for</span><b>' + s.n + (b.addons.length ? ' + ' + b.addons.join(', ') : '') + '</b> · ' + money(b.price) + (b.deposit ? ' (' + money(b.deposit) + ' deposit paid)' : '') + '</div>' + (s.cut ? '<div class="wide"><span>Cut requested</span>' + esc(d.cut) + (d.cutNote ? ' · ' + esc(d.cutNote) : '') + '</div>' : '') + '</div>' +
      '<div class="dr-actions">' +
      (b.status === 'done' ? (b.paid ? '<span class="st ok">Picked up and paid</span>' : '<button class="btn red" data-pay="' + b.id + '">Take payment ' + money(b.price) + '</button>') :
        '<button class="btn red" data-ready="' + b.id + '">Send ready photo</button>' + (b.status !== 'now' ? '<button class="btn" data-checkin="' + b.id + '">Check in</button>' : '') + '<button class="btn" data-toast="Reschedule link texted to ' + d.owner.split(' ')[0] + '">Reschedule</button>') +
      '<button class="btn ghost" data-toast="Calling ' + d.owner.split(' ')[0] + '">Call ' + d.owner.split(' ')[0] + '</button></div>' +
      '<div class="dr-h">About ' + d.name + '</div>' + dogFacts(d) + '<div class="dr-h">Past visits</div>' + history(d));
  };
  var openDog = function (id) {
    var d = dog(id);
    openDrawer('<div class="dr-top"><p class="note">Client since ' + d.since + '</p><button class="x" data-close aria-label="Close">×</button></div>' +
      '<div class="dr-dog"><img src="' + IMG(d.photo, 200) + '" alt=""><div><h2>' + d.name + '</h2><p class="note">' + esc(d.breed) + ' · ' + esc(d.owner) + '</p></div></div>' +
      '<div class="dr-actions"><button class="btn primary" data-bookdog="' + d.id + '">Book ' + d.name + ' in</button><button class="btn" data-toast="Text sent to ' + d.owner.split(' ')[0] + '">Text ' + d.owner.split(' ')[0] + '</button></div>' +
      dogFacts(d) + '<div class="dr-h">Past visits</div>' + history(d));
  };

  /* ---------- modal helpers ---------- */
  var openModal = function (html) { $('modalBox').innerHTML = html; $('modal').classList.add('open'); $('modal').setAttribute('aria-hidden', 'false'); var f = $('modalBox').querySelector('input,select'); if (f) f.focus(); };
  var closeModal = function () { $('modal').classList.remove('open'); $('modal').setAttribute('aria-hidden', 'true'); };
  $('modal').addEventListener('click', function (e) { if (e.target === $('modal') || e.target.closest('[data-mclose]')) closeModal(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeModal(); closeDrawer(); } });

  /* ---------- new booking ---------- */
  var NB;
  var openNewBooking = function (pre) {
    NB = { size: 'medium', svc: 'full', cut: 'Teddy bear', addons: [], date: pre && pre.date || '2026-12-15', time: pre && pre.time || '', dog: pre && pre.dog || null };
    var d = NB.dog ? dog(NB.dog) : null;
    if (d) { NB.size = d.size; NB.cut = CUTS.map(function (c) { return c[0]; }).indexOf(d.cut) > -1 ? d.cut : 'Other'; }
    var dates = []; var dt = new Date(TODAY_DATE);
    while (dates.length < 10) { var s = ymd(dt); if (HOURS[(dt.getDay() + 6) % 7].on && !closedOn(s)) dates.push(s); dt.setDate(dt.getDate() + 1); }
    if (dates.indexOf(NB.date) < 0) NB.date = dates[0];
    openModal('<h2>New booking</h2><p class="note">The client gets a confirmation text as soon as you save.</p><div class="grid">' +
      '<div class="row2"><label class="field"><span>Owner\'s name</span><input class="inp" id="nbOwner" value="' + (d ? esc(d.owner) : '') + '" autocomplete="off"></label><label class="field"><span>Mobile</span><input class="inp" id="nbPhone" value="' + (d ? d.phone : '') + '" inputmode="tel" autocomplete="off"></label></div>' +
      '<div class="row2"><label class="field"><span>Dog\'s name</span><input class="inp" id="nbDog" value="' + (d ? esc(d.name) : '') + '" autocomplete="off"></label>' +
      '<label class="field"><span>Breed</span><select class="inp" id="nbBreed"><option value="">Choose a breed</option>' + BREEDS.map(function (b) { return '<option' + (d && d.breed === b ? ' selected' : '') + '>' + b + '</option>'; }).join('') + '<option value="__other">Other, I\'ll type it</option></select></label></div>' +
      '<label class="field" id="nbOtherWrap" hidden><span>Type the breed</span><input class="inp" id="nbOther" placeholder="For example, Lagotto Romagnolo" autocomplete="off"></label>' +
      '<div class="field"><span>Size</span><div class="opts" data-group="size">' + SIZES.map(function (z) { return '<button type="button" class="opt' + (NB.size === z[0] ? ' on' : '') + '" data-v="' + z[0] + '">' + z[1] + '<small>' + z[2] + '</small></button>'; }).join('') + '</div></div>' +
      '<div class="field"><span>Service</span><div class="opts" data-group="svc" id="nbSvc"></div></div>' +
      '<div class="field" id="nbCutWrap"><span>Cut <small>what the owner asked for</small></span><div class="opts" data-group="cut">' + CUTS.map(function (c) { return '<button type="button" class="opt' + (NB.cut === c[0] ? ' on' : '') + '" data-v="' + c[0] + '">' + c[0] + '<small>' + c[1] + '</small></button>'; }).join('') + '</div>' +
      '<input class="inp" id="nbCutOther" placeholder="Describe the cut, for example 10mm body, keep the tail fluffy" ' + (NB.cut === 'Other' ? '' : 'hidden') + ' value="' + (d && NB.cut === 'Other' ? esc(d.cut) : '') + '"></div>' +
      '<div class="field"><span>Add-ons</span><div class="opts" data-group="addons">' + ADDONS.map(function (a) { return '<button type="button" class="opt" data-v="' + a[0] + '">' + a[0] + '<small>+' + money(a[1]) + '</small></button>'; }).join('') + '</div></div>' +
      '<div class="row2"><label class="field"><span>Day</span><select class="inp" id="nbDate">' + dates.map(function (s) { var x = parse(s); return '<option value="' + s + '"' + (s === NB.date ? ' selected' : '') + '>' + DAYS[(x.getDay() + 6) % 7] + ' ' + x.getDate() + ' ' + MON3[x.getMonth()] + (s === ymd(TODAY_DATE) ? ' (today)' : '') + '</option>'; }).join('') + '</select></label>' +
      '<label class="field"><span>Notes for the groomer <small>optional</small></span><input class="inp" id="nbNotes" placeholder="Allergies, behaviour, anything to know" value="' + (d && d.allergy ? 'Allergy: ' + esc(d.allergy) : '') + '"></label></div>' +
      '<div class="field"><span>Time</span><div class="slots" id="nbSlots"></div></div>' +
      '<div class="list-row" style="border:0"><span>Text a confirmation to the owner</span><button type="button" class="switch on" id="nbText"></button></div>' +
      '</div><div class="modal-foot"><span class="note" id="nbTotal" style="margin-right:auto;align-self:center"></span><button class="btn" data-mclose>Cancel</button><button class="btn primary" id="nbSave">Save booking</button></div>');
    nbRefresh();
  };
  var nbRefresh = function () {
    var box = $('modalBox');
    $('nbSvc').innerHTML = SERVICES.map(function (s) { return '<button type="button" class="opt' + (NB.svc === s.k ? ' on' : '') + '" data-v="' + s.k + '">' + s.n + '<small>' + money(s.p[NB.size]) + ' · ' + s.mins + ' min</small></button>'; }).join('');
    $('nbCutWrap').hidden = !svc(NB.svc).cut;
    var s = svc(NB.svc), taken = bookingsFor(NB.date), dd = parse(NB.date), hr = HOURS[(dd.getDay() + 6) % 7], html = '';
    for (var t = hr.o; t <= hr.c - s.mins / 60; t += 0.5) {
      if (t >= 12 && t < 13) continue;
      var clash = taken.some(function (b) { return t < b.t + b.mins / 60 && t + s.mins / 60 > b.t; });
      if (NB.date === ymd(TODAY_DATE) && t <= NOW) clash = true;
      html += '<button type="button" data-t="' + t + '"' + (clash ? ' disabled' : '') + (String(NB.time) === String(t) ? ' class="on"' : '') + '>' + fmtT(t) + '</button>';
    }
    $('nbSlots').innerHTML = html || '<span class="note">No times left on this day.</span>';
    var total = s.p[NB.size] + NB.addons.reduce(function (a, n) { return a + ADDONS.filter(function (x) { return x[0] === n; })[0][1]; }, 0);
    $('nbTotal').textContent = 'Total ' + money(total);
    NB.total = total;
    box.querySelectorAll('.opts[data-group="size"] .opt').forEach(function (b) { b.classList.toggle('on', b.dataset.v === NB.size); });
  };
  $('modalBox').addEventListener('click', function (e) {
    var o = e.target.closest('.opt');
    if (o && NB) {
      var g = o.parentNode.dataset.group, v = o.dataset.v;
      if (g === 'addons') { var i = NB.addons.indexOf(v); if (i > -1) NB.addons.splice(i, 1); else NB.addons.push(v); o.classList.toggle('on'); }
      else if (g === 'cut') { NB.cut = v; o.parentNode.querySelectorAll('.opt').forEach(function (x) { x.classList.toggle('on', x === o); }); $('nbCutOther').hidden = v !== 'Other'; if (v === 'Other') $('nbCutOther').focus(); }
      else { NB[g] = v; if (g !== 'size') o.parentNode.querySelectorAll('.opt').forEach(function (x) { x.classList.toggle('on', x === o); }); }
      nbRefresh(); return;
    }
    var sl = e.target.closest('#nbSlots button');
    if (sl && !sl.disabled) { NB.time = sl.dataset.t; nbRefresh(); return; }
    if (e.target.id === 'nbText') { e.target.classList.toggle('on'); return; }
    if (e.target.id === 'nbSave') saveBooking();
    if (e.target.closest('.mcal')) mcalClick(e);
    if (e.target.id === 'clNotify') { e.target.classList.toggle('on'); clRefresh(); }
    if (e.target.id === 'clSave') saveClosure();
  });
  $('modalBox').addEventListener('change', function (e) {
    if (e.target.id === 'nbBreed') { var other = e.target.value === '__other'; $('nbOtherWrap').hidden = !other; if (other) $('nbOther').focus(); }
    if (e.target.id === 'nbDate') { NB.date = e.target.value; NB.time = ''; nbRefresh(); }
    if (e.target.id === 'clReason') clRefresh();
  });
  var saveBooking = function () {
    var dogName = $('nbDog').value.trim(), owner = $('nbOwner').value.trim(), breed = $('nbBreed').value;
    if (breed === '__other') breed = $('nbOther').value.trim();
    var miss = !owner ? 'the owner\'s name' : !dogName ? 'the dog\'s name' : !breed ? 'the breed' : (svc(NB.svc).cut && NB.cut === 'Other' && !$('nbCutOther').value.trim()) ? 'a description of the cut' : !NB.time ? 'a time' : '';
    if (miss) { toast('Add ' + miss + ' to save the booking'); return; }
    var d = parse(NB.date), when = DAYS[(d.getDay() + 6) % 7] + ' ' + d.getDate() + ' ' + MON3[d.getMonth()] + ' at ' + fmtT(+NB.time);
    closeModal();
    toast(dogName + ' booked for ' + when + ($('nbText') && $('nbText').classList.contains('on') ? '. Confirmation texted.' : '.'));
  };

  /* ---------- closures: pick a date range ---------- */
  var CL;
  var openClosure = function () {
    CL = { from: '', to: '', y: 2026, m: 11 };
    openModal('<h2>Close the salon for some dates</h2><p class="note">Pick the first and last day you\'re closed. Online booking blocks those days straight away.</p><div class="grid">' +
      '<div class="mcal" id="mcal"></div>' +
      '<div class="row2"><label class="field"><span>Reason</span><select class="inp" id="clReason"><option>Holiday</option><option>Christmas break</option><option>Training course</option><option>Renovations</option><option>Sick leave</option><option>Public holiday</option></select></label><div class="field"><span>Dates</span><b id="clRange" class="tnum" style="padding:10px 0">Pick a start date</b></div></div>' +
      '<div class="list-row" style="border:0"><span>Text clients booked in these dates<small id="clAff">They get a link to pick a new time</small></span><button type="button" class="switch on" id="clNotify"></button></div>' +
      '<div class="field" id="clMsgWrap"><span>What they\'ll get</span><div class="msg-preview" id="clMsg"></div></div>' +
      '</div><div class="modal-foot"><button class="btn" data-mclose>Cancel</button><button class="btn red" id="clSave" disabled>Save closure</button></div>');
    drawMcal(); clRefresh();
  };
  var drawMcal = function () {
    var first = new Date(CL.y, CL.m, 1), lead = (first.getDay() + 6) % 7, n = new Date(CL.y, CL.m + 1, 0).getDate();
    var h = '<div class="mcal-h"><button type="button" data-mnav="-1" aria-label="Previous month">‹</button><b>' + MONTHS[CL.m] + ' ' + CL.y + '</b><button type="button" data-mnav="1" aria-label="Next month">›</button></div><div class="mcal-g">' + ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(function (x) { return '<span class="dw">' + x + '</span>'; }).join('');
    for (var i = 0; i < lead; i++) h += '<span></span>';
    for (var dd = 1; dd <= n; dd++) {
      var s = ymd(new Date(CL.y, CL.m, dd)), cls = [];
      if (s < ymd(TODAY_DATE)) cls.push('past');
      if (s === ymd(TODAY_DATE)) cls.push('today');
      if (CL.from && (s === CL.from || s === CL.to)) cls.push('edge');
      else if (CL.from && CL.to && s > CL.from && s < CL.to) cls.push('in');
      if (closedOn(s)) cls.push('in');
      if (s > ymd(TODAY_DATE) && bookingsFor(s).length) cls.push('has');
      h += '<button type="button" class="' + cls.join(' ') + '" data-d="' + s + '"' + (s < ymd(TODAY_DATE) ? ' disabled' : '') + '>' + dd + '</button>';
    }
    $('mcal').innerHTML = h + '</div><p class="note" style="margin-top:6px">Days with a dot already have bookings.</p>';
  };
  var mcalClick = function (e) {
    var nav = e.target.closest('[data-mnav]');
    if (nav) { CL.m += +nav.dataset.mnav; if (CL.m < 0) { CL.m = 11; CL.y--; } if (CL.m > 11) { CL.m = 0; CL.y++; } drawMcal(); return; }
    var b = e.target.closest('[data-d]'); if (!b || b.disabled) return;
    var s = b.dataset.d;
    if (!CL.from || (CL.from && CL.to)) { CL.from = s; CL.to = ''; }
    else if (s < CL.from) { CL.to = CL.from; CL.from = s; }
    else CL.to = s;
    drawMcal(); clRefresh();
  };
  var clRefresh = function () {
    var to = CL.to || CL.from, has = !!CL.from;
    $('clRange').textContent = !has ? 'Pick a start date' : CL.to ? nice(CL.from) + ' to ' + nice(CL.to) : nice(CL.from) + ' (pick the last day, or save for one day)';
    var n = has ? countBetween(CL.from, to) : 0;
    $('clAff').textContent = has ? (n ? n + ' booking' + (n === 1 ? '' : 's') + ' in these dates. They get a link to pick a new time.' : 'No bookings in these dates yet.') : 'They get a link to pick a new time';
    var on = $('clNotify').classList.contains('on');
    $('clMsgWrap').hidden = !on;
    var reason = $('clReason').value.toLowerCase();
    $('clMsg').textContent = 'Hi Sarah, ' + SALON + ' is closed ' + (has ? (CL.to ? nice(CL.from) + ' to ' + nice(CL.to) : 'on ' + nice(CL.from)) : '[dates]') + ' for ' + (reason === 'sick leave' ? 'a few days' : 'a ' + reason) + ', so we need to move Bella’s groom. Tap here to pick a new time that suits you. Sorry for the hassle!';
    $('clSave').disabled = !has;
  };
  var saveClosure = function () {
    var to = CL.to || CL.from, n = countBetween(CL.from, to), notify = $('clNotify').classList.contains('on');
    CLOSURES.push({ from: CL.from, to: to, reason: $('clReason').value, notify: notify, affected: n });
    CLOSURES.sort(function (a, b) { return a.from < b.from ? -1 : 1; });
    closeModal(); RENDER.hours();
    toast('Closed ' + nice(CL.from) + (to !== CL.from ? ' to ' + nice(to) : '') + '. ' + (notify && n ? n + ' clients texted to rebook.' : 'Booking blocked for those days.'));
  };

  /* ---------- clicks across the page ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target, b;
    if ((b = t.closest('[data-bk]'))) return openBooking(b.dataset.bk);
    if ((b = t.closest('[data-dog]'))) return openDog(b.dataset.dog);
    if (t.closest('[data-close]')) return closeDrawer();
    if ((b = t.closest('[data-go]'))) return go(b.dataset.go);
    if ((b = t.closest('[data-toast]'))) return toast(b.dataset.toast);
    if ((b = t.closest('[data-quick]'))) return openNewBooking({ date: ymd(TODAY_DATE), time: String(+b.dataset.quick) });
    if ((b = t.closest('[data-bookdog]'))) { closeDrawer(); return openNewBooking({ dog: b.dataset.bookdog }); }
    if ((b = t.closest('[data-ready]'))) {
      var bk = TODAY.filter(function (x) { return x.id === b.dataset.ready; })[0]; bk.status = 'done';
      toast('Photo and ready text sent to ' + dog(bk.dog).owner.split(' ')[0]); RENDER.today(); openBooking(bk.id); return;
    }
    if ((b = t.closest('[data-checkin]'))) { var c = TODAY.filter(function (x) { return x.id === b.dataset.checkin; })[0]; TODAY.forEach(function (x) { if (x.status === 'now') x.status = 'done'; }); c.status = 'now'; toast(dog(c.dog).name + ' checked in'); RENDER.today(); openBooking(c.id); return; }
    if ((b = t.closest('[data-pay]'))) { var p = TODAY.filter(function (x) { return x.id === b.dataset.pay; })[0]; p.paid = true; toast(money(p.price) + ' paid by card'); RENDER.today(); openBooking(p.id); return; }
    if ((b = t.closest('[data-cal]'))) { calWeek = +b.dataset.cal === 0 ? 0 : calWeek + +b.dataset.cal; return RENDER.calendar(); }
    if ((b = t.closest('[data-filter]'))) { clientFilter = b.dataset.filter; return RENDER.clients(); }
    if ((b = t.closest('[data-year]'))) { insYear = +b.dataset.year; return RENDER.insights(); }
    if ((b = t.closest('[data-reply]'))) { var i = +b.dataset.reply, ta = document.querySelector('[data-rv="' + i + '"]'); if (!ta.value.trim()) return toast('Write a reply first'); REVIEWS[i].reply = ta.value.trim(); toast('Reply posted on Google'); return RENDER.reviews(); }
    if (t.id === 'addClosure') return openClosure();
    if ((b = t.closest('[data-delclose]'))) { CLOSURES.splice(+b.dataset.delclose, 1); toast('Closure removed. Those days are bookable again.'); return RENDER.hours(); }
    if ((b = t.closest('[data-day]'))) { var h = HOURS[+b.dataset.day]; h.on = !h.on; return RENDER.hours(); }
    if ((b = t.closest('[data-ph]'))) { WEB.photo = b.dataset.ph; document.querySelectorAll('#wPhotos button').forEach(function (x) { x.classList.toggle('on', x === b); }); $('pImg').src = IMG(WEB.photo, 900); return; }
    if ((b = t.closest('[data-col]'))) { WEB.col = b.dataset.col; document.querySelectorAll('#wSw button').forEach(function (x) { x.classList.toggle('on', x === b); }); $('pBtn').style.background = WEB.col; return; }
    if (t.id === 'wBanner') { WEB.banner = !WEB.banner; t.classList.toggle('on', WEB.banner); $('pBanner').classList.toggle('show', WEB.banner && !!CLOSURES[0]); return; }
    if (t.id === 'wSave') return toast('Published. Your website is updated.');
    if (t.id === 'newBooking') return openNewBooking();
    if (!t.closest('.search')) $('searchOut').classList.remove('show');
  });
  document.addEventListener('input', function (e) {
    if (e.target.id === 'wHead') { WEB.head = e.target.value; $('pHead').textContent = WEB.head || ' '; }
    if (e.target.dataset && e.target.dataset.price) { var k = e.target.dataset.price.split(':'), v = parseInt(e.target.value, 10); if (v > 0) { svc(k[0]).p[k[1]] = v; $('pPrices').innerHTML = priceRows(); } }
    if (e.target.id === 'search') {
      var qv = e.target.value.trim().toLowerCase(), out = $('searchOut');
      if (!qv) { out.classList.remove('show'); return; }
      var hits = DOGS.filter(function (d) { return (d.name + ' ' + d.owner + ' ' + d.breed).toLowerCase().indexOf(qv) > -1; });
      out.innerHTML = hits.length ? hits.map(function (d) { return '<button data-dog="' + d.id + '"><b>' + d.name + '</b><small>' + d.breed + ' · ' + d.owner + '</small></button>'; }).join('') : '<button disabled><small>No dogs or owners match "' + esc(qv) + '"</small></button>';
      out.classList.add('show');
    }
  });
  document.addEventListener('change', function (e) {
    var o = e.target.dataset && (e.target.dataset.o || e.target.dataset.c);
    if (o !== undefined && o !== null && view === 'hours') { var h = HOURS[+o]; if (e.target.dataset.o) h.o = +e.target.value; else h.c = +e.target.value; }
  });

  /* start on the view in the address, if any */
  var startV = (location.hash || '').slice(1);
  go(RENDER[startV] ? startV : 'today');
})();
