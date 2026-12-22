/* SenMarché : ouvertures. Une animation par destination, avec fondus et sons.
   Rideau : seulement pour le lancement d'une collection. Balayage : Mode, Tendances, Tenues. Flou : Fille, Cosmétiques, Soins.
   Descente : Maison, Mon compte. Zoom : Sport. Lettres : Abayas. Cube : accueil, une fois par visite.
   Désactivées si connexion lente, économie de données ou « réduire les animations ». */
(function () {
  var c = navigator.connection || {}, full = !(matchMedia('(prefers-reduced-motion: reduce)').matches || c.saveData || /2g|3g/.test(c.effectiveType || ''));
  var E = 'cubic-bezier(.22,.61,.36,1)';
  var DEST = { collection: ['r', 'Collection'], mode: ['s', 'Mode'], tendances: ['s', 'Tendances'], tenues: ['s', 'Tenues'], fille: ['f', 'Fille'], cosmetiques: ['f', 'Cosmétiques'],
    soins: ['f', 'Soins'], maison: ['d', 'Maison'], compte: ['d', 'Mon compte'], sport: ['z', 'Sport'], abayas: ['l', 'Abayas'] };
  var SND = { r: 'rideau', d: 'close', s: 'balai', f: 'souffle', z: 'zoom', l: 'fabric' };
  function snd(n) { try { if (window.SEFX) SEFX.play(n); } catch (e) {} }
  function drop(el) { if (el && el.parentNode) el.parentNode.removeChild(el); }
  /* On attend les polices avant de montrer le texte : plus de saut de police quand le panneau se retire */
  function fontsReady() {
    var cap = new Promise(function (r) { setTimeout(r, 1400); }), ok = Promise.resolve();
    try { if (document.fonts && document.fonts.load) ok = Promise.all([document.fonts.load('700 1em "El Messiri"'), document.fonts.load('400 1em "Bricolage Grotesque"'), document.fonts.ready]); } catch (e) {}
    return Promise.race([ok.catch(function () {}), cap]);
  }
  var css = '#se-rd{position:fixed;inset:0;z-index:99998;background:#1C1819;color:#F3EFEE;display:grid;place-items:center;overflow:hidden}' +
    '#se-rd .t{font:700 clamp(30px,7vw,64px) "El Messiri",serif;opacity:0;transition:opacity .35s}#se-rd.ready .t{opacity:1}' +
    '#se-rd.c-r{transform:translateY(-100%);opacity:.3}#se-rd.c-r.go{transform:none;opacity:1;transition:transform .6s ' + E + ',opacity .4s}' +
    '#se-rd.c-d{transform:translateY(100%);opacity:.3}#se-rd.c-d.go{transform:none;opacity:1;transition:transform .6s ' + E + ',opacity .4s}' +
    '#se-rd.c-s{clip-path:inset(0 100% 0 0)}#se-rd.c-s.go{clip-path:inset(0);transition:clip-path .55s ' + E + '}' +
    '#se-rd.c-f,#se-rd.c-z,#se-rd.c-l{opacity:0}#se-rd.c-f.go,#se-rd.c-z.go,#se-rd.c-l.go{opacity:1;transition:opacity .45s ease}' +
    '#se-rd.c-z .t{transform:scale(.88)}#se-rd.c-z.go .t{transform:none;transition:transform .55s ' + E + ',opacity .35s}' +
    '#se-rd.a-r.go{transform:translateY(-100%);opacity:.3;transition:transform 1s ' + E + ',opacity .9s .1s}' +
    '#se-rd.a-d.go{transform:translateY(100%);opacity:.3;transition:transform 1s ' + E + ',opacity .9s .1s}' +
    '#se-rd.a-s.go{clip-path:inset(0 0 0 100%);transition:clip-path .9s ' + E + '}' +
    '#se-rd.a-f{background:rgba(28,24,25,.78);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px)}' +
    '#se-rd.a-f.go{opacity:0;-webkit-backdrop-filter:blur(0);backdrop-filter:blur(0);transition:opacity 1s ease,backdrop-filter 1s ease,-webkit-backdrop-filter 1s ease}' +
    '#se-rd.a-z.go{opacity:0;transition:opacity .9s ease}#se-rd.a-z.go .t{transform:scale(1.25);transition:transform .9s ' + E + '}' +
    '#se-rd.a-l .t span{display:inline-block;opacity:0;transform:translateY(60%);clip-path:inset(0 0 100% 0)}#se-rd.a-l.ready .t span{animation:se-l .7s calc(var(--i)*60ms) ' + E + ' both}' +
    '#se-rd.a-l.go{opacity:0;transition:opacity .6s ease}@keyframes se-l{to{opacity:1;transform:none;clip-path:inset(0)}}' +
    '#se-ov{position:fixed;inset:0;z-index:99999;background:#1C1819;display:grid;place-items:center;transition:opacity .6s ease}#se-ov.out{opacity:0}' +
    '#se-ov .w{display:flex;align-items:center;gap:14px;perspective:600px;opacity:0;animation:se-in .5s ease forwards}' +
    '#se-ov .cb{width:54px;height:54px;border-radius:11px;background:var(--or,#E3202F);color:#fff;display:grid;place-items:center;font:700 28px "El Messiri",serif;animation:se-rot 1s ' + E + ' both}' +
    '#se-ov .nm{font:700 34px "El Messiri",serif;color:#F3EFEE;opacity:0;max-width:0;overflow:hidden;white-space:nowrap;animation:se-nm .8s .9s ' + E + ' forwards}' +
    '#se-ov .sk{position:absolute;bottom:calc(24px + env(safe-area-inset-bottom,0px));background:none;border:1px solid #F3EFEE55;color:#F3EFEE;border-radius:8px;padding:7px 14px;font:inherit;cursor:pointer}' +
    '@keyframes se-in{to{opacity:1}}@keyframes se-rot{from{transform:rotateY(-200deg) rotateX(40deg);opacity:0}to{transform:none;opacity:1}}@keyframes se-nm{to{opacity:1;max-width:260px}}' +
    '@media(prefers-reduced-motion:reduce){#se-rd,#se-rd *,#se-ov,#se-ov *{transition:none!important;animation:none!important}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* Arrivée après un clic : le panneau (déjà en place) se retire avec l'animation de la destination */
  var rd = document.getElementById('se-rd');
  if (rd) {
    var k = rd.getAttribute('data-k') || 'r', t = rd.querySelector('.t');
    if (k === 'l' && t) t.innerHTML = Array.prototype.map.call(t.textContent, function (ch, i) { return '<span style="--i:' + i + '">' + ch + '</span>'; }).join('');
    rd.classList.add('a-' + k);
    fontsReady().then(function () {
      rd.classList.add('ready');
      var wait = k === 'l' ? (t.textContent.length * 60 + 900) : 450;
      setTimeout(function () { snd(SND[k]); rd.classList.add('go'); setTimeout(function () { drop(rd); }, 1300); }, wait);
    });
  }
  /* Accueil : une seule fois par visite, avec fondu d'entrée et de sortie */
  var ov = document.getElementById('se-ov');
  if (ov) {
    try { sessionStorage.setItem('se_intro', '1'); } catch (e) {}
    fontsReady().then(function () {
      ov.innerHTML = '<div class="w"><div class="cb">S</div><div class="nm">SenMarché</div></div><button class="sk" type="button">Passer</button>';
      snd('cloche'); setTimeout(function () { snd('souffle'); }, 900);
      var end = function () { ov.classList.add('out'); setTimeout(function () { drop(ov); }, 700); };
      ov.querySelector('.sk').onclick = end; setTimeout(end, 2400);
    });
  }
  /* Clic vers une destination : le panneau couvre l'écran (avec son son) puis la page change */
  document.addEventListener('click', function (e) {
    if (!full || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
    if (u.origin !== location.origin || u.pathname === location.pathname) return;
    var d = DEST[u.pathname.split('/').pop().replace(/\.html$/, '')]; if (!d) return;
    e.preventDefault();
    var el = document.createElement('div'); el.id = 'se-rd'; el.className = 'c-' + d[0] + ' ready';
    el.innerHTML = '<span class="t"></span>'; el.firstChild.textContent = d[1]; document.body.appendChild(el);
    void el.offsetWidth; el.classList.add('go'); snd(SND[d[0]]);
    try { sessionStorage.setItem('se_rd', d[0] + '|' + d[1]); } catch (x) {}
    setTimeout(function () { location.href = u.href; }, 560);
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) { drop(document.getElementById('se-rd')); drop(document.getElementById('se-ov')); } });
})();
