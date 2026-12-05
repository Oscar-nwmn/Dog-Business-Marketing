/* Phone: a small, reusable messages-app simulator.
   Phone.mount(el, opts) builds the markup and returns a controller.
   controller.run(async api => { ... }) plays a scripted sequence; starting a new
   run cancels the previous one, so fast clicks never tangle two conversations. */

(function (global) {
  var CANCELLED = { cancelled: true };

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  function nowLabel() {
    var d = new Date();
    var h = d.getHours(), m = d.getMinutes();
    var ap = h >= 12 ? 'pm' : 'am';
    h = h % 12 || 12;
    return h + ':' + (m < 10 ? '0' : '') + m;
  }

  function mount(host, opts) {
    opts = opts || {};
    var name = opts.name || 'Paws & Co';
    var initials = opts.initials || 'P&C';

    var phone = el('div', 'phone');
    var screen = el('div', 'phone-screen');
    screen.appendChild(el('div', 'phone-island'));

    var status = el('div', 'phone-status',
      '<span class="clock">' + nowLabel() + '</span>' +
      '<span class="icons"><i style="width:16px;height:9px"></i><i style="width:13px;height:9px;border-radius:3px"></i><i style="width:22px;height:10px;border-radius:3px"></i></span>');
    screen.appendChild(status);

    var head = el('div', 'phone-head',
      '<div class="phone-avatar">' + initials + '</div><div class="phone-name">' + name + '</div>');
    screen.appendChild(head);

    var thread = el('div', 'phone-thread');
    screen.appendChild(thread);

    var notif = el('div', 'phone-notif',
      '<div class="app"><svg viewBox="0 0 24 24" fill="#fff"><path d="M12 3C6.5 3 2 6.9 2 11.6c0 2.6 1.4 5 3.7 6.6L5 21.5l3.9-2c1 .3 2 .4 3.1.4 5.5 0 10-3.9 10-8.6S17.5 3 12 3z"/></svg></div>' +
      '<div style="flex:1"><strong><span class="n-title"></span><em>now</em></strong><div class="n-body"></div></div>');
    screen.appendChild(notif);

    var call = el('div', 'call-screen',
      '<div class="who"><span>calling</span><b>' + name + '</b><span class="call-state">mobile</span></div>' +
      '<div class="call-ring"><svg width="34" height="34" viewBox="0 0 24 24" fill="#fff"><path d="M6.6 10.8a15.1 15.1 0 006.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 013 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"/></svg></div>' +
      '<div class="call-end"><svg width="28" height="28" viewBox="0 0 24 24" fill="#fff"><path d="M12 9c-1.6 0-3.2.3-4.6.7v3.1c0 .4-.2.7-.6.9-1 .5-1.9 1.1-2.7 1.8-.2.2-.4.3-.7.3s-.5-.1-.7-.3L.3 13.1c-.2-.2-.3-.4-.3-.7s.1-.5.3-.7C3.3 8.9 7.4 7 12 7s8.7 1.9 11.7 4.7c.2.2.3.4.3.7s-.1.5-.3.7l-2.5 2.4c-.2.2-.4.3-.7.3s-.5-.1-.7-.3c-.8-.7-1.7-1.3-2.7-1.8-.3-.2-.6-.5-.6-.9V9.7C15.2 9.3 13.6 9 12 9z"/></svg></div>');
    screen.appendChild(call);

    phone.appendChild(screen);
    host.innerHTML = '';
    host.appendChild(phone);

    var token = 0;

    // keep the thread to what fits: drop the oldest messages once they slide under the header
    function trim() {
      var limit = thread.getBoundingClientRect().top + 6;
      while (thread.children.length > 1 && thread.firstElementChild.getBoundingClientRect().top < limit) {
        thread.removeChild(thread.firstElementChild);
      }
    }

    function makeApi(myToken) {
      function alive() { if (myToken !== token) throw CANCELLED; }
      function wait(ms) {
        return new Promise(function (res, rej) {
          setTimeout(function () { myToken === token ? res() : rej(CANCELLED); }, ms);
        });
      }
      function push(node) {
        alive();
        thread.appendChild(node);
        trim();
        return node;
      }
      var api = {
        wait: wait,
        clear: function () { alive(); thread.innerHTML = ''; hideNotif(); call.classList.remove('show'); },
        time: function (label) { return push(el('div', 'msg-time', label)); },
        typing: async function (ms) {
          var t = push(el('div', 'typing', '<i></i><i></i><i></i>'));
          await wait(ms || 900);
          if (t.parentNode) t.parentNode.removeChild(t);
        },
        say: async function (html, o) {
          o = o || {};
          if (o.typing !== false) await api.typing(o.typingMs || 850);
          var b = push(el('div', 'bubble in', html));
          if (o.chips) {
            var row = el('div', 'chips');
            o.chips.forEach(function (c) {
              var btn = el('button', 'chip', c);
              btn.type = 'button';
              btn.addEventListener('click', function () { if (o.onChip) o.onChip(c, btn); });
              row.appendChild(btn);
            });
            b.appendChild(row);
            trim();
          }
          if (o.rating) {
            var r = el('div', 'rate');
            for (var i = 1; i <= 5; i++) (function (n) {
              var s = el('button', '', '★');
              s.type = 'button';
              s.setAttribute('aria-label', n + ' star' + (n > 1 ? 's' : ''));
              s.addEventListener('mouseenter', function () { paint(n); });
              s.addEventListener('click', function () { paint(n, true); if (o.onRate) o.onRate(n); });
              r.appendChild(s);
            })(i);
            var locked = 0;
            function paint(n, lock) {
              if (lock) locked = n;
              Array.prototype.forEach.call(r.children, function (c, idx) { c.classList.toggle('on', idx < n); });
            }
            r.addEventListener('mouseleave', function () { paint(locked); });
            b.appendChild(r);
            trim();
          }
          return b;
        },
        reply: async function (html) {
          await wait(350);
          return push(el('div', 'bubble out', html));
        },
        photo: async function (src, alt) {
          await api.typing(1200);
          var b = el('div', 'bubble photo');
          var img = new Image();
          img.onload = trim;
          img.src = src; img.alt = alt || '';
          b.appendChild(img);
          push(b);
          return b;
        },
        notify: async function (title, body, ms) {
          alive();
          notif.querySelector('.n-title').textContent = title;
          notif.querySelector('.n-body').textContent = body;
          notif.classList.add('show');
          await wait(ms || 2200);
          hideNotif();
          await wait(350);
        },
        call: async function (ms) {
          alive();
          call.querySelector('.call-state').textContent = 'ringing';
          call.classList.add('show');
          await wait(ms || 2600);
          call.querySelector('.call-state').textContent = 'no answer';
          await wait(900);
          call.classList.remove('show');
          await wait(400);
        }
      };
      return api;
    }

    function hideNotif() { notif.classList.remove('show'); }

    // keep the clock honest
    setInterval(function () { status.querySelector('.clock').textContent = nowLabel(); }, 30000);

    return {
      el: phone,
      run: function (script) {
        token++;
        var api = makeApi(token);
        return Promise.resolve()
          .then(function () { return script(api); })
          .catch(function (e) { if (e !== CANCELLED) console.error(e); });
      },
      stop: function () { token++; }
    };
  }

  global.Phone = { mount: mount };
})(window);
