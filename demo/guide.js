/* Explainer layer for the Paws & Co example site.
   Guide markers on every feature, a step by step tour, a welcome card,
   and a working owner admin that edits the page live. */
(function () {
  if (document.documentElement.classList.contains('embed')) return;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var P = window.Paws;

  var EVERY = 'Included in every plan';
  var GROWTH = 'Growth plan';
  var GUIDE = {
    'book-online': { t: 'Online booking, open 24/7', c: 'A clear Book button on every page. Clients choose a service, a time and tell you about their dog in under a minute, even at 10pm.', o: 'Bookings land straight in your calendar and admin. You only ever offer times you actually have free.', plan: EVERY, act: ['Try booking now', function () { close(); P.goBooking(); }] },
    'next-free':   { t: 'Live availability', c: 'Owners see your next free spot right on the homepage, which nudges them to book now instead of later.', o: 'It updates itself from your calendar. Block out time in your admin and it changes instantly.', plan: EVERY },
    'rating':      { t: 'Your Google rating, front and centre', c: 'New visitors see your star rating and review count before they even scroll. It builds trust in seconds.', o: 'Pulled from your Google Business Profile automatically, so it grows as new reviews come in.', plan: EVERY },
    'phone':       { t: 'Missed-call text-back', c: 'If you can’t answer, the caller gets a friendly text within seconds with a link to book or a promise of a call back.', o: 'Works on your existing number. Callers stop ringing the next groomer while you finish a clip.', plan: GROWTH, act: ['Try a missed call', function () { close(); P.missedCall(); }] },
    'prices':      { t: 'Prices by dog size', c: 'Owners pick their dog’s size and see exactly what they’ll pay. No awkward surprises at pickup.', o: 'Change any price, add services or create packages yourself from your admin, whenever you like.', plan: EVERY, act: ['Change a price in the admin', function () { close(); openOwner('site'); }] },
    'steps':       { t: 'Your visit, explained', c: 'New clients know exactly what to expect, which takes the nerves out of a first visit.', o: 'Fewer questions on the phone, and a clear promise of the photo text that sets you apart.', plan: EVERY },
    'booking':     { t: 'A booking flow made for groomers', c: 'Four simple steps: service and add-ons, dog details, a day and time, then contact details. Go ahead and try it.', o: 'Every booking saves a dog profile with breed, size and temperament, so you know exactly who’s coming. Add-ons lift your average spend.', plan: EVERY },
    'texts':       { t: 'Every text, sent automatically', c: 'A confirmation, a reminder the day before, a photo at pickup, a review request and a rebooking reminder, all using their dog’s name.', o: 'You never type a thing. Each message is timed for that dog, and you can tweak the wording any time.', plan: EVERY },
    'club':        { t: 'A loyalty card, built to order', c: 'Stamps add up automatically each visit, and owners get a text when their free groom is ready. Tap Add a visit to try it.', o: 'This is an example of a custom feature. Loyalty rewards, memberships and packages can all be built around how you work.', plan: 'Custom feature' },
    'gallery':     { t: 'A gallery you update yourself', c: 'Fresh photos of happy dogs show the quality of your work better than any words. Tap a photo to see it full size.', o: 'Upload new grooms straight from your phone in the admin. They appear on the site instantly.', plan: EVERY },
    'reviews':     { t: 'More Google reviews, automatically', c: 'An hour after pickup, every client gets a friendly text with a one-tap link to your Google review page.', o: 'New reviews show on your site automatically, and you reply to them from your admin. Lower ratings alert you first.', plan: EVERY, act: ['Reply to a review', function () { close(); openOwner('reviews'); }] },
    'gift':        { t: 'Gift cards, sold online', c: 'Anyone can buy a gift card in seconds and it’s emailed straight away. Perfect for birthdays and new puppy parents.', o: 'Money in before the groom even happens. Cards are tracked in your admin and redeemed at checkout.', plan: GROWTH },
    'hours':       { t: 'Hours, holidays and directions', c: 'Opening hours with today highlighted, your address, a map and one-tap calling.', o: 'Change your hours or switch on a holiday banner from your admin in seconds.', plan: EVERY, act: ['Turn on a holiday banner', function () { close(); openOwner('site'); }] }
  };
  var ORDER = ['book-online', 'next-free', 'rating', 'phone', 'prices', 'steps', 'booking', 'texts', 'club', 'gallery', 'reviews', 'gift', 'hours'];

  var SPARK = '<svg viewBox="0 0 24 24"><path d="M12 3c.6 4.2 2.8 6.4 7 7-4.2.6-6.4 2.8-7 7-.6-4.2-2.8-6.4-7-7 4.2-.6 6.4-2.8 7-7z" fill="currentColor"/></svg>';

  /* ---------- markers ---------- */
  var anchors = {};
  $$('[data-guide]').forEach(function (el) {
    var key = el.getAttribute('data-guide');
    if (!GUIDE[key]) return;
    anchors[key] = el;
    if (getComputedStyle(el).position === 'static') el.classList.add('g-anchor');
    var dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'g-dot';
    dot.setAttribute('aria-label', 'How this works: ' + GUIDE[key].t);
    dot.innerHTML = SPARK + '<span class="g-tip">How this works</span>';
    var pos = el.getAttribute('data-gpos') || 'tr';
    var o = '-14px';
    if (pos.indexOf('t') === 0) dot.style.top = o; else dot.style.bottom = o;
    if (pos.charAt(1) === 'r') dot.style.right = o; else dot.style.left = o;
    if (pos.charAt(1) === 'l') { dot.querySelector('.g-tip').style.left = 'calc(100% + 10px)'; }
    dot.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); tourIdx = -1; open(key); });
    el.appendChild(dot);
    el._dot = dot;
  });

  /* ---------- popover ---------- */
  var pop = $('#gPop'), current = null, tourIdx = -1;
  var gNav = $('#gNav'), gPrev = $('#gPrev'), gNext = $('#gNext'), gCount = $('#gCount');
  var actBtn = document.createElement('button');
  actBtn.type = 'button'; actBtn.className = 'btn btn-soft';
  actBtn.style.cssText = 'padding:9px 15px;font-size:.86rem';

  function place() {
    if (!current) return;
    var el = anchors[current];
    var r = el.getBoundingClientRect();
    var pw = pop.offsetWidth, ph = pop.offsetHeight, vw = window.innerWidth, vh = window.innerHeight;
    var top, left;
    var tall = r.height > vh * 0.45;
    if (!tall && r.bottom + 14 + ph < vh) { top = r.bottom + 14; left = r.left; }
    else if (!tall && r.top - 14 - ph > 0) { top = r.top - 14 - ph; left = r.left; }
    else if (r.left - pw - 18 > 12) { left = r.left - pw - 18; top = Math.min(Math.max(12, r.top), vh - ph - 12); }
    else if (r.right + pw + 18 < vw - 12) { left = r.right + 18; top = Math.min(Math.max(12, r.top), vh - ph - 12); }
    else { top = Math.max(12, vh - ph - 12); left = r.left; }
    left = Math.min(Math.max(12, left), vw - pw - 12);
    pop.style.top = top + 'px';
    pop.style.left = left + 'px';
  }

  function open(key) {
    var g = GUIDE[key]; if (!g) return;
    current = key;
    $('#gTitle').textContent = g.t;
    $('#gClient').textContent = g.c;
    $('#gOwner').textContent = g.o;
    var plan = $('#gPlan'); plan.textContent = g.plan; plan.className = 'g-plan' + (g.plan === GROWTH ? ' growth' : '');
    // footer: tour controls, or a single action / close
    gNav.innerHTML = '';
    if (g.act) { actBtn.textContent = g.act[0]; actBtn.onclick = g.act[1]; gNav.appendChild(actBtn); }
    if (tourIdx >= 0) {
      gCount.textContent = (tourIdx + 1) + ' of ' + ORDER.length;
      gNav.appendChild(gCount);
      gPrev.style.display = tourIdx === 0 ? 'none' : '';
      gNav.appendChild(gPrev);
      gNext.textContent = tourIdx === ORDER.length - 1 ? 'Finish' : 'Next';
      gNav.appendChild(gNext);
    } else {
      gNext.textContent = 'Got it';
      gNav.appendChild(gNext);
    }
    if (anchors[key]._dot) anchors[key]._dot.classList.add('seen');
    pop.classList.add('open');
    requestAnimationFrame(place);
  }
  function close() { pop.classList.remove('open'); current = null; tourIdx = -1; }

  function tourGo(i) {
    tourIdx = i;
    var key = ORDER[i], el = anchors[key];
    pop.classList.remove('open');
    var r = el.getBoundingClientRect();
    var target = window.scrollY + r.top - Math.max(110, (window.innerHeight - r.height) / 2 - 120);
    window.scrollTo({ top: Math.max(0, target), behavior: 'smooth' });
    setTimeout(function () { if (tourIdx === i) open(key); }, 650);
  }

  gNext.addEventListener('click', function () {
    if (tourIdx >= 0 && tourIdx < ORDER.length - 1) tourGo(tourIdx + 1);
    else if (tourIdx === ORDER.length - 1) { close(); openOwner('bookings'); P.toast('Last stop: this is the admin every salon owner gets.'); }
    else close();
  });
  gPrev.addEventListener('click', function () { if (tourIdx > 0) tourGo(tourIdx - 1); });
  $('#gClose').addEventListener('click', close);
  window.addEventListener('scroll', place, { passive: true });
  window.addEventListener('resize', place);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { close(); closeOwner(); closeWelcome(); } });
  document.addEventListener('click', function (e) {
    if (!current || tourIdx >= 0) return;
    if (pop.contains(e.target) || e.target.closest('.g-dot')) return;
    close();
  });

  function startTour() { closeWelcome(); closeOwner(); setMarkers(true); tourGo(0); }
  $('#tourBtn').addEventListener('click', startTour);
  $('#mTour').addEventListener('click', startTour);

  /* ---------- marker toggle ---------- */
  var tgl = $('#guideToggle');
  function setMarkers(on) {
    document.documentElement.classList.toggle('guide-off', !on);
    tgl.textContent = on ? 'Hide markers' : 'Show markers';
    tgl.setAttribute('aria-pressed', on ? 'true' : 'false');
  }
  tgl.addEventListener('click', function () { setMarkers(document.documentElement.classList.contains('guide-off')); if (current) close(); });

  /* ---------- welcome ---------- */
  var welcome = $('#gWelcome');
  function closeWelcome() { welcome.classList.remove('open'); }
  var seen = false;
  try { seen = sessionStorage.getItem('pc-welcome') === '1'; } catch (e) {}
  if (!seen) setTimeout(function () { welcome.classList.add('open'); }, 700);
  function markSeen() { try { sessionStorage.setItem('pc-welcome', '1'); } catch (e) {} }
  $('#gwTour').addEventListener('click', function () { markSeen(); startTour(); });
  $('#gwExplore').addEventListener('click', function () { markSeen(); closeWelcome(); });
  welcome.addEventListener('click', function (e) { if (e.target === welcome) { markSeen(); closeWelcome(); } });

  /* ---------- owner admin ---------- */
  var own = $('#own'), scrim = $('#ownScrim');
  function openOwner(tab) {
    close();
    own.classList.add('open'); scrim.classList.add('open'); own.setAttribute('aria-hidden', 'false');
    if (tab) showTab(tab);
  }
  function closeOwner() { own.classList.remove('open'); scrim.classList.remove('open'); own.setAttribute('aria-hidden', 'true'); }
  function showTab(t) {
    $$('.own-tabs button', own).forEach(function (b) { b.classList.toggle('on', b.dataset.ov === t); });
    $$('.own-view', own).forEach(function (v) { v.classList.toggle('on', v.dataset.ov === t); });
  }
  $('#ownerBtn').addEventListener('click', function () { openOwner('bookings'); });
  $('#ownClose').addEventListener('click', closeOwner);
  scrim.addEventListener('click', closeOwner);
  $$('.own-tabs button', own).forEach(function (b) { b.addEventListener('click', function () { showTab(b.dataset.ov); }); });
  $('#seeAdminBtn').addEventListener('click', function () { openOwner('bookings'); });

  var savedEl = $('#ownSaved'), savedT;
  function saved() { savedEl.classList.add('show'); clearTimeout(savedT); savedT = setTimeout(function () { savedEl.classList.remove('show'); }, 1500); }

  $('#oHead').addEventListener('input', function (e) { P.setHeadline(e.target.value || ' '); saved(); });
  $('#oPhotos').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    $$('button', this).forEach(function (x) { x.classList.toggle('on', x === b); });
    P.setHeroPhoto(b.dataset.src); saved();
  });
  $('#oPrice').addEventListener('input', function (e) {
    var v = Math.max(20, Math.min(400, parseInt(e.target.value, 10) || 0));
    if (e.target.value) { P.setFullPrice(v); saved(); }
  });
  $('#oColours').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    $$('button', this).forEach(function (x) { x.classList.toggle('on', x === b); });
    P.setBrand(b.dataset.c); saved();
  });
  $('#oHoliday').addEventListener('click', function () {
    var on = this.classList.toggle('on');
    this.setAttribute('aria-pressed', on ? 'true' : 'false');
    P.setHoliday(on); saved();
  });

  var revLeft = 2;
  $$('[data-oreply]', own).forEach(function (b) {
    b.addEventListener('click', function () {
      var card = b.closest('.own-review');
      $('.r-out', card).textContent = 'You replied: ' + b.dataset.oreply;
      b.parentNode.innerHTML = '<span class="own-tag">Replied, now public on Google</span>';
      revLeft--;
      var c = $('#ownRevCount');
      if (revLeft > 0) c.textContent = revLeft; else c.remove();
    });
  });

  /* bookings made on the site appear in the admin */
  var bookedCount = 0, extra = 0;
  P.onBooked(function (bk) {
    bookedCount++;
    var list = $('#ownNew');
    if (bookedCount === 1) list.innerHTML = '';
    var row = document.createElement('div');
    row.className = 'own-row mine';
    var d = bk.date;
    var day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()] + ' ' + d.getDate();
    row.innerHTML = '<span class="t">' + day + '</span><span class="w"><b></b><small></small></span><span class="own-tag new">Just booked</span>';
    $('b', row).textContent = bk.dog + ', ' + bk.time;
    $('small', row).textContent = bk.breed + ', ' + bk.size.toLowerCase() + '. ' + bk.service + (bk.addons.length ? ' + ' + bk.addons.join(', ').toLowerCase() : '') + '. $' + bk.total + '. ' + bk.temper + '.';
    list.insertBefore(row, list.firstChild);
    extra += bk.total;

    var msgs = $('#ownMsgs');
    var ICONS = { msg: 'M7 17l-3 3V6a2 2 0 012-2h12a2 2 0 012 2v9a2 2 0 01-2 2z', bell: 'M12 3a6 6 0 00-6 6v3.5L4.5 16h15L18 12.5V9a6 6 0 00-6-6zM10 19a2 2 0 004 0', cam: 'M3.5 9.5a2.5 2.5 0 012.5-2.5h12a2.5 2.5 0 012.5 2.5V17a2.5 2.5 0 01-2.5 2.5H6A2.5 2.5 0 013.5 17zM12 10a3.2 3.2 0 100 6.4 3.2 3.2 0 000-6.4z', star: 'M12 4l2.5 5 5.5.8-4 3.9 1 5.5L12 16.6 7 19.2l1-5.5-4-3.9 5.5-.8z', cal: 'M3.5 8.5A3.5 3.5 0 017 5h10a3.5 3.5 0 013.5 3.5V17a3.5 3.5 0 01-3.5 3.5H7A3.5 3.5 0 013.5 17zM3.5 10h17' };
    var html = '<div class="own-row" style="display:block;padding:6px 14px">';
    bk.schedule.forEach(function (m) {
      html += '<div class="own-msg"><span class="ic"><svg viewBox="0 0 24 24" fill="none"><path d="' + ICONS[m.icon] + '" stroke="#3E6B52" stroke-width="1.8" stroke-linejoin="round"/></svg></span><div style="flex:1;min-width:0"><b></b><small></small><p></p></div></div>';
    });
    html += '</div>';
    var wrap = document.createElement('div');
    wrap.innerHTML = '<div class="own-h" style="margin-top:0"></div>' + html;
    $('.own-h', wrap).textContent = 'For ' + bk.owner + ' and ' + bk.dog;
    var rows = $$('.own-msg', wrap);
    bk.schedule.forEach(function (m, i) {
      $('b', rows[i]).textContent = m.title;
      $('small', rows[i]).textContent = m.when;
      $('p', rows[i]).textContent = m.text;
    });
    if (bookedCount === 1) msgs.innerHTML = '';
    msgs.insertBefore(wrap, msgs.firstChild);

    // a gentle nudge, without covering the phone while the texts play
    setTimeout(function () { P.toast('Watch the phone. This booking is also waiting in the owner admin.'); }, 1200);
  });
})();
