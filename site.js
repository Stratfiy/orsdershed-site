(function(){
  // product-screen tabs on the home page
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
  function pick(t, focus){
    tabs.forEach(function(x){
      var on = x === t;
      x.setAttribute('aria-selected', String(on));
      x.tabIndex = on ? 0 : -1;
      var p = document.getElementById(x.getAttribute('aria-controls'));
      if (p) p.classList.toggle('on', on);
    });
    if (focus) t.focus();
  }
  tabs.forEach(function(t, i){
    t.addEventListener('click', function(){ pick(t); });
    t.addEventListener('keydown', function(e){
      var d = (e.key === 'ArrowDown' || e.key === 'ArrowRight') ? 1 : (e.key === 'ArrowUp' || e.key === 'ArrowLeft') ? -1 : 0;
      if (d){ e.preventDefault(); pick(tabs[(i + d + tabs.length) % tabs.length], true); }
    });
  });
  // hero footage, when the build found one: no motion for people who ask for less
  var v = document.getElementById('heroVid');
  if (v){
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches){ v.removeAttribute('autoplay'); v.pause(); }
    else { var p = v.play(); if (p && p.catch) p.catch(function(){}); }
  }
  // phone menu closes on Escape or after a tap outside it
  var m = document.querySelector('.menu');
  if (m){
    document.addEventListener('keydown', function(e){ if (e.key === 'Escape') m.removeAttribute('open'); });
    document.addEventListener('click', function(e){ if (m.hasAttribute('open') && !m.contains(e.target)) m.removeAttribute('open'); });
  }
  // ---- forms: they post to the company's Floor through /api/floor/ -----------------------

  // ---- Excel and CSV lists: Floor takes ZIP, so wrap them in a ZIP before sending ----------
  var CRC = (function(){ var t = [], c, n, k; for (n = 0; n < 256; n++){ c = n; for (k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(b){ var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zipOne(name, data){
    var nm = new TextEncoder().encode(name), crc = crc32(data), sz = data.length;
    var lh = new DataView(new ArrayBuffer(30)), ch = new DataView(new ArrayBuffer(46)), end = new DataView(new ArrayBuffer(22));
    lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint32(14, crc, true); lh.setUint32(18, sz, true); lh.setUint32(22, sz, true); lh.setUint16(26, nm.length, true);
    ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint32(16, crc, true); ch.setUint32(20, sz, true); ch.setUint32(24, sz, true); ch.setUint16(28, nm.length, true);
    var cdOff = 30 + nm.length + sz, cdLen = 46 + nm.length;
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, 1, true); end.setUint16(10, 1, true); end.setUint32(12, cdLen, true); end.setUint32(16, cdOff, true);
    return new Blob([lh, nm, data, ch, nm, end], { type: 'application/zip' });
  }
  Array.prototype.forEach.call(document.querySelectorAll('form[data-floor] input[type="file"]'), function(inp){
    inp.addEventListener('change', function(){
      var f = inp.files[0];
      if (!f || !/\.(xlsx|xls|csv)$/i.test(f.name) || !window.DataTransfer) return;
      f.arrayBuffer().then(function(buf){
        var z = new File([zipOne(f.name, new Uint8Array(buf))], f.name.replace(/\.[^.]+$/, '') + '.zip', { type: 'application/zip' });
        var dt = new DataTransfer(); dt.items.add(z); inp.files = dt.files;
      });
    });
  });
  var API = '/api/floor/';
  var MAX = 4 * 1024 * 1024;

  // ---- catalogue: live prices from Floor; the section stays hidden if Floor does not answer -----
  var pbox = document.querySelector('[data-prices]');
  if (pbox){
    var pin = pbox.querySelector('#pq'), pbody = pbox.querySelector('tbody'), pnone = pbox.querySelector('.pnone'), ptimer;
    var inr = function(v){ return '\u20B9' + Number(v).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
    var cell = function(tr, text, cls){ var td = document.createElement('td'); if (cls) td.className = cls; td.textContent = text; tr.appendChild(td); return td; };
    var loadPrices = function(q, first){
      fetch(API + 'prices/?q=' + encodeURIComponent(q || ''))
        .then(function(r){ return r.ok ? r.json() : { ok: false }; })
        .then(function(res){
          if (!res || !res.ok) return;
          if (first && !res.items.length) return;
          pbox.hidden = false;
          pbody.textContent = '';
          res.items.forEach(function(it){
            var tr = document.createElement('tr');
            var td = cell(tr, it.name); var sm = document.createElement('small'); sm.textContent = [it.code, it.hsn && 'HSN ' + it.hsn].filter(Boolean).join(' \u00B7 '); td.appendChild(document.createElement('br')); td.appendChild(sm);
            cell(tr, inr(it.price) + (it.gst ? ' + ' + it.gst + '% GST' : ''), 'n');
            cell(tr, it.stock === null ? 'On order' : it.stock > 0 ? it.stock.toLocaleString('en-IN') + ' \u00B7 ships in ' + it.ships_in + 'd' : 'Made on order', 'n');
            var a = document.createElement('a'); a.href = it.url; a.className = 'btn sm'; a.textContent = 'Buy'; a.rel = 'noopener'; cell(tr, '').appendChild(a);
            pbody.appendChild(tr);
          });
          pnone.hidden = res.items.length > 0;
        }).catch(function(){});
    };
    loadPrices('', true);
    pin.addEventListener('input', function(){ clearTimeout(ptimer); ptimer = setTimeout(function(){ loadPrices(pin.value); }, 300); });
  }
  var portal = /[?&]for=buyer-portal\b/.test(location.search) && document.querySelector('form[data-floor="lead"] [name="kind"][value="quote"]');
  if (portal){
    document.body.classList.add('portal');
    portal.value = 'portal';
    Array.prototype.forEach.call(document.querySelectorAll('[data-portal]'), function(el){ el.textContent = el.getAttribute('data-portal'); });
    document.title = 'Request buyer portal access | OrderShed';
  }
  function cameFrom(){
    try { var r = new URL(document.referrer); if (r.host === location.host && r.pathname !== location.pathname) return ' (from ' + r.pathname + ')'; } catch (e) {}
    return '';
  }
  var sellType = document.querySelector('form[data-floor="seller"] [name="type"]'), wanted = /[?&]type=(manufacturer|distributor)\b/.exec(location.search);
  if (sellType && wanted) sellType.value = wanted[1];
  Array.prototype.forEach.call(document.querySelectorAll('form[data-floor]'), function(form){
    var msg = form.querySelector('.fmsg'), btn = form.querySelector('button[type="submit"]');
    form.addEventListener('submit', function(e){
      e.preventDefault();
      msg.textContent = '';
      var bad = null;
      Array.prototype.forEach.call(form.querySelectorAll('input,select,textarea'), function(f){
        var hidden = f.offsetParent === null;
        var ok = hidden || f.checkValidity();
        f.classList.toggle('bad', !ok);
        if (!ok && !bad) bad = f;
      });
      if (bad){ if (window.osTrack) window.osTrack('form_blocked', { form: form.getAttribute('data-floor'), field: bad.name }); msg.textContent = 'Please fill in the highlighted fields.'; bad.focus(); return; }
      if (form.getAttribute('data-floor') === 'book' && !form.elements.start.value){ msg.textContent = 'Please choose a day and a time.'; return; }
      var file = form.querySelector('input[type="file"]');
      if (file && file.files[0] && file.files[0].size > MAX){ msg.textContent = 'That file is larger than 4 MB. Please send a smaller one.'; return; }
      var data = new FormData();
      var many = {};
      Array.prototype.forEach.call(form.elements, function(f){
        if (!f.name || f.type === 'submit') return;
        if (f.offsetParent === null && f.type !== 'hidden' && f.name !== 'website') return;
        if (f.type === 'checkbox'){ if (f.checked) (many[f.name] = many[f.name] || []).push(f.value); return; }
        if (f.type === 'file'){ if (f.files[0]) data.append(f.name, f.files[0]); return; }
        data.append(f.name, f.value);
      });
      Object.keys(many).forEach(function(k){ if (k !== 'nda') data.append(k, many[k].join(', ')); });
      if (many.nda){ data.set('details', (data.get('details') || '') + '\n\nAsked for files to be handled under the mutual NDA.'); }
      data.append('page', location.pathname + cameFrom());
      btn.disabled = true;
      var label = btn.textContent; btn.textContent = 'Sending';
      fetch(API + form.getAttribute('data-floor') + '/', { method: 'POST', body: data })
        .then(function(r){ return r.json().catch(function(){ return { ok: false }; }); })
        .then(function(res){
          if (res && res.ok){
            var done = document.createElement('div');
            done.className = 'fform fdone'; done.setAttribute('role', 'status'); done.tabIndex = -1;
            var isJob = form.getAttribute('data-floor') === 'apply';
            if (form.getAttribute('data-floor') === 'book'){
              done.innerHTML = '<h3></h3><p></p>';
              done.firstChild.textContent = 'Your call is booked';
              done.lastChild.textContent = (res.when ? res.when + '. ' : '') + 'A confirmation is on its way to your email.';
              form.replaceWith(done); done.focus();
              if (window.va) window.va('event', { name: 'form_sent', data: { form: 'booking' } }); if (window.osTrack) window.osTrack('form_sent', { form: form.getAttribute('data-floor'), kind: (form.querySelector('[name="kind"]') || {}).value });
              return;
            }
            if (form.getAttribute('data-floor') === 'seller'){
              done.innerHTML = '<h3></h3><p></p>';
              done.firstChild.textContent = res.already ? 'We already have your details' : 'You are signed up';
              done.lastChild.textContent = 'We will check your company and write to you at the email you gave. Enquiries in your categories come to the same address.';
              form.replaceWith(done); done.focus();
              if (window.va) window.va('event', { name: 'form_sent', data: { form: 'seller' } }); if (window.osTrack) window.osTrack('form_sent', { form: form.getAttribute('data-floor'), kind: (form.querySelector('[name="kind"]') || {}).value });
              return;
            }
            done.innerHTML = '<h3></h3><p></p>';
            done.firstChild.textContent = isJob ? (res.already ? 'We already have your application' : 'Application received') : 'Thank you. We have it.';
            done.lastChild.textContent = isJob ? 'Someone from the team will read it and write to you if there is a fit.'
              : (portal ? 'We will write to you about your login.' : form.querySelector('[name="kind"]').value === 'floor' ? 'We will call you to arrange a visit.' : 'Someone from our team will write to you soon.');
            form.replaceWith(done); done.focus();
            if (window.va) window.va('event', { name: 'form_sent', data: { form: isJob ? 'job' : form.querySelector('[name="kind"]').value } }); if (window.osTrack) window.osTrack('form_sent', { form: form.getAttribute('data-floor'), kind: (form.querySelector('[name="kind"]') || {}).value });
            return;
          }
          throw new Error(res && res.error ? res.error : '');
        })
        .catch(function(err){
          btn.disabled = false; btn.textContent = label;
          if (window.osTrack) window.osTrack('form_failed', { form: form.getAttribute('data-floor') });
          msg.textContent = (err && err.message) || 'That did not go through. Please try again, or email office@nautomationlabs.com.';
        });
    });
  });
  // ---- careers: open roles come live from Floor's Recruitment ----------------------------
  var roles = document.getElementById('roles');
  if (roles){
    var select = document.getElementById('roleSelect');
    var clean = function(html){
      var t = document.createElement('template'); t.innerHTML = html;
      Array.prototype.forEach.call(t.content.querySelectorAll('script,style,iframe,object,embed,form,img,link,meta'), function(n){ n.remove(); });
      Array.prototype.forEach.call(t.content.querySelectorAll('*'), function(n){
        Array.prototype.slice.call(n.attributes).forEach(function(a){
          if (a.name === 'href' && /^(https?:|mailto:)/i.test(a.value)) return;
          n.removeAttribute(a.name);
        });
      });
      return t.content;
    };
    fetch(API + 'jobs/').then(function(r){ return r.json(); }).then(function(res){
      if (!res.ok) throw new Error();
      roles.textContent = '';
      if (!res.jobs.length){ roles.innerHTML = '<p class="note">No open roles right now. You can still write to us at office@nautomationlabs.com.</p>'; return; }
      res.jobs.forEach(function(j){
        var d = document.createElement('details'); d.className = 'role';
        var s = document.createElement('summary'), h = document.createElement('h3'), m = document.createElement('span');
        h.textContent = j.name; m.textContent = 'Details';
        s.appendChild(h); s.appendChild(m); d.appendChild(s);
        var b = document.createElement('div'); b.className = 'body';
        b.appendChild(clean(j.description || ''));
        var a = document.createElement('a'); a.className = 'btn'; a.href = '#apply'; a.textContent = 'Apply for this role';
        a.addEventListener('click', function(){ select.value = String(j.id); });
        b.appendChild(a); d.appendChild(b); roles.appendChild(d);
        var o = document.createElement('option'); o.value = j.id; o.textContent = j.name; select.appendChild(o);
      });
    }).catch(function(){
      roles.innerHTML = '<p class="note">The list of roles did not load. Please refresh, or write to us at office@nautomationlabs.com.</p>';
    });
  }
  // ---- call booking: Calendly -------------------------------------------------------------
  // /book/ shows the calendar on the page. Every other link to /book/ opens it as a popup.
  // Calendly's files load only when someone goes to book, so no other visit touches Calendly.
  var CALL = 'https://calendly.com/nautomationlabs/nautomationlabs-discovery-call';
  var callUrl = CALL + '?utm_source=ordershed.com&utm_content=' + encodeURIComponent(location.pathname), callReady;
  function loadCalendly(){
    return callReady = callReady || new Promise(function(ok, no){
      var c = document.createElement('link'); c.rel = 'stylesheet'; c.href = 'https://assets.calendly.com/assets/external/widget.css'; document.head.appendChild(c);
      var s = document.createElement('script'); s.src = 'https://assets.calendly.com/assets/external/widget.js'; s.async = true;
      s.onload = function(){ window.Calendly ? ok() : no(); }; s.onerror = no; document.head.appendChild(s);
      setTimeout(no, 8000);
    });
  }
  var callBox = document.getElementById('callBox');
  if (callBox){
    loadCalendly().then(function(){
      callBox.textContent = '';
      window.Calendly.initInlineWidget({ url: callUrl, parentElement: callBox, resize: true });
    }).catch(function(){});   // the plain link inside the box stays
  }
  Array.prototype.forEach.call(document.querySelectorAll('main a[href^="/book/"], footer a[href^="/book/"]'), function(a){
    a.addEventListener('click', function(e){
      if (callBox || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      loadCalendly().then(function(){
        window.Calendly.initPopupWidget({ url: callUrl });
        if (window.osTrack) window.osTrack('call_opened', {});
      }).catch(function(){ location.href = a.href; });
    });
  });
  window.addEventListener('message', function(e){
    if (e.origin !== 'https://calendly.com' || !e.data || e.data.event !== 'calendly.event_scheduled') return;
    if (window.va) window.va('event', { name: 'form_sent', data: { form: 'booking' } });
    if (window.osTrack) window.osTrack('call_booked', {});
  });
})();

// Home: sections below the fold fade up as they arrive; a small order bar fills as you scroll.
(function(){
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.querySelector('.sv-hero')) {
    [].slice.call(document.querySelectorAll('main section:not(.phead) > .wrap > *, main .rows > .row, main .seq > li, main .x-faq > details, main .ct, main .gd, main .in')).forEach(function(el){ if (!/^(cts|ins|gds)\b/.test(el.className)) el.classList.add('rv'); });
  }
  var items = [].slice.call(document.querySelectorAll('.rv'));
  if (items.length && 'IntersectionObserver' in window && !calm) {
    var h = window.innerHeight;
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){ if (e.isIntersecting) { e.target.classList.remove('pre'); io.unobserve(e.target); } });
    }, {rootMargin: '0px 0px -8% 0px'});
    items.forEach(function(el, i){
      if (el.getBoundingClientRect().top > h) {
        el.classList.add('pre');
        el.style.transitionDelay = ((i % 4) * 70) + 'ms';
        io.observe(el);
      }
    });
  }
  var bar = document.querySelector('.sv-progress');
  if (!bar) return;
  var stageEl = bar.querySelector('[data-progress-stage]'), pctEl = bar.querySelector('[data-progress-pct]');
  var stages = [].slice.call(document.querySelectorAll('[data-stage]'));
  var foot = document.querySelector('footer');
  var ticking = false;
  function update(){
    ticking = false;
    var doc = document.documentElement, max = doc.scrollHeight - window.innerHeight;
    var y = window.scrollY || doc.scrollTop, p = max > 0 ? Math.min(100, Math.round(y / max * 100)) : 0;
    var label = 'Requested';
    stages.forEach(function(s){ if (s.getBoundingClientRect().top < window.innerHeight * 0.55) label = s.getAttribute('data-stage'); });
    var nearFoot = foot && foot.getBoundingClientRect().top < window.innerHeight;
    bar.classList.toggle('on', y > window.innerHeight * 0.8 && !nearFoot);
    bar.style.setProperty('--p', p + '%');
    stageEl.textContent = label; pctEl.textContent = p + '%';
  }
  window.addEventListener('scroll', function(){ if (!ticking) { ticking = true; requestAnimationFrame(update); } }, {passive: true});
  update();
})();

