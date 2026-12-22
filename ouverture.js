/* SenMarché : ouvertures. Rideau qui monte entre les univers, cube qui tourne à l'accueil, descente vers compte et panier.
   Désactivées si la connexion est lente, si l'économie de données est active ou si « réduire les animations » est demandé. */
(function () {
  var c = navigator.connection || {}, full = !(matchMedia('(prefers-reduced-motion: reduce)').matches || c.saveData || /2g|3g/.test(c.effectiveType || ''));
  var E = 'cubic-bezier(.22,.61,.36,1)';
  var UP = { mode: 'Mode', maison: 'Maison', fille: 'Fille', sport: 'Sport', abayas: 'Abayas', cosmetiques: 'Cosmétiques', soins: 'Soins', collections: 'Collections', collection: 'Collection', tendances: 'Tendances', tenues: 'Tenues' };
  var DOWN = { compte: 'Mon compte', panier: 'Panier' };
  var st = document.createElement('style');
  st.textContent = '#se-rd{position:fixed;inset:0;z-index:99998;background:#1C1819;color:#F3EFEE;display:grid;place-items:center;font:700 clamp(30px,7vw,64px) "El Messiri",serif}' +
    '#se-rd.cover{transform:translateY(-100%)}#se-rd.cover.go{transform:none;transition:transform .5s ' + E + '}' +
    '#se-rd.up{transform:translateY(-100%);transition:transform .9s ' + E + '}#se-rd.down{transform:translateY(100%);transition:transform .9s ' + E + '}' +
    '#se-ov{position:fixed;inset:0;z-index:99999;background:#1C1819;display:grid;place-items:center;transition:opacity .5s}#se-ov.out{opacity:0}' +
    '#se-ov .w{display:flex;align-items:center;gap:14px;perspective:600px}' +
    '#se-ov .cb{width:54px;height:54px;border-radius:11px;background:var(--or,#E3202F);color:#fff;display:grid;place-items:center;font:700 28px "El Messiri",serif;animation:se-rot 1s ' + E + ' both}' +
    '#se-ov .nm{font:700 34px "El Messiri",serif;color:#F3EFEE;opacity:0;max-width:0;overflow:hidden;white-space:nowrap;animation:se-nm .7s .9s ' + E + ' forwards}' +
    '#se-ov .sk{position:absolute;bottom:calc(24px + env(safe-area-inset-bottom,0px));background:none;border:1px solid #F3EFEE55;color:#F3EFEE;border-radius:8px;padding:7px 14px;font:inherit;cursor:pointer}' +
    '@keyframes se-rot{from{transform:rotateY(-200deg) rotateX(40deg);opacity:0}to{transform:none;opacity:1}}@keyframes se-nm{to{opacity:1;max-width:260px}}';
  document.head.appendChild(st);
  function drop(el) { if (el && el.parentNode) el.parentNode.removeChild(el); }
  /* Arrivée sur une page après un clic : le rideau (déjà en place) monte ou descend */
  var rd = document.getElementById('se-rd');
  if (rd) { var down = rd.getAttribute('data-k') === 'd'; requestAnimationFrame(function () { setTimeout(function () { rd.classList.add(down ? 'down' : 'up'); setTimeout(function () { drop(rd); }, 1000); }, 120); }); }
  /* Accueil : une seule fois par visite */
  var ov = document.getElementById('se-ov');
  if (ov) {
    try { sessionStorage.setItem('se_intro', '1'); } catch (e) {}
    ov.innerHTML = '<div class="w"><div class="cb">S</div><div class="nm">SenMarché</div></div><button class="sk" type="button">Passer</button>';
    var end = function () { ov.classList.add('out'); setTimeout(function () { drop(ov); }, 550); };
    ov.querySelector('.sk').onclick = end; setTimeout(end, 2200);
  }
  /* Clic vers un univers, une collection, le compte ou le panier : le rideau couvre l'écran puis la page change */
  document.addEventListener('click', function (e) {
    if (!full || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
    if (u.origin !== location.origin || u.pathname === location.pathname) return;
    var m = u.pathname.split('/').pop().replace(/\.html$/, ''), name = UP[m], k = 'r';
    if (!name && DOWN[m]) { name = DOWN[m]; k = 'd'; }
    if (!name) return;
    e.preventDefault();
    var el = document.createElement('div'); el.id = 'se-rd'; el.className = 'cover'; el.textContent = name; document.body.appendChild(el);
    void el.offsetWidth; el.classList.add('go');
    try { sessionStorage.setItem('se_rd', k + '|' + name); } catch (x) {}
    setTimeout(function () { location.href = u.href; }, 520);
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) { drop(document.getElementById('se-rd')); drop(document.getElementById('se-ov')); } });
})();
