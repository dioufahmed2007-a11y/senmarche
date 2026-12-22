/* SenMarché : sons (synthétisés, aucun fichier à charger) et zoom produit.
   Sons : bois doux, froissement de tissu, cloche de boutique. Volume bas, déclenchés seulement par une action. */
(function () {
  var AC, master, NB, on = true;
  try { on = localStorage.getItem('se_son') !== '0'; } catch (e) {}

  function ctx() {
    if (!AC) {
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      AC = new C(); master = AC.createGain(); master.gain.value = 0.5;
      var lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 4200; lp.Q.value = 0.5;
      var comp = AC.createDynamicsCompressor(); master.connect(lp); lp.connect(comp); comp.connect(AC.destination);
      NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
      var d = NB.getChannelData(0), b = 0;
      for (var i = 0; i < d.length; i++) { b = 0.97 * b + 0.03 * (Math.random() * 2 - 1); d[i] = b * 8; }
    }
    if (AC.state === 'suspended') AC.resume();
    return AC;
  }
  function env(g, t, a, d, peak) {
    a = Math.max(a, 0.014);                                   /* fondu d'entrée : jamais de claquement */
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);   /* fondu de sortie progressif */
    g.gain.linearRampToValueAtTime(0, t + a + d + 0.06);
  }
  function osc(type, f, t, a, d, peak, f2) {
    var o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + a + d);
    env(g, t, a, d, peak); o.connect(g); g.connect(master); o.start(t); o.stop(t + a + d + 0.05);
  }
  function noise(t, a, d, peak, f1, f2, q, type) {
    var s = AC.createBufferSource(); s.buffer = NB; s.loop = true;
    var f = AC.createBiquadFilter(); f.type = type || 'bandpass'; f.Q.value = q || 1;
    f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + a + d);
    var g = AC.createGain(); env(g, t, a, d, peak);
    s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random()); s.stop(t + a + d + 0.05);
  }
  function bell(f, t, d, peak) {
    [[1, 1], [2.76, 0.35], [5.4, 0.12]].forEach(function (p) { osc('sine', f * p[0], t, 0.014, d / Math.pow(p[0], 0.3), peak * p[1]); });
  }
  var P = {
    tick: function (t) { osc('sine', 820, t, 0.012, 0.08, 0.08, 560); },
    fabric: function (t) { noise(t, 0.09, 0.26, 0.16, 450, 2200, 0.7); },
    col: function (t) { noise(t, 0.06, 0.2, 0.1, 800, 1900, 1); osc('sine', 392, t + 0.06, 0.02, 0.22, 0.04); },
    add: function (t) { osc('sine', 150, t, 0.01, 0.14, 0.2, 80); bell(659, t + 0.07, 0.8, 0.08); bell(988, t + 0.17, 1.0, 0.055); },
    fav: function (t) { osc('triangle', 523, t, 0.012, 0.3, 0.09); osc('sine', 784, t + 0.08, 0.014, 0.5, 0.07); osc('sine', 1047, t + 0.08, 0.014, 0.34, 0.02); },
    unfav: function (t) { osc('triangle', 392, t, 0.012, 0.24, 0.07, 330); },
    open: function (t) { noise(t, 0.12, 0.34, 0.14, 320, 1500, 0.6); },
    close: function (t) { noise(t, 0.08, 0.28, 0.12, 1300, 280, 0.6); },
    zoom: function (t) { noise(t, 0.06, 0.14, 0.06, 1600, 2800, 1.2); },
    rideau: function (t) { noise(t, 0.1, 0.5, 0.15, 250, 1400, 0.6); osc('sine', 90, t + 0.03, 0.03, 0.32, 0.1, 60); },
    balai: function (t) { noise(t, 0.06, 0.38, 0.12, 400, 3000, 0.9); },
    souffle: function (t) { noise(t, 0.25, 0.6, 0.06, 700, 1800, 0.5); },
    cloche: function (t) { bell(784, t, 1.2, 0.07); bell(1175, t + 0.14, 1.4, 0.05); },
    ok: function (t) { [523, 659, 784, 1047].forEach(function (f, i) { bell(f, t + i * 0.1, 0.7, 0.06); }); }
  };
  var last = {};
  var FX = window.SEFX = {
    play: function (n) {
      if (!on || !P[n]) return; var now = Date.now(); if (last[n] && now - last[n] < 120) return; last[n] = now;
      try { if (!ctx()) return; P[n](AC.currentTime + 0.005); } catch (e) {}
    },
    set: function (v) { on = !!v; try { localStorage.setItem('se_son', on ? '1' : '0'); } catch (e) {} },
    get on() { return on; }
  };

  var css = '.sefx-snd{background:none;border:0;color:inherit;cursor:pointer;display:inline-grid;place-items:center;padding:0}' +
    '.sefx-snd svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2}.sefx-snd[aria-pressed=false] .w{display:none}.sefx-snd[aria-pressed=true] .x{display:none}' +
    '.sefx-pane{position:absolute;z-index:6;background:var(--card);border:1px solid var(--border);border-radius:14px;overflow:hidden;opacity:0;pointer-events:none;transition:opacity .22s}.sefx-pane.on{opacity:1}' +
    '.sefx-pane img{position:absolute;left:0;top:0;max-width:none;object-fit:cover;will-change:transform}' +
    '.sefx-lens{position:absolute;left:0;top:0;border:1px solid var(--ink);background:color-mix(in srgb,var(--ink) 9%,transparent);opacity:0;pointer-events:none;transition:opacity .2s;z-index:3}.sefx-lens.on{opacity:1}' +
    '.sefx-zt{position:absolute;left:10px;bottom:10px;z-index:4;font:inherit;font-size:.78rem;padding:.35rem .7rem;border-radius:8px;border:1px solid var(--border);background:var(--card);color:var(--ink);cursor:pointer}.sefx-zt[aria-pressed=false]{opacity:.7}' +
    '.stage.sefx-zin{touch-action:none}.stage.sefx-zin img.on{transform:scale(2.4);transform-origin:var(--ox,50%) var(--oy,50%);transition:opacity .35s,transform .3s ease}' +
    '@media(prefers-reduced-motion:reduce){.sefx-pane,.sefx-lens{transition:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* Bouton son dans la barre du haut */
  function soundBtn() {
    var nr = document.querySelector('.nav-right'); if (!nr || document.querySelector('.sefx-snd')) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'nav-icon sefx-snd';
    b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path class="w" d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/><path class="x" d="M17 9l5 6M22 9l-5 6"/></svg>';
    function lab() { b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Couper le son' : 'Activer le son'); }
    lab(); b.onclick = function () { FX.set(!on); lab(); FX.play('tick'); };
    nr.insertBefore(b, nr.firstChild);
  }

  /* Zoom produit façon Amazon : loupe sur la photo, détail agrandi à droite ; en zoom sur place au toucher */
  FX.zoom = function (stage) {
    if (!stage || stage._z) return; stage._z = 1;
    var gal = stage.closest('.gal') || stage.parentElement, host = gal.parentElement, info = host.querySelector('.info');
    host.style.position = 'relative';
    var lens = document.createElement('div'); lens.className = 'sefx-lens'; stage.appendChild(lens);
    var pane = document.createElement('div'); pane.className = 'sefx-pane'; var zi = document.createElement('img'); zi.alt = ''; pane.appendChild(zi); host.appendChild(pane);
    var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'sefx-zt'; stage.appendChild(btn);
    var zoomOn = false; try { zoomOn = localStorage.getItem('se_zoom') === '1'; } catch (e) {}
    var S = 2.6, lastSound = 0;
    function fine() { return matchMedia('(hover:hover) and (pointer:fine)').matches && innerWidth > 720; }
    function label() { btn.textContent = zoomOn ? 'Zoom activé' : 'Activer le zoom'; btn.setAttribute('aria-pressed', zoomOn); }
    function cur() { return stage.querySelector('img.on') || stage.querySelector('img'); }
    function place() {
      var h = host.getBoundingClientRect(), s = stage.getBoundingClientRect(), i = info ? info.getBoundingClientRect() : null;
      var w = i ? i.width : s.width, hg = Math.min(s.height, innerHeight * 0.85);
      pane.style.left = ((i ? i.left : s.right + 16) - h.left) + 'px'; pane.style.top = (s.top - h.top) + 'px';
      pane.style.width = w + 'px'; pane.style.height = hg + 'px';
      zi.style.width = s.width * S + 'px'; zi.style.height = s.height * S + 'px';
      return { s: s, w: w, h: hg };
    }
    function hide() { pane.classList.remove('on'); lens.classList.remove('on'); stage.classList.remove('sefx-zin'); }
    function move(e) {
      var s = stage.getBoundingClientRect(), fx = Math.min(1, Math.max(0, (e.clientX - s.left) / s.width)), fy = Math.min(1, Math.max(0, (e.clientY - s.top) / s.height));
      if (e.pointerType === 'mouse' && fine()) {
        var p = place(), lw = p.w / S, lh = p.h / S;
        var lx = Math.min(s.width - lw, Math.max(0, fx * s.width - lw / 2)), ly = Math.min(s.height - lh, Math.max(0, fy * s.height - lh / 2));
        lens.style.width = lw + 'px'; lens.style.height = lh + 'px'; lens.style.transform = 'translate(' + lx + 'px,' + ly + 'px)';
        zi.style.transform = 'translate(' + (-lx * S) + 'px,' + (-ly * S) + 'px)';
      } else { stage.style.setProperty('--ox', fx * 100 + '%'); stage.style.setProperty('--oy', fy * 100 + '%'); }
    }
    var inside = false, lastE = null;
    function enter(e) {
      var c = cur(); if (!c) return; zi.src = c.currentSrc || c.src;
      if (fine()) { place(); pane.classList.add('on'); lens.classList.add('on'); } else stage.classList.add('sefx-zin');
      if (Date.now() - lastSound > 900) { lastSound = Date.now(); FX.play('zoom'); }
      move(e);
    }
    label();
    btn.onclick = function (e) {
      e.stopPropagation(); zoomOn = !zoomOn;
      try { localStorage.setItem('se_zoom', zoomOn ? '1' : '0'); } catch (_) {}
      label(); hide(); FX.play('tick');
      if (zoomOn && inside && lastE && lastE.pointerType === 'mouse') enter(lastE);   /* actif tout de suite, sans sortir du cadre */
    };
    stage.addEventListener('pointerenter', function (e) { inside = true; lastE = e; if (zoomOn && e.pointerType === 'mouse') enter(e); });
    stage.addEventListener('pointermove', function (e) { lastE = e; if (!zoomOn) return; if (e.pointerType === 'mouse' || stage.classList.contains('sefx-zin')) move(e); });
    stage.addEventListener('pointerleave', function (e) { inside = false; if (e.pointerType === 'mouse') hide(); });
    var t0 = 0, x0 = 0, y0 = 0;
    stage.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') { t0 = Date.now(); x0 = e.clientX; y0 = e.clientY; } });
    stage.addEventListener('pointerup', function (e) {
      if (!zoomOn || e.pointerType === 'mouse' || e.target === btn) return;
      if (Date.now() - t0 < 300 && Math.abs(e.clientX - x0) < 8 && Math.abs(e.clientY - y0) < 8) {
        if (stage.classList.contains('sefx-zin')) stage.classList.remove('sefx-zin'); else { move(e); stage.classList.add('sefx-zin'); FX.play('zoom'); }
      }
    });
  };

  /* Sons des gestes de la page produit et de l’apparition du zoom */
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t.closest) return;
    if (t.closest('#sizes button')) FX.play('tick');
    else if (t.closest('#dots button')) FX.play('fabric');
    else if (t.closest('.lk')) FX.play('tick');
    else if (t.closest('#g-open')) FX.play('open');
  });
  /* Cœurs : le cœur se remplit du bas vers le haut, avec un petit rebond */
  var HEART = 'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z';
  function hearts() {
    document.querySelectorAll('.p-wish:not([data-hf])').forEach(function (b) {
      b.setAttribute('data-hf', '1');
      var base = b.querySelector('svg');
      if (!base) { b.textContent = ''; b.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" style="width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2.2"><path d="' + HEART + '"/></svg>'); base = b.querySelector('svg'); }
      var w = parseFloat(getComputedStyle(base).width) || 16, f = base.cloneNode(true);
      f.setAttribute('class', 'sefx-hf'); f.setAttribute('aria-hidden', 'true'); f.style.width = w + 'px'; f.style.height = w + 'px'; b.appendChild(f);
    });
  }
  var lastWish = 0;
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.p-wish')) lastWish = Date.now(); }, true);
  var hs = document.createElement('style');
  hs.textContent = '.p-wish[data-hf]{display:grid;place-items:center}.p-wish[data-hf] svg{grid-area:1/1}.p-wish[data-hf] svg:not(.sefx-hf){fill:none!important}' +
    '.sefx-hf{fill:currentColor!important;stroke:none!important;clip-path:inset(100% 0 0 0);transition:clip-path .55s cubic-bezier(.22,.61,.36,1);pointer-events:none}' +
    '.p-wish.active .sefx-hf{clip-path:inset(0 0 0 0)}.sefx-pop{animation:sefxpop .6s cubic-bezier(.34,1.56,.64,1)}' +
    '@keyframes sefxpop{35%{transform:scale(1.28)}}@media(prefers-reduced-motion:reduce){.sefx-hf{transition:none}.sefx-pop{animation:none}}';
  document.head.appendChild(hs);
  new MutationObserver(function (ms) {
    ms.forEach(function (m) {
      var el = m.target;
      if (el.classList && el.classList.contains('p-wish') && el.classList.contains('active') && (m.oldValue || '').split(' ').indexOf('active') < 0 && Date.now() - lastWish < 900) {
        el.classList.remove('sefx-pop'); void el.offsetWidth; el.classList.add('sefx-pop'); setTimeout(function () { el.classList.remove('sefx-pop'); }, 700);
      }
    });
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'], attributeOldValue: true, subtree: true });

  /* Le titre du bloc « Complète… » suit le type d'article */
  function lookTitle() {
    var h = document.querySelector('#look-sec h2'), c = document.getElementById('c-cat'); if (!h || !c) return;
    var cat = (c.textContent || '').trim(); if (!cat || cat === '\u2026') return;
    var s = 'Complète ton look';
    if (/cuisine|[ée]lectrom|m[ée]nag|mixeur|blender|frigo|r[ée]frig|cong[ée]l|cuisini|micro|vaisselle|ustensile/i.test(cat)) s = 'Complète ta cuisine';
    else if (/maison|d[ée]co|meuble|ventil|clim|linge|salon|chambre|jardin|bricol/i.test(cat)) s = 'Complète ta maison';
    else if (/[ée]lectron|high-?tech|t[ée]l[ée]phon|informat/i.test(cat)) s = 'Complète ton équipement';
    else if (/soin|cosm|beaut|maquill|vernis|parfum|peau|cheveux|visage/i.test(cat)) s = 'Complète ta routine';
    else if (/sport|fitness|foot|combat|boxe|running/i.test(cat)) s = 'Complète ta tenue de sport';
    if (h.textContent !== s) h.textContent = s;
  }
  /* Icônes fines à la place des emojis (les emojis venant de la base de données sont convertis à l'affichage) */
  var EMO = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{2604}\u{2607}-\u{2712}\u{2715}-\u{27BF}\u{2B50}\u{231A}-\u{23FF}][\uFE0F\u200D]*/gu;
  var IC = {
    cart: '<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H4v2a3 3 0 0 0 3 3M16 6h4v2a3 3 0 0 1-3 3"/><path d="M12 13v4M8 21h8M10 17h4"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    shop: '<path d="M3 21h18M5 21V8l7-4 7 4v13"/><path d="M9 21v-6h6v6"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    box: '<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>',
    truck: '<path d="M2 6h11v10H2zM13 9h4l4 4v3h-8"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/>',
    card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    gift: '<rect x="3" y="8" width="18" height="4"/><path d="M12 8v13M5 12v9h14v-9"/><path d="M12 8c-2 0-4-1-4-3s3-2 4 3zM12 8c2 0 4-1 4-3s-3-2-4 3z"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/>',
    pin: '<path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.4"/>',
    phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    heart: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.2"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    shield: '<path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
  };
  var AL = { '\u{1F6D2}': 'cart', '\u{1F6CD}': 'cart', '\u{1F3C6}': 'trophy', '\u{1F310}': 'globe', '\u{1F3E2}': 'shop', '\u{1F3EC}': 'shop', '\u{1F3EA}': 'shop',
    '\u{1F512}': 'lock', '\u{1F510}': 'lock', '\u{1F4E6}': 'box', '\u{1F69A}': 'truck', '\u{1F69B}': 'truck', '\u{1F4B3}': 'card', '\u2705': 'check', '\u2B50': 'star',
    '\u{1F381}': 'gift', '\u{1F4AC}': 'chat', '\u{1F4CD}': 'pin', '\u{1F4F1}': 'phone', '\u2764': 'heart', '\u2665': 'heart', '\u{1F3F7}': 'tag', '\u{1F464}': 'user',
    '\u{1F6E1}': 'shield', '\u23F0': 'clock', '\u23F1': 'clock', '\u{1F550}': 'clock' };
  function iconSvg(n) { return '<span class="sefx-ic" aria-hidden="true"><svg viewBox="0 0 24 24">' + IC[n] + '</svg></span>'; }
  function iconsIn(root) {
    if (!root) return; var nodes = [];
    if (root.nodeType === 3) nodes.push(root);
    else if (root.nodeType === 1) { var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); while (w.nextNode()) nodes.push(w.currentNode); }
    nodes.forEach(function (n) {
      var s = n.nodeValue; if (!s) return; EMO.lastIndex = 0; if (!EMO.test(s)) return; EMO.lastIndex = 0;
      var p = n.parentNode; if (!p || /^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT)$/.test(p.nodeName)) return;
      if (p.closest && p.closest('.p-wish,[data-noicon]')) return;
      if (/^(OPTION|TITLE)$/.test(p.nodeName)) { n.nodeValue = s.replace(EMO, ''); return; }
      var html = s.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; })
        .replace(EMO, function (m) { var k = m.replace(/[\uFE0F\u200D]/g, ''); return AL[k] ? iconSvg(AL[k]) : ''; });
      var tpl = document.createElement('template'); tpl.innerHTML = html; p.replaceChild(tpl.content, n);
    });
  }
  var ics = document.createElement('style');
  ics.textContent = '.sefx-ic{display:inline-block;width:1.1em;height:1.1em;vertical-align:-.18em;margin-right:.35em}.sefx-ic svg{width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}';
  document.head.appendChild(ics);

  function boot() {
    var raf = 0;
    function refresh() {
      soundBtn(); hearts(); lookTitle();
      var s = document.getElementById('stage'); if (s) FX.zoom(s);
    }
    refresh(); iconsIn(document.body);
    new MutationObserver(function (ms) { ms.forEach(function (m) { m.addedNodes.forEach(function (x) { if (x.nodeType === 1 || x.nodeType === 3) iconsIn(x); }); }); }).observe(document.body, { childList: true, subtree: true });
    new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; refresh(); }); }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
