// consent.js: cookie consent, and the analytics it gates.
// Google Analytics is not loaded, and no request reaches Google, until the
// visitor accepts. Declining is a real decline. Same pattern as FFF, OSCI and StoryMachine.
(function () {
  var GA_ID = 'G-PPQHD7RDW9';
  var COOKIE = 'allcow_cookie_choice';
  var PRIVACY = '/privacy.html';
  var ONE_YEAR = 60 * 60 * 24 * 365;
  // Sister sites: a click through to one of these is a key event.
  var DESTINATIONS = {"themessagebusiness.com": "The Message Business", "presentation-guru.com": "Presentation Guru", "jim-harvey.com": "Jim Harvey", "nobullbingo.com": "No Bull Bingo"};

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };

  function readChoice() {
    try {
      var m = document.cookie.match(new RegExp('(^|;\\s*)' + COOKIE + '=([^;]*)'));
      return m ? decodeURIComponent(m[2]) : null;
    } catch (e) { console.error('[consent] read failed', e); return null; }
  }
  function writeChoice(v) {
    try { document.cookie = COOKIE + '=' + encodeURIComponent(v) + '; max-age=' + ONE_YEAR + '; path=/; SameSite=Lax'; }
    catch (e) { console.error('[consent] write failed', e); }
  }

  var loaded = false;
  function loadAnalytics() {
    if (loaded) return; loaded = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    s.onerror = function () { console.error('[consent] analytics failed to load'); };
    document.head.appendChild(s);
    window.gtag('js', new Date());
    window.gtag('config', GA_ID);
  }
  function dropQueue() { window.dataLayer.length = 0; }

  // Events. Before consent they wait in dataLayer; on decline they are dropped.
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    var label = (a.textContent || '').trim().slice(0, 80);
    if (/^mailto:/i.test(href)) { window.gtag('event', 'generate_lead', { method: 'email', link_text: label }); return; }
    if (/^tel:/i.test(href)) { window.gtag('event', 'generate_lead', { method: 'phone', link_text: label }); return; }
    var host;
    try { host = new URL(a.href, location.href).hostname.replace(/^www\./, ''); } catch (e) { return; }
    if (host === location.hostname.replace(/^www\./, '')) return;
    for (var key in DESTINATIONS) {
      if (host === key || host.slice(-(key.length + 1)) === '.' + key) {
        window.gtag('event', 'business_click', { destination: DESTINATIONS[key], link_url: a.href, link_text: label });
        return;
      }
    }
  }, true);

  var STYLE = ".cc-bar{position:fixed;bottom:0;left:0;right:0;background:#111111;border-top:4px solid #FFD23F;padding:16px 32px;display:flex;align-items:center;justify-content:space-between;gap:24px;z-index:9000;flex-wrap:wrap;font-family:Inter,system-ui,sans-serif}.cc-bar p{font-size:15px;line-height:1.5;color:rgba(255,255,255,.85);flex:1;min-width:220px;margin:0}.cc-bar a{color:#fff;text-decoration:underline}.cc-btns{display:flex;gap:12px;flex-shrink:0}.cc-bar button{font-family:inherit;font-size:15px;font-weight:700;border-radius:4px;cursor:pointer;min-height:44px;padding:0 22px}.cc-accept{background:#FFD23F;color:#111111;border:none}.cc-decline{background:transparent;color:#fff;border:2px solid rgba(255,255,255,.6)}.cc-bar button:focus-visible{outline:3px solid #FFD23F;outline-offset:3px}@media(max-width:600px){.cc-bar{flex-direction:column;align-items:flex-start;padding:16px 20px}}@media print{.cc-bar{display:none}}";

  function showBanner() {
    var st = document.createElement('style'); st.textContent = STYLE; document.head.appendChild(st);
    var bar = document.createElement('div');
    bar.className = 'cc-bar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Cookie choice');
    bar.innerHTML = '<p>We would like to use Google Analytics to see how people use this site. '
      + 'Nothing loads until you say yes, and the site works either way. '
      + '<a href="' + PRIVACY + '">What we set</a>.</p>'
      + '<div class="cc-btns"><button type="button" class="cc-accept">Accept</button>'
      + '<button type="button" class="cc-decline">Decline</button></div>';
    function close() { if (bar.parentNode) bar.parentNode.removeChild(bar); }
    bar.querySelector('.cc-accept').addEventListener('click', function () { writeChoice('accepted'); loadAnalytics(); close(); });
    bar.querySelector('.cc-decline').addEventListener('click', function () { writeChoice('declined'); dropQueue(); close(); });
    document.body.appendChild(bar);
  }

  window.resetCookieChoice = function () {
    try { document.cookie = COOKIE + '=; max-age=0; path=/; SameSite=Lax'; } catch (e) {}
    window.location.reload();
  };

  function start() {
    var c = readChoice();
    if (c === 'accepted') { loadAnalytics(); return; }
    if (c === 'declined') { dropQueue(); return; }
    showBanner();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
