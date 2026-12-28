// Home hero: 48 ray-traced frames of a robot joint. It opens on load, breathes, follows the mouse a little,
// and closes back into one joint as you scroll. Frames are rendered in Blender (tools/hero/).
(function(){
  var N = 48, A = [[[0.4391,0.1986],[0.4592,0.8541],[0.4777,0.8386],[0.5125,0.8095],[0.4948,0.9164]],[[0.4391,0.1987],[0.4592,0.8541],[0.4777,0.8386],[0.5125,0.8094],[0.4948,0.9163]],[[0.439,0.1988],[0.4591,0.854],[0.4777,0.8385],[0.5126,0.8093],[0.495,0.9161]],[[0.4387,0.199],[0.4591,0.8539],[0.4778,0.8383],[0.5129,0.8089],[0.4955,0.9154]],[[0.4383,0.1995],[0.4589,0.8537],[0.4778,0.8379],[0.5135,0.8082],[0.4964,0.9142]],[[0.4375,0.2003],[0.4586,0.8534],[0.4779,0.8373],[0.5143,0.807],[0.4979,0.9123]],[[0.4365,0.2015],[0.4582,0.853],[0.4781,0.8365],[0.5156,0.8054],[0.5,0.9096]],[[0.4351,0.203],[0.4577,0.8524],[0.4783,0.8354],[0.5172,0.8032],[0.5028,0.9061]],[[0.4333,0.2049],[0.4571,0.8516],[0.4786,0.834],[0.5193,0.8005],[0.5064,0.9016]],[[0.4312,0.2073],[0.4563,0.8507],[0.4789,0.8323],[0.5219,0.7972],[0.5107,0.8962]],[[0.4286,0.21],[0.4553,0.8497],[0.4793,0.8302],[0.5249,0.7933],[0.5158,0.8898]],[[0.4256,0.2133],[0.4542,0.8484],[0.4798,0.8279],[0.5285,0.7889],[0.5218,0.8826]],[[0.4222,0.217],[0.453,0.847],[0.4804,0.8252],[0.5325,0.7839],[0.5286,0.8744]],[[0.4183,0.2211],[0.4516,0.8454],[0.481,0.8223],[0.537,0.7783],[0.5362,0.8654]],[[0.4141,0.2257],[0.4501,0.8436],[0.4817,0.8191],[0.542,0.7723],[0.5445,0.8557]],[[0.4095,0.2307],[0.4485,0.8417],[0.4825,0.8156],[0.5474,0.7657],[0.5536,0.8453]],[[0.4046,0.2361],[0.4467,0.8396],[0.4833,0.8118],[0.5533,0.7588],[0.5634,0.8343]],[[0.3993,0.2419],[0.4449,0.8374],[0.4843,0.8079],[0.5595,0.7516],[0.5737,0.8228]],[[0.3938,0.248],[0.4429,0.835],[0.4853,0.8037],[0.5661,0.744],[0.5846,0.811]],[[0.388,0.2544],[0.4409,0.8325],[0.4863,0.7994],[0.5729,0.7362],[0.5959,0.7988]],[[0.3821,0.261],[0.4389,0.8299],[0.4874,0.795],[0.5799,0.7283],[0.6075,0.7865]],[[0.3761,0.2678],[0.4368,0.8272],[0.4885,0.7904],[0.5872,0.7202],[0.6194,0.774]],[[0.37,0.2748],[0.4348,0.8245],[0.4897,0.7858],[0.5945,0.7121],[0.6315,0.7615]],[[0.3639,0.2819],[0.4327,0.8217],[0.4909,0.7812],[0.6018,0.704],[0.6436,0.7491]],[[0.3579,0.289],[0.4307,0.8188],[0.4921,0.7765],[0.6092,0.6959],[0.6556,0.7369]],[[0.352,0.296],[0.4287,0.8159],[0.4933,0.7719],[0.6164,0.688],[0.6675,0.7249]],[[0.3463,0.303],[0.4268,0.8131],[0.4945,0.7673],[0.6235,0.6802],[0.6792,0.7132]],[[0.3408,0.3099],[0.425,0.8103],[0.4957,0.7629],[0.6303,0.6727],[0.6905,0.7019]],[[0.3356,0.3166],[0.4233,0.8075],[0.4969,0.7586],[0.6369,0.6654],[0.7013,0.691]],[[0.3306,0.323],[0.4217,0.8047],[0.498,0.7544],[0.6432,0.6585],[0.7117,0.6807]],[[0.326,0.3292],[0.4202,0.8021],[0.4991,0.7504],[0.6492,0.6519],[0.7215,0.6709]],[[0.3218,0.335],[0.4189,0.7996],[0.5001,0.7466],[0.6548,0.6457],[0.7307,0.6617]],[[0.3179,0.3404],[0.4176,0.7972],[0.501,0.7431],[0.6599,0.6399],[0.7393,0.6531]],[[0.3143,0.3455],[0.4165,0.795],[0.5019,0.7398],[0.6647,0.6346],[0.7471,0.6452]],[[0.3112,0.3501],[0.4155,0.7929],[0.5026,0.7368],[0.669,0.6297],[0.7543,0.638]],[[0.3084,0.3543],[0.4146,0.791],[0.5034,0.734],[0.6728,0.6253],[0.7606,0.6315]],[[0.3059,0.3581],[0.4138,0.7893],[0.504,0.7316],[0.6762,0.6214],[0.7663,0.6258]],[[0.3038,0.3614],[0.4132,0.7877],[0.5046,0.7294],[0.6792,0.6179],[0.7712,0.6207]],[[0.302,0.3642],[0.4126,0.7864],[0.505,0.7275],[0.6817,0.615],[0.7755,0.6164]],[[0.3005,0.3666],[0.4122,0.7853],[0.5054,0.726],[0.6838,0.6125],[0.779,0.6128]],[[0.2993,0.3685],[0.4118,0.7844],[0.5058,0.7247],[0.6855,0.6105],[0.7818,0.6098]],[[0.2984,0.37],[0.4115,0.7837],[0.506,0.7237],[0.6868,0.6089],[0.7841,0.6075]],[[0.2977,0.3712],[0.4113,0.7831],[0.5062,0.7229],[0.6878,0.6077],[0.7858,0.6057]],[[0.2972,0.372],[0.4112,0.7827],[0.5064,0.7224],[0.6885,0.6069],[0.7869,0.6045]],[[0.2969,0.3725],[0.4111,0.7825],[0.5064,0.722],[0.689,0.6063],[0.7877,0.6037]],[[0.2968,0.3728],[0.411,0.7823],[0.5065,0.7219],[0.6892,0.6061],[0.7881,0.6033]],[[0.2967,0.3729],[0.411,0.7823],[0.5065,0.7218],[0.6893,0.606],[0.7882,0.6031]],[[0.2967,0.3729],[0.411,0.7823],[0.5065,0.7218],[0.6893,0.6059],[0.7883,0.6031]]];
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
      paint(now); if (!small) box.style.transform = 'translateX(' + (23 * (1 - Math.min(1, now / rest))).toFixed(2) + '%)'; box.classList.toggle('open', now > rest * .84); end.classList.toggle('on', s > .8);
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