// Effects: exploded view opens with scroll, drawing-to-part slider, gentle tilt on desktop.
(function(){
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var xpl = document.querySelector('.sv-xpl');
  if (xpl && !calm) {
    var t = false;
    var run = function(){ t = false; var r = xpl.getBoundingClientRect(), h = window.innerHeight;
      var e = Math.max(0, Math.min(1, (h - r.top) / (h * 0.9) - 0.15)); xpl.style.setProperty('--e', e.toFixed(3)); };
    window.addEventListener('scroll', function(){ if (!t) { t = true; requestAnimationFrame(run); } }, {passive: true}); run();
  } else if (xpl) { xpl.style.setProperty('--e', 1); }
  [].forEach.call(document.querySelectorAll('.sv-ba'), function(ba){
    var input = ba.querySelector('input');
    var set = function(){ ba.style.setProperty('--x', input.value + '%'); };
    input.addEventListener('input', set); set();
  });
  if (!calm && window.matchMedia('(pointer: fine)').matches) {
    [].forEach.call(document.querySelectorAll('.sv-label, .x-order'), function(el){
      el.classList.add('tilt');
      el.addEventListener('pointermove', function(ev){ var r = el.getBoundingClientRect();
        var x = (ev.clientX - r.left) / r.width - .5, y = (ev.clientY - r.top) / r.height - .5;
        el.style.transform = 'perspective(900px) rotateY(' + (x * 6).toFixed(2) + 'deg) rotateX(' + (-y * 6).toFixed(2) + 'deg)'; });
      el.addEventListener('pointerleave', function(){ el.style.transform = ''; });
    });
  }
})();

