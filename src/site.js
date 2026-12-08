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
})();
