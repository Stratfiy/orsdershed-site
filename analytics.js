// PostHog, cookieless. Sends page visits, clicks and form steps. Never sends what people type.
(function(){
  var me = document.currentScript, key = me && me.getAttribute('data-key'), host = me && me.getAttribute('data-host');
  if (!key || !/(^|\.)ordershed\.com$/.test(location.hostname)) return;   // previews and local copies stay out of the numbers
  var ph = window.posthog = window.posthog || [];
  if (ph.__loaded || ph._i) return;
  // PostHog's loader contract: calls made before its script arrives wait in this queue.
  ph._i = []; ph.__SV = 1;
  ph.capture = function(){ ph.push(['capture'].concat([].slice.call(arguments))); };
  ph._i.push([key, {
    api_host: host, defaults: '2026-08-30', cookieless_mode: 'always', person_profiles: 'identified_only',
    disable_session_recording: true, disable_surveys: true
  }, 'posthog']);
  var s = document.createElement('script');
  s.async = true; s.crossOrigin = 'anonymous';
  s.src = host.replace('.i.posthog.com', '-assets.i.posthog.com') + '/static/array.js';
  document.head.appendChild(s);
  window.osTrack = function(name, data){ try { window.posthog.capture(name, data); } catch (e) {} };

  // form drop-off: which form was started, and the last field touched if the visitor leaves
  Array.prototype.forEach.call(document.querySelectorAll('form[data-floor], form#send'), function(form){
    var name = form.getAttribute('data-floor') || 'bom', last = '', left = false;
    form.addEventListener('focusin', function(e){
      if (!e.target.name || e.target.name === 'website') return;
      if (!last) window.osTrack('form_started', { form: name });
      last = e.target.name;
    });
    window.addEventListener('pagehide', function(){
      if (last && !left && document.contains(form)){ left = true; window.osTrack('form_left', { form: name, last_field: last }); }
    });
  });
})();