// Catalogue: tapping a category starts the request with its name, without replacing anything typed.
(function(){
  var box = document.querySelector('#requirement textarea[name=details]'), put = '';
  if (!box) return;
  [].forEach.call(document.querySelectorAll('[data-want]'), function(a){
    a.addEventListener('click', function(){
      if (box.value && box.value !== put) return;
      box.value = put = a.getAttribute('data-want') + ': ';
    });
  });

})();

(function(){
  // ---- home: the ask box fills in the quote form (kept in this tab only, never in the address) ----
  var ask = document.querySelector('[data-ask]');
  if (ask) ask.addEventListener('submit', function(e){
    e.preventDefault();
    try { sessionStorage.setItem('os-ask', ask.querySelector("textarea").value.trim()); } catch (x) {}
    location.href = ask.getAttribute('action');
  });
  var det = document.querySelector('form[data-floor="lead"] [name="details"]');
  if (det && !det.value) { try { var said = sessionStorage.getItem('os-ask'); if (said) { det.value = said; sessionStorage.removeItem('os-ask'); } } catch (x) {} }
  // ---- home: sample app ----
  var app = document.querySelector('[data-app]');
  if (app) {
    var ts = [].slice.call(app.querySelectorAll('[role="tab"]'));
    var show = function(n, focus){
      ts.forEach(function(t, k){
        var on = k === n; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).classList.toggle('on', on);
      });
      if (focus) ts[n].focus({ preventScroll: true });
    };
    ts.forEach(function(t, k){
      t.addEventListener('click', function(){ show(k); });
      t.addEventListener('keydown', function(e){ var d = /^Arrow(Down|Right)$/.test(e.key) ? 1 : /^Arrow(Up|Left)$/.test(e.key) ? -1 : 0; if (d) { e.preventDefault(); show((k + d + ts.length) % ts.length, true); } });
    });
    [].forEach.call(app.querySelectorAll('[data-go]'), function(b){ b.addEventListener('click', function(){ show(+b.getAttribute('data-go') - 1, true); }); });
  }
  [].forEach.call(document.querySelectorAll('[data-yr] button'), function(b){ b.addEventListener('click', function(){ var r = b.parentNode, on = r.classList.toggle('done'); b.textContent = on ? 'Approved' : 'Approve'; b.setAttribute('aria-pressed', String(on)); }); });
})();
