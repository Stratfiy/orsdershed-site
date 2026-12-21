// Upload test page: files go straight to private storage, get read by Claude (India), then sent to the team.
(function(){
  var $ = function(s){ return document.querySelector(s); };
  var files = [], id = null, result = null;
  var MAX = 25 * 1024 * 1024;
  var list = $('#flist'), drop = $('#drop'), input = $('#files'), msg1 = $('#msg1');
  function fmt(n){ return n > 1048576 ? (n/1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n/1024)) + ' KB'; }
  function show(){
    list.innerHTML = '';
    files.forEach(function(f, i){
      var li = document.createElement('li');
      li.innerHTML = '<b></b><span></span>';
      li.firstChild.textContent = f.file.name; li.lastChild.textContent = f.state || fmt(f.file.size);
      list.appendChild(li);
    });
  }
  function add(fl){
    Array.prototype.forEach.call(fl, function(f){
      if (files.length >= 10) return;
      if (f.size > MAX){ msg1.textContent = f.name + ' is over 25 MB.'; return; }
      files.push({ file: f });
    });
    show();
  }
  input.addEventListener('change', function(){ add(input.files); input.value = ''; });
  ['dragenter','dragover'].forEach(function(e){ drop.addEventListener(e, function(ev){ ev.preventDefault(); drop.classList.add('over'); }); });
  ['dragleave','drop'].forEach(function(e){ drop.addEventListener(e, function(ev){ ev.preventDefault(); drop.classList.remove('over'); }); });
  drop.addEventListener('drop', function(ev){ add(ev.dataTransfer.files); });

  // Shrink big photos in the browser so they read well and upload fast.
  function shrink(f){
    if (!/^image\/(jpeg|png|webp)$/.test(f.type) || f.size < 1500000) return Promise.resolve(f);
    return createImageBitmap(f).then(function(bm){
      var s = Math.min(1, 2200 / Math.max(bm.width, bm.height));
      var c = document.createElement('canvas'); c.width = Math.round(bm.width*s); c.height = Math.round(bm.height*s);
      c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height);
      return new Promise(function(r){ c.toBlob(function(b){ r(new File([b], f.name.replace(/\.\w+$/, '.jpg'), { type: 'image/jpeg' })); }, 'image/jpeg', 0.85); });
    }).catch(function(){ return f; });
  }
  function post(url, body){
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function(r){ return r.json().then(function(j){ if (!r.ok || !j.ok) throw new Error(j.error || ('Error ' + r.status)); return j; }); });
  }
  function upload(f){
    f.state = 'Uploading'; show();
    return shrink(f.file).then(function(file){
      return post('/api/upload-url', { name: file.name, type: file.type || 'application/octet-stream', size: file.size, id: id }).then(function(j){
        id = j.id;
        return fetch(j.url, { method: 'PUT', headers: { 'Content-Type': j.contentType }, body: file }).then(function(r){
          if (!r.ok) throw new Error('Upload failed for ' + file.name);
          f.state = 'Uploaded'; f.key = j.key; f.name = file.name; show();
        });
      });
    });
  }
  $('#go').addEventListener('click', function(){
    var typed = $('#typed').value.trim();
    if (!files.length && !typed){ msg1.textContent = 'Add a file or type your parts.'; return; }
    msg1.textContent = 'Uploading…'; $('#step1').classList.add('busy');
    var chain = Promise.resolve();
    files.forEach(function(f){ chain = chain.then(function(){ return f.key ? null : upload(f); }); });
    chain.then(function(){
      if (!id) return post('/api/upload-url', { name: 'typed.txt', type: 'text/plain', size: 1 }).then(function(j){ id = j.id; });
    }).then(function(){
      msg1.textContent = 'Reading your files. This can take up to a minute…';
      return post('/api/parse', { id: id, files: files.map(function(f){ return { key: f.key, name: f.name }; }), text: typed });
    }).then(function(j){
      result = j; render(); $('#step1').hidden = true; $('#step2').hidden = false; window.scrollTo(0, $('#up').offsetTop - 80);
    }).catch(function(e){ msg1.textContent = e.message; }).then(function(){ $('#step1').classList.remove('busy'); });
  });
  $('#again').addEventListener('click', function(){ location.reload(); });

  function esc(s){ var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML; }
  function render(){
    var lines = result.lines, tb = $('#tbl tbody'); tb.innerHTML = '';
    var m = lines.filter(function(l){ return l.type === 'made'; }).length, c = lines.filter(function(l){ return l.type === 'catalogue'; }).length;
    var q = lines.reduce(function(n, l){ return n + (l.questions || []).length; }, 0);
    $('#sums').innerHTML = '<span class="pill">' + m + ' made to drawing</span><span class="pill g">' + c + ' catalogue</span>' + (q ? '<span class="pill a">' + q + ' questions</span>' : '');
    $('#notes').innerHTML = result.files.map(function(f){ return '<div class="fnote"><b>' + esc(f.name) + ':</b> ' + esc(f.notes) + '</div>'; }).join('');
    lines.forEach(function(l, i){
      var tr = document.createElement('tr');
      var meta = [l.brand && ('Make: ' + l.brand), l.part_number && ('Part no. ' + l.part_number), l.buyer_ref && ('Your ref ' + l.buyer_ref), l.standard, l.material, l.finish, l.dimensions].filter(Boolean).join(' · ');
      var extra = [l.substitutes === 'allowed' ? 'Equivalent OK' : l.substitutes === 'not allowed' ? 'No substitute' : '', l.notes].filter(Boolean).join(' · ');
      tr.innerHTML = '<td>' + (i+1) + '</td><td><b>' + esc(l.description) + '</b>' + (meta ? '<span class="meta">' + esc(meta) + '</span>' : '') + (extra ? '<span class="meta">' + esc(extra) + '</span>' : '') +
        '<span class="meta">From ' + esc(l.source) + (l.confidence !== 'high' ? ' · ' + esc(l.confidence) + ' confidence' : '') + '</span>' +
        (l.questions || []).map(function(x){ return '<span class="q">' + esc(x) + '</span>'; }).join('') + '</td>' +
        '<td><select><option value="made">Made to drawing</option><option value="catalogue">Sourced</option><option value="unclear">Not sure</option></select></td>' +
        '<td><input inputmode="decimal" aria-label="Quantity"></td><td><button class="del" type="button" aria-label="Remove line">×</button></td>';
      tr.querySelector('select').value = l.type; tr.querySelector('input').value = l.quantity == null ? '' : l.quantity;
      tr.querySelector('select').addEventListener('change', function(e){ l.type = e.target.value; });
      tr.querySelector('input').addEventListener('input', function(e){ l.quantity = e.target.value; });
      tr.querySelector('.del').addEventListener('click', function(){ lines.splice(lines.indexOf(l), 1); render(); });
      tb.appendChild(tr);
    });
  }
  $('#send').addEventListener('submit', function(e){
    e.preventDefault();
    var f = e.target, msg2 = $('#msg2');
    var bad = Array.prototype.find.call(f.querySelectorAll('[required]'), function(x){ return !x.checkValidity(); });
    if (bad){ msg2.textContent = 'Please fill in your name, company and work email.'; bad.focus(); return; }
    msg2.textContent = 'Sending…'; f.classList.add('busy');
    post('/api/submit', { id: id, lines: result.lines, website: f.website.value, nda: f.nda.checked, needed_by: f.needed_by.value, notes: f.notes.value,
      contact: { name: f.name.value, company: f.company.value, email: f.email.value, phone: f.phone.value, country: $('#country').value } })
      .then(function(j){
        $('#step2').hidden = true; $('#step3').hidden = false;
        $('#ref').textContent = 'Reference ' + j.id + ' · ' + j.lines + ' lines' +
          (j.cart ? ' · also in your cart, marked "Price coming"' : '');
        window.scrollTo(0, $('#up').offsetTop - 80);
        if (window.va) window.va('event', { name: 'bom_sent' }); if (window.osTrack) window.osTrack('bom_sent', {});
      }).catch(function(err){ msg2.textContent = err.message; }).then(function(){ f.classList.remove('busy'); });
  });
})();
