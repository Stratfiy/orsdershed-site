// Home hero: 48 ray-traced frames of a robot joint. It opens on load, breathes, follows the mouse a little,
// and closes back into one joint as you scroll. Frames are rendered in Blender (tools/hero/).
(function(){
  var N = 48, A = [[[0.4391,0.1986],[0.4584,0.1924],[0.4773,0.1841],[0.5125,0.8095],[0.4948,0.9164]],[[0.4391,0.1987],[0.4584,0.1924],[0.4773,0.1841],[0.5125,0.8094],[0.4948,0.9163]],[[0.439,0.1988],[0.4584,0.1925],[0.4773,0.1842],[0.5126,0.8093],[0.495,0.9161]],[[0.4387,0.199],[0.4583,0.1927],[0.4773,0.1843],[0.5129,0.8089],[0.4955,0.9154]],[[0.4383,0.1995],[0.4581,0.1931],[0.4774,0.1846],[0.5135,0.8082],[0.4964,0.9142]],[[0.4375,0.2003],[0.4578,0.1936],[0.4775,0.185],[0.5143,0.807],[0.4979,0.9123]],[[0.4365,0.2015],[0.4574,0.1945],[0.4777,0.1856],[0.5156,0.8054],[0.5,0.9096]],[[0.4351,0.203],[0.4569,0.1956],[0.4779,0.1864],[0.5172,0.8032],[0.5028,0.9061]],[[0.4333,0.2049],[0.4563,0.197],[0.4782,0.1874],[0.5193,0.8005],[0.5064,0.9016]],[[0.4312,0.2073],[0.4554,0.1988],[0.4785,0.1886],[0.5219,0.7972],[0.5107,0.8962]],[[0.4286,0.21],[0.4545,0.2008],[0.479,0.1901],[0.5249,0.7933],[0.5158,0.8898]],[[0.4256,0.2133],[0.4534,0.2032],[0.4795,0.1917],[0.5285,0.7889],[0.5218,0.8826]],[[0.4222,0.217],[0.4521,0.2059],[0.48,0.1936],[0.5325,0.7839],[0.5286,0.8744]],[[0.4183,0.2211],[0.4507,0.209],[0.4807,0.1957],[0.537,0.7783],[0.5362,0.8654]],[[0.4141,0.2257],[0.4492,0.2123],[0.4814,0.198],[0.542,0.7723],[0.5445,0.8557]],[[0.4095,0.2307],[0.4475,0.2159],[0.4822,0.2005],[0.5474,0.7657],[0.5536,0.8453]],[[0.4046,0.2361],[0.4458,0.2198],[0.4831,0.2032],[0.5533,0.7588],[0.5634,0.8343]],[[0.3993,0.2419],[0.4439,0.224],[0.484,0.206],[0.5595,0.7516],[0.5737,0.8228]],[[0.3938,0.248],[0.4419,0.2283],[0.485,0.209],[0.5661,0.744],[0.5846,0.811]],[[0.388,0.2544],[0.4399,0.2329],[0.4861,0.212],[0.5729,0.7362],[0.5959,0.7988]],[[0.3821,0.261],[0.4379,0.2376],[0.4872,0.2152],[0.5799,0.7283],[0.6075,0.7865]],[[0.3761,0.2678],[0.4358,0.2425],[0.4884,0.2185],[0.5872,0.7202],[0.6194,0.774]],[[0.37,0.2748],[0.4337,0.2475],[0.4896,0.2218],[0.5945,0.7121],[0.6315,0.7615]],[[0.3639,0.2819],[0.4316,0.2525],[0.4908,0.2251],[0.6018,0.704],[0.6436,0.7491]],[[0.3579,0.289],[0.4296,0.2575],[0.492,0.2284],[0.6092,0.6959],[0.6556,0.7369]],[[0.352,0.296],[0.4276,0.2625],[0.4932,0.2317],[0.6164,0.688],[0.6675,0.7249]],[[0.3463,0.303],[0.4257,0.2674],[0.4945,0.235],[0.6235,0.6802],[0.6792,0.7132]],[[0.3408,0.3099],[0.4239,0.2723],[0.4957,0.2382],[0.6303,0.6727],[0.6905,0.7019]],[[0.3356,0.3166],[0.4222,0.277],[0.4968,0.2412],[0.6369,0.6654],[0.7013,0.691]],[[0.3306,0.323],[0.4205,0.2815],[0.498,0.2442],[0.6432,0.6585],[0.7117,0.6807]],[[0.326,0.3292],[0.4191,0.2859],[0.499,0.2471],[0.6492,0.6519],[0.7215,0.6709]],[[0.3218,0.335],[0.4177,0.29],[0.5001,0.2498],[0.6548,0.6457],[0.7307,0.6617]],[[0.3179,0.3404],[0.4164,0.2938],[0.501,0.2524],[0.6599,0.6399],[0.7393,0.6531]],[[0.3143,0.3455],[0.4153,0.2974],[0.5019,0.2547],[0.6647,0.6346],[0.7471,0.6452]],[[0.3112,0.3501],[0.4143,0.3007],[0.5027,0.2569],[0.669,0.6297],[0.7543,0.638]],[[0.3084,0.3543],[0.4134,0.3037],[0.5034,0.2589],[0.6728,0.6253],[0.7606,0.6315]],[[0.3059,0.3581],[0.4127,0.3064],[0.5041,0.2607],[0.6762,0.6214],[0.7663,0.6258]],[[0.3038,0.3614],[0.412,0.3087],[0.5046,0.2623],[0.6792,0.6179],[0.7712,0.6207]],[[0.302,0.3642],[0.4114,0.3107],[0.5051,0.2636],[0.6817,0.615],[0.7755,0.6164]],[[0.3005,0.3666],[0.411,0.3124],[0.5055,0.2648],[0.6838,0.6125],[0.779,0.6128]],[[0.2993,0.3685],[0.4106,0.3138],[0.5058,0.2657],[0.6855,0.6105],[0.7818,0.6098]],[[0.2984,0.37],[0.4103,0.3149],[0.5061,0.2664],[0.6868,0.6089],[0.7841,0.6075]],[[0.2977,0.3712],[0.4101,0.3158],[0.5063,0.267],[0.6878,0.6077],[0.7858,0.6057]],[[0.2972,0.372],[0.41,0.3163],[0.5064,0.2674],[0.6885,0.6069],[0.7869,0.6045]],[[0.2969,0.3725],[0.4099,0.3167],[0.5065,0.2676],[0.689,0.6063],[0.7877,0.6037]],[[0.2968,0.3728],[0.4098,0.3169],[0.5066,0.2678],[0.6892,0.6061],[0.7881,0.6033]],[[0.2967,0.3729],[0.4098,0.317],[0.5066,0.2678],[0.6893,0.606],[0.7882,0.6031]],[[0.2967,0.3729],[0.4098,0.317],[0.5066,0.2678],[0.6893,0.6059],[0.7883,0.6031]]];
  var hx = document.getElementById('hx'), box = document.getElementById('hxp');
  if (box) {
    var img = box.querySelector('img'), cv = box.querySelector('canvas'), ctx = cv.getContext('2d'), tags = [].slice.call(box.querySelectorAll('li')), end = hx.querySelector('.hx-bar');
    var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, small = innerWidth < 760, F = [], ready = 0, dir = '/media/hero/' + (small ? 's/' : '');
    var rest = small ? .52 : 1, now = calm ? rest : 0, t0 = 0, mouse = 0, mx = 0, on = true, last = -1, W = 0;
    var order = []; [16, 8, 4, 2, 1].forEach(function(s){ for (var i = 0; i < N; i += s) if (order.indexOf(i) < 0 && !(small && i > 32)) order.push(i); }); if (!small) order.splice(1, 0, N - 1);
    if (calm) order = [Math.round(rest * (N - 1))];
    var need = calm ? 1 : Math.min(order.length, small ? 17 : 24);
    var near = function(i){ for (var d = 0; d < N; d++) { if (F[i - d]) return F[i - d]; if (F[i + d]) return F[i + d]; } };
    var size = function(){ var w = box.clientWidth, r = Math.min(devicePixelRatio || 1, 2); W = w; cv.width = Math.min(1600, Math.round(w * r)); cv.height = Math.round(cv.width * .45); last = -1; };
    var paint = function(t){
      var x = Math.max(0, Math.min(1, t)) * (N - 1);
      if (small || (x > 5 && x < 40 && Math.abs(x - last) < .3)) x = Math.round(x); // never rest between two frames: it would look like a double image
      var i = Math.floor(x), f = x - i;
      if (Math.abs(x - last) < .01) return; last = x;
      var a = near(i); if (!a) return;
      ctx.globalAlpha = 1; ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(a, 0, 0, cv.width, cv.height);
      if (f > .02 && F[i] && F[i + 1]) { ctx.globalAlpha = f; ctx.drawImage(F[i + 1], 0, 0, cv.width, cv.height); }
      var P = A[i], Q = A[Math.min(N - 1, i + 1)], H = W * .45;
      tags.forEach(function(l, k){ l.style.transform = 'translate(' + ((P[k][0] + (Q[k][0] - P[k][0]) * f) * W).toFixed(1) + 'px,' + ((P[k][1] + (Q[k][1] - P[k][1]) * f) * H).toFixed(1) + 'px)'; });
    };
    var scrolled = function(){ var r = hx.offsetHeight - hx.firstElementChild.offsetHeight; return r > 40 ? Math.max(0, Math.min(1, (scrollY - hx.offsetTop + 68) / (r * .82))) : 0; };
    var tick = function(t){
      if (!on) return; if (!t0) t0 = t;
      var k = calm ? 1 : Math.min(1, Math.max(0, (t - t0 - 350) / 2600)), s = scrolled(); mx += (mouse - mx) * .06;
      var idle = k === 1 && !calm && !small ? .035 * (Math.sin((t - t0 - 2950) / 1500 - Math.PI / 2) + 1) + .05 * mx : 0;
      var want = calm ? rest : (rest * k - idle) * (1 - s); now += (want - now) * (k < 1 ? 1 : .22);
      paint(now); box.classList.toggle('open', now > rest * .84); end.classList.toggle('on', s > .8);
      if (!calm) requestAnimationFrame(tick);
    };
    var go = function(){ size(); box.classList.add('live'); requestAnimationFrame(tick); };
    var load = function(q){ var i = order.shift(); if (i === undefined) return; var m = new Image(); m.src = dir + (i < 10 ? '0' : '') + i + '.webp'; var ok = function(){ F[i] = m; last = -1; if (++ready === need) go(); load(); }; (m.decode ? m.decode() : new Promise(function(r){ m.onload = r; })).then(ok, function(){ if (++ready === need) go(); load(); }); };
    for (var c = 0; c < 6; c++) load();
    addEventListener('resize', function(){ if (W) { size(); if (calm) requestAnimationFrame(tick); } });
    if (!calm) {
      hx.addEventListener('pointermove', function(e){ if (e.pointerType === 'mouse') mouse = 1 - e.clientX / innerWidth; });
      new IntersectionObserver(function(e){ var v = e[0].isIntersecting; if (v && !on) { on = true; requestAnimationFrame(tick); } on = v; }).observe(hx);
      // the sample order moves along while you watch
      var steps = [[0, 'Inspected'], [2, 'Arrived'], [4, 'Inspected'], [3, 'On the way'], [0, 'Packed'], [3, 'Arrived'], [4, 'Packed']], n = 0;
      setInterval(function(){ if (n >= steps.length || !box.classList.contains('open') || document.hidden) return; var s = steps[n++], l = tags[s[0]], e = l.querySelector('span'); e.textContent = s[1]; l.classList.add('new'); setTimeout(function(){ l.classList.remove('new'); }, 1500); }, 2400);
    }
  }
  // drawing that turns into the part
  var sc = document.getElementById('scan');
  if (sc) {
    document.documentElement.classList.add('js-3d');
    var inp = sc.querySelector('input'), notes = [].slice.call(document.querySelectorAll('[data-at]'));
    var set = function(v){ sc.style.setProperty('--x', v + '%'); notes.forEach(function(d){ d.classList.toggle('on', v >= +d.getAttribute('data-at')); }); };
    inp.addEventListener('input', function(){ inp.moved = true; set(+inp.value); });
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) set(62);
    else { set(6); inp.value = 6; new IntersectionObserver(function(e, o){ if (!e[0].isIntersecting) return; o.disconnect(); var a = 0; requestAnimationFrame(function f(t){ if (inp.moved) return; a = a || t; var k = Math.min(1, (t - a) / 2200), v = 6 + 56 * (1 - Math.pow(1 - k, 3)); inp.value = v; set(v); if (k < 1) requestAnimationFrame(f); }); }, { threshold: .45 }).observe(sc); }
  }
})();
