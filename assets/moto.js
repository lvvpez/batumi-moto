/* Batumi Moto : la page se regarde à travers un masque d'enduro. Aucune librairie. Sans ce fichier, ou en « animations réduites », tout est déjà là. */
(function () {
  var R = document.documentElement; if (!R.classList.contains('pret')) return;
  var $ = function (s, c) { return (c || document).querySelector(s); }, $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var lim = function (v, a, b) { return v < a ? a : v > b ? b : v; }, lin = function (a, b, v) { return lim((v - a) / (b - a), 0, 1); }, pas = function (a, b, v) { v = lin(a, b, v); return v * v * (3 - 2 * v); }, mix = function (a, b, k) { return a + (b - a) * k; };
  var doigt = matchMedia('(hover:none)').matches, now = function () { return performance.now(); };

  /* ================= l'ouverture : on regarde à travers le masque ================= */
  var casque = $('.casque');
  if (casque) (function () {
    var accueil = casque.classList.contains('grand'), M = +casque.dataset.m || 0, toile = $('.boue', casque), scene = $('.scene', casque), monde = $('.monde', casque), devant = $('.devant', casque), h1 = $('h1', casque);
    var vitre = $('.vitre', casque), mire = $('.mire', casque), copie = vitre && $('.cri', vitre), passe = $('.passe', casque), flou = $('.flou', casque), soleil = $('.soleil', casque), tab = $('.languette', casque), geste = $('.geste', casque), bas = $('.bas,.txt', casque);
    if (geste && doigt) geste.textContent = geste.dataset.m;
    /* la moto du premier plan ; sur téléphone elle se pose juste au-dessus du texte, quelle que soit sa hauteur */
    var moto = $('.moto', casque), nette = moto && $('.nette', moto), vite = moto && $('.vite', moto), jets = moto ? $$('.jet', moto) : [], tm = 0, posee = false, gicle = false;
    function cale() { if (moto) casque.style.setProperty('--bh', bas.offsetHeight + 'px'); } cale(); addEventListener('resize', cale); if (document.fonts) document.fonts.ready.then(cale);
    var b = null; try { b = window.Boue && Boue(toile, { matiere: M }); } catch (e) { b = null; }
    function sansVerre() { casque.classList.add('net'); [scene, monde, devant, h1, copie, mire, moto].forEach(function (e) { if (e) { e.style.transform = ''; e.style.opacity = ''; } }); }
    if (!b) { sansVerre(); return; }
    var W, H, asp, haut; function taille() { W = casque.clientWidth; H = casque.clientHeight; asp = W / H; haut = asp < .95; } taille();
    var T = accueil ? { film: 1.28, dure: .66 } : { film: .92, dure: .56 }, bout = function () { return asp * 1.0085 + .09 + b.ray * 2.2; };
    var t0 = 0, avant = 0, marche = false, visible = true, fini = false, tx = 0, ty = 0, mx = 0, my = 0, lx = null, ly = null, tire = null, arrache = null, coups = 0, dernier = 0, vie = 0, peine = 0;

    /* l'eau montre le paysage à l'envers dans chaque goutte : on lui donne l'image de l'écran */
    if (M === 2) (function () {
      var im = $('.pic img', casque), loin = $('.loin', casque), faire = function () {
        var k = Math.min(1, 1100 / W), o = casque.getBoundingClientRect(), z = function () { var c = document.createElement('canvas'); c.width = W * k; c.height = H * k; return c; }, c = z(), x = c.getContext('2d'), d = z(), y = d.getContext('2d'), r;
        var pose = function (x, i) { r = i.getBoundingClientRect(); var s = Math.max(r.width / i.naturalWidth, r.height / i.naturalHeight), sw = r.width / s, sh = r.height / s, p = getComputedStyle(i).objectPosition.split(' ').map(parseFloat); x.drawImage(i, (i.naturalWidth - sw) * p[0] / 100, (i.naturalHeight - sh) * p[1] / 100, sw, sh, (r.left - o.left) * k, (r.top - o.top) * k, r.width * k, r.height * k); };
        x.fillStyle = getComputedStyle(casque).backgroundColor; x.fillRect(0, 0, c.width, c.height); if (loin.naturalWidth) pose(x, loin); pose(y, im);
        /* la photo se fond du même côté qu'à l'écran */
        var X = (r.left - o.left) * k, L = r.width * k, f = haut ? y.createLinearGradient(0, r.height * k * .84, 0, r.height * k) : casque.classList.contains('flip') ? y.createLinearGradient(X + L * .82, 0, X + L, 0) : y.createLinearGradient(X + L * .18, 0, X, 0); f.addColorStop(0, '#000'); f.addColorStop(1, 'transparent'); y.globalCompositeOperation = 'destination-in'; y.fillStyle = f; y.fillRect(0, 0, d.width, d.height); x.drawImage(d, 0, 0); b.scene(c);
      };
      if (im.complete && im.naturalWidth) faire(); else im.addEventListener('load', faire); addEventListener('resize', faire);
    })();

    /* où ça tape. [x, y, rayon, instant] ; d'abord au passage de la moto, puis partout */
    function ouvre() {
      var d = haut ? .75 : 1, L, C;
      if (accueil) {
        L = haut ? [[.80, .34, .21, .26], [.42, .44, .23, .34], [.12, .28, .20, .42], [.72, .66, .23, .46], [.22, .72, .23, .50], [.60, .90, .20, .55], [.55, .14, .19, .58], [.08, .95, .16, .60], [.50, .56, .20, .49], [.90, .84, .19, .56], [.16, .52, .18, .58], [.92, .16, .17, .60]]
          : [[.84, .36, .40, .24], [.60, .30, .42, .31], [.34, .38, .42, .38], [.12, .30, .40, .45], [.72, .80, .38, .47], [.44, .78, .40, .51], [.18, .84, .36, .55], [.94, .74, .32, .57], [.52, .06, .32, .59], [.22, .56, .36, .50], [.86, .10, .32, .55], [.60, .56, .32, .58], [.04, .60, .30, .60]];
        C = haut ? [[0, .955, .085], [1, .80, .085], [0, .50, .075], [1, .43, .07]] : [[0, .985, .17], [.985, .985, .15], [0, .20, .17], [1, .56, .12], [.30, -.01, .11], [.60, 1.0, .07]];
      } else {
        L = haut ? [[.75, .80, .20, .12], [.25, .70, .20, .18], [.55, .92, .18, .22], [.5, .5, .18, .26], [.15, .92, .14, .28]] : [[.82, .40, .38, .10], [.58, .66, .38, .16], [.90, .84, .30, .20], [.40, .30, .32, .24], [.16, .72, .32, .28], [.70, .12, .28, .30]];
        C = haut ? [[0, .97, .07], [1, .62, .07]] : [[1, .98, .15], [.44, 1, .12], [1, .06, .15], [.62, .0, .11], [0, .02, .13]];
      }
      /* l'eau laisse les pilotes à découvert */
      if (M === 2) L = haut ? [[.80, .88, .17, .12], [.18, .86, .17, .18], [.55, .95, .15, .22], [.88, .60, .14, .26], [.10, .60, .13, .28]] : [[.82, .40, .36, .10], [.70, .74, .34, .16], [.92, .84, .28, .20], [.10, .80, .30, .24], [.38, .90, .30, .28], [.74, .10, .26, .30]];
      L.forEach(function (l) { b.giclee(l[0], l[1], l[2], { t: l[3], ox: l[0] + .10, oy: .02, densite: d * (M === 2 ? 1.5 : 1.15) }); });
      C.forEach(function (c) { b.giclee(c[0], c[1], c[2], { t: .5, verre: 1, densite: .7 }); });
    }
    /* la ligne de déchirure, en points de l'écran : le titre collé au film part avec lui */
    function coupe(c) {
      if (!vitre) return; var s = Math.max(c - b.ray, 2 * c - 3.1416 * b.ray); if (s <= 0) { vitre.style.clipPath = ''; return; }
      var X = function (Y) { return ((asp + .13 * (Y - .42) - s * 1.0084) * H).toFixed(1) + 'px'; }; vitre.style.clipPath = 'polygon(0 0,' + X(1) + ' 0,' + X(0) + ' 100%,0 100%)';
    }
    function libre() { b.net(); if (!fini) { fini = true; casque.classList.add('net'); } if (vitre) vitre.style.clipPath = ''; coups = 0; }
    function dechire(de, d) { arrache = { de: de, t: now(), d: d }; b.repose(); casque.classList.remove('sali'); }

    /* elle entre par la droite dès que le film est parti, bloque la roue, plonge sur sa fourche, jette sa gerbe et ne bouge plus */
    function arrivee(t) {
      if (!tm && t >= T.film + T.dure - .10 && nette.complete) tm = t;
      if (!tm) { moto.style.opacity = 0; return; }
      var u = t - tm, D = .62, k = lin(0, D, u), v = Math.max(0, u - D), a = Math.exp(-5.5 * v), L = W - moto.offsetLeft + 40;
      var x = L * Math.pow(1 - k, 2.3) - mx * 20, r = k < 1 ? 3 - 8 * k * k * k : -5 * a * Math.cos(12.5 * v), ec = k < 1 ? 1 : 1 - .03 * a * Math.sin(12.5 * v);
      moto.style.opacity = 1; moto.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + (-my * 5).toFixed(2) + 'px,0) rotate(' + r.toFixed(3) + 'deg) scaleY(' + ec.toFixed(4) + ')';
      if (posee) return;
      vite.style.opacity = (1 - lin(.55, .92, k)).toFixed(3); nette.style.opacity = lin(.16, .40, k).toFixed(3);
      jets.forEach(function (j, i) {
        var q = lin(.30 + i * .05, 1.20 + i * .06, u), e = 1 - Math.pow(1 - q, 2.6), g = i ? 1 : -1; j.style.opacity = q > 0 ? (1 - pas(.50, 1, q)).toFixed(3) : 0;
        j.style.transform = 'translate3d(0,' + (H * .05 * q * q).toFixed(1) + 'px,0) rotate(' + (g * (-14 + 20 * q)).toFixed(2) + 'deg) scale(' + (g * (.16 + .94 * e)).toFixed(3) + ',' + (.16 + .94 * e).toFixed(3) + ')';
      });
      if (!gicle && u > .50) { gicle = true; if (u < 1.4) (haut ? [[.03, .60, .050], [.13, .66, .024]] : [[.07, .30, .085], [.14, .12, .065], [.19, .37, .036]]).forEach(function (l, i) { b.giclee(l[0], l[1], l[2], { t: i * .05, ox: haut ? .2 : .26, oy: haut ? .38 : .14, verre: 1, densite: .5 }); }); }
      if (u > 1.4) { posee = true; nette.style.opacity = ''; jets.concat(vite).forEach(function (e) { e.classList.add('fin'); }); }
    }

    function boucle(n) {
      if (!visible || document.hidden || b.perdu()) { marche = false; avant = 0; if (b.perdu()) sansVerre(); return; }
      var dt = avant ? Math.min(.05, (n - avant) / 1000) : 0, t = t0 ? (n - t0) / 1000 : 0; avant = n;
      /* téléphone qui peine : la toile rétrécit, la scène reste la même */
      if (dt > .024) { if (++peine > 14) { peine = 0; b.allege(); } } else if (peine > 0) peine -= .5;
      mx += (tx - mx) * .06; my += (ty - my) * .06;
      var pop = 1 + (haut ? .045 : .085) * (1 - (1 - Math.pow(1 - lin(T.film, T.film + 1.5, t), 3))), sec = accueil ? (1 - pas(.35, .85, t)) * lin(0, .12, t) : 0, vx = Math.sin(t * 171) * 3.2 * sec, vy = Math.sin(t * 233 + 1) * 4.2 * sec;
      scene.style.transform = 'translate3d(' + vx.toFixed(2) + 'px,' + vy.toFixed(2) + 'px,0) scale(' + pop.toFixed(4) + ')';
      if (accueil) {
        var o = lin(.62, .78, t), z = 1 + .22 * Math.pow(1 - lin(.62, .90, t), 3), py = (-my * 5).toFixed(2), c3 = 'translate3d(' + (-mx * 9).toFixed(2) + 'px,' + py + 'px,0)';
        monde.style.transform = 'translate3d(' + (-mx * 5).toFixed(2) + 'px,' + (-my * 3).toFixed(2) + 'px,0)'; devant.style.transform = 'translate3d(' + (-mx * 15).toFixed(2) + 'px,' + (-my * 4).toFixed(2) + 'px,0)';
        h1.style.transform = c3; h1.style.opacity = t > .95 ? 1 : 0; copie.style.opacity = fini ? 1 : o; copie.style.transform = fini || t >= T.film ? c3 : 'scale(' + z.toFixed(4) + ')';
        mire.style.transform = scene.style.transform;
        flou.style.opacity = (1 - lin(.62, .95, t)).toFixed(3);
        var k = lin(0, .60, t); passe.style.opacity = k > 0 && k < 1 ? 1 : 0; passe.style.transform = 'translate3d(' + (mix(1.02, haut ? -1.75 : -.95, k) * W).toFixed(1) + 'px,' + (H * .10 * k).toFixed(1) + 'px,0) rotate(' + (-5 + 5 * k).toFixed(2) + 'deg) scale(' + (.78 + .95 * k * k).toFixed(3) + ')';
      }
      if (moto) arrivee(t);
      if (soleil) soleil.style.opacity = (pas(T.film, T.film + .3, t) * (1 - pas(T.film + .3, T.film + 1.6, t)) * .85 + .15 * pas(T.film, T.film + 1, t)).toFixed(3);
      b.masque(accueil ? mix(.055, -.27, Math.pow(lin(T.film + .12, T.film + 1.15, t), 2)) : mix(.04, -.27, Math.pow(lin(T.film + .05, T.film + .8, t), 2)));
      if (t0 && !fini && !arrache && t >= T.film) dechire(-b.ray, T.dure * 1000);
      if (arrache) { var q = (n - arrache.t) / arrache.d, e = Math.pow(lim(q, 0, 1), 1.7), c = mix(arrache.de, bout(), e); b.film(c); if (!fini) coupe(c); if (tab) tab.style.transform = 'translate3d(' + (-Math.min(1, e * 1.6) * W * 1.1).toFixed(0) + 'px,0,0)'; if (q >= 1) { arrache = null; libre(); if (tab) { tab.style.transform = ''; tab.classList.remove('la'); void tab.offsetWidth; tab.classList.add('la'); } } }
      /* de temps en temps, une autre moto passe au loin */
      if (fini && !arrache && t > 9 && vie < 4 && n - dernier > 7500) { dernier = n; vie++; b.giclee(vie % 2 ? .0 : 1, .25 + Math.random() * .3, .06 + Math.random() * .03, { densite: .4, verre: 1 }); }
      b.image(dt);
      if (fini && !b.vivant() && !arrache && !tire && Math.abs(tx - mx) + Math.abs(ty - my) < .004 && t > 5 && vie >= 4) { marche = false; avant = 0; return; }
      requestAnimationFrame(boucle);
    }
    function lance() { if (!marche && visible && !document.hidden) { marche = true; requestAnimationFrame(boucle); } }
    new IntersectionObserver(function (l) { visible = l[0].isIntersecting; if (visible) lance(); }).observe(casque);
    document.addEventListener('visibilitychange', lance); addEventListener('resize', function () { taille(); lance(); });

    /* le gant */
    function point(e) { var r = casque.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height]; }
    casque.addEventListener('pointermove', function (e) {
      var p = point(e); if (e.pointerType === 'mouse') { tx = p[0] * 2 - 1; ty = 1 - p[1] * 2; }
      if (tire || arrache || !t0) { lx = null; lance(); return; }
      if (lx !== null && (Math.abs(p[0] - lx) * asp + Math.abs(p[1] - ly)) > .002) { b.essuie(lx, ly, p[0], p[1], e.pointerType === 'mouse' ? .062 : haut ? .052 : .09, .92); if (geste && fini && !coups) geste.dataset.vu = 1; }
      lx = p[0]; ly = p[1]; lance();
    }, { passive: true });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { casque.addEventListener(n, function (e) { if (n !== 'pointerup' || e.pointerType !== 'mouse') lx = null; }); });
    casque.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') { var p = point(e); lx = p[0]; ly = p[1]; } }, { passive: true });
    casque.addEventListener('click', function (e) {
      if (e.target.closest('a,button') || arrache || !fini) return; var p = point(e), u = haut ? .13 + Math.random() * .05 : .24 + Math.random() * .10;
      b.giclee(p[0], p[1], u, { ox: p[0] + (Math.random() - .5) * .3, oy: Math.max(-.1, p[1] - .5), densite: .9 }); coups++; casque.classList.add('sali');
      if (geste && coups >= 3) { geste.textContent = geste.dataset.pret; geste.classList.add('pret-la'); var bt = $('.btn', bas); bt.classList.remove('hop'); void bt.offsetWidth; bt.classList.add('hop'); }
      lance();
    });
    /* la languette : on tire, le film s'arrache */
    if (tab) {
      tab.addEventListener('pointerdown', function (e) { if (arrache || !fini) return; tire = { x: e.clientX, c: -b.ray, v: 0, bouge: false, id: e.pointerId }; try { tab.setPointerCapture(e.pointerId); } catch (x) {} lance(); });
      tab.addEventListener('pointermove', function (e) { if (!tire) return; var d = lim((tire.x - e.clientX) / H, 0, asp); if (d > .012) tire.bouge = true; tire.v = d - (tire.d || 0); tire.d = d; tire.c = -b.ray + d * .62 + Math.min(d, .1) * .8; b.film(tire.c); tab.style.transform = 'translate3d(' + (-d * H).toFixed(0) + 'px,0,0)'; lance(); });
      var lache = function () { if (!tire) return; var q = tire; tire = null; if (!q.bouge) return; if (q.d > asp * .22 || q.v > .02) dechire(q.c, 420); else { b.film(-9); tab.style.transform = ''; } lance(); };
      tab.addEventListener('pointerup', lache); tab.addEventListener('pointercancel', lache);
      tab.addEventListener('click', function () { if (!arrache && fini) { dechire(-b.ray, 620); lance(); } });
    }
    b.film(-9); b.masque(accueil ? .055 : .04); b.image(0, true); lance();
    var part = function () { if (t0) return; t0 = now(); avant = 0; if (scrollY > innerHeight * .6) { t0 -= 20000; tm = 1; libre(); casque.classList.add('net'); return; } ouvre(); casque.classList.add('part'); lance(); };
    Promise.all($$('.scene img', casque).filter(function (i) { return !moto || !moto.contains(i); }).map(function (i) { return i.decode ? i.decode().catch(function () {}) : 0; })).then(part); setTimeout(part, 2500);
  })();

  /* ================= plaques de course : elles tombent, tapent, se balancent sur leur vis ================= */
  var plaques = $$('.plate').map(function (e) { return { e: e, hote: e.closest('.row,.ride') || e, etat: 0, y: 0, v: 0, a: 0, w: 0, n: 0 }; }), tourne = false, pt = 0;
  function peint(p) { p.e.style.transform = 'translate3d(0,' + p.y.toFixed(1) + 'px,0) rotate(' + p.a.toFixed(4) + 'rad)'; }
  function secoue(l) { l.forEach(function (p) { if (p.etat === 2) p.w += (p.w < 0 ? -1 : 1) * 3.4; }); balance(); }
  /* les plaques d'une même base tombent l'une après l'autre */
  function pluie(l, d) { l.forEach(function (p, i) { if (!p.prevu) { p.prevu = true; setTimeout(function () { tombe(p); }, (d || 0) + i * 150); } }); }
  function tombe(p) { if (p.etat) return; p.etat = 1; p.y = -Math.max(260, p.e.getBoundingClientRect().bottom + 30); p.v = 0; p.a = (Math.random() - .5) * .5; peint(p); p.hote.classList.add('tombe'); balance(); }
  function balance() { if (!tourne) { tourne = true; pt = 0; requestAnimationFrame(pend); } }
  function pend(n) {
    var dt = pt ? Math.min(.034, (n - pt) / 1000) : .016, vit = false; pt = n;
    plaques.forEach(function (p) {
      if (!p.etat) return; for (var i = 0; i < 2; i++) { var h = dt / 2;
        if (p.etat === 1) { p.v += 5600 * h; p.y += p.v * h; if (p.y >= 0) { p.y = 0; if (!p.n) { p.hote.classList.add('tape'); p.w += (Math.random() < .5 ? -1 : 1) * 5.2; } p.n++; p.v = p.v > 260 ? -p.v * .20 : 0; if (!p.v) p.etat = 2; } }
        p.w += (-62 * Math.sin(p.a) - 2.1 * p.w) * h; p.a += p.w * h; }
      if (p.etat === 1 || Math.abs(p.a) > .002 || Math.abs(p.w) > .02) { vit = true; peint(p); } else { p.a = p.w = 0; peint(p); }
    });
    if (vit) requestAnimationFrame(pend); else tourne = false;
  }
  plaques.forEach(function (p) {
    p.hote.addEventListener('pointerenter', function (e) { if (p.etat === 2) { p.w += lim((e.movementX || 6) * .35, -4, 4) || 3; balance(); } });
    p.hote.addEventListener('pointerdown', function () { if (p.etat === 2) { p.w += 4.5; balance(); } });
  });
  var sy = scrollY; addEventListener('scroll', function () { var d = scrollY - sy; sy = scrollY; if (Math.abs(d) < 6) return; plaques.forEach(function (p, i) { if (p.etat === 2 && Math.abs(p.w) < 1.6) p.w += lim(d * .006, -.5, .5) * (i % 2 ? 1 : -1); }); balance(); }, { passive: true });

  /* ================= la trace de pneu : elle descend, se sépare, chaque branche prend sa base ================= */
  function charge(s, f) { var i = new Image(); i.onload = function () { f(i); }; i.src = s; return i; }
  var ici = $('script[src*="moto.js"]').src.replace(/assets\/moto\.js.*$/, 'img/fx/'), hasard = function (n) { var x = Math.sin(n * 127.1) * 43758.5; return x - Math.floor(x); };
  /* une bande de crampons le long d'un chemin échantillonné tous les « rang » pixels */
  function Bande(ctx, im, larg, tache) {
    var rang = larg * 84 / 256;
    return { rang: rang, chemin: function (f, n) { var o = [], p = f(0), d = 0; o.push([p[0], p[1], 0]); for (var i = 1; i <= n; i++) { var q = f(i / n), l = Math.hypot(q[0] - p[0], q[1] - p[1]); d += l; if (d >= rang) { d -= rang; o.push([q[0], q[1], Math.atan2(q[1] - p[1], q[0] - p[0]) - Math.PI / 2]); } p = q; } if (o.length > 1) o[0][2] = o[1][2]; return o; },
      tampon: function (P, i, gr) { var p = P[i]; if (!p) return; var k = (i + gr * 3) % 8, s = 1; ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(p[2]); ctx.drawImage(im, 0, Math.max(0, k * 84 - 5), 256, 94, -larg / 2, -rang * .56, larg, rang * 1.12); ctx.restore();
        if (tache && hasard(i + gr * 50) > .5) for (var j = 0; j < 3; j++) { var c = (hasard(i * 7 + gr + j) > .5 ? 1 : -1) * larg * (.52 + Math.pow(hasard(i * 11 + j * 5), 2) * .5); s = larg * (.012 + hasard(i * 3 + j) * hasard(i * 5 + j * 3) * .05); ctx.fillStyle = tache; ctx.beginPath(); ctx.ellipse(p[0] + Math.cos(p[2]) * c, p[1] + Math.sin(p[2]) * c + rang * (hasard(i + j * 9) - .5), s * 1.25, s, p[2] + hasard(j + i) * 3, 0, 6.3); ctx.fill(); } } };
  }
  var bez = function (P) { return function (t) { var n = P.length - 1, k = Math.min(n - 1, t * n | 0), u = t * n - k, a = P[Math.max(0, k - 1)], b = P[k], c = P[k + 1], d = P[Math.min(n, k + 2)], f = function (i) { return .5 * (2 * b[i] + (c[i] - a[i]) * u + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * u * u + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * u * u * u); }; return [f(0), f(1)]; }; };
  var suivis = [], prevu = false; function defile() { prevu = false; suivis.forEach(function (f) { f(); }); } function demande() { if (!prevu) { prevu = true; requestAnimationFrame(defile); } }
  addEventListener('scroll', demande, { passive: true });

  var route = $('.route');
  if (route) (function () {
    var piste = $('.piste', route), etage = $('.etage', route), bases = $('.bases', route), toile = $('.trace', route), tete = $('.tete', route), B = $$('.base', route), P = plaques.filter(function (p) { return route.contains(p.e); }), tr;
    var x = toile.getContext('2d'), bande, V, fait, colle, tel, W, H, off, cam = 0, but = 0, roule = false;
    function pose() {
      W = R.clientWidth; H = innerHeight; tel = W < 861; route.classList.add('colle'); bases.style.transform = ''; colle = tete.offsetHeight + Math.max.apply(0, B.map(function (b) { return b.scrollHeight; })) + (tel ? 66 : 12) <= H && H > 540; route.classList.toggle('colle', colle);
      toile.style.display = colle ? '' : 'none'; if (!colle) return;
      off = 0; var tw = tel ? W * 2 : W, th = H + off, d = Math.min(tel ? 1.5 : 1.25, devicePixelRatio || 1); toile.style.width = tw + 'px'; toile.style.height = th + 'px'; toile.style.top = -off - bases.offsetTop + 'px'; toile.width = tw * d; toile.height = th * d; x.setTransform(d, 0, 0, d, 0, 0);
      bande = Bande(x, tr, tel ? 60 : 86, '#6b4529'); var ph = $('.ph', B[0]), pt = 0, e = ph; while (e && e !== etage) { pt += e.offsetTop; e = e.offsetParent; } var hy = off + pt, hh = ph.offsetHeight, N = 1400;
      if (tel) { var xt = W * .915, f = hy + hh * .30; V = [bande.chemin(bez([[W * .80, -20], [W * .90, hy * .45], [xt, hy * .85], [xt, f]]), N), bande.chemin(bez([[xt, f], [xt - W * .05, f + hh * .32], [W * .66, f + hh * .50], [W * .34, f + hh * .46], [-40, f + hh * .53]]), N), bande.chemin(bez([[xt, f], [xt + W * .05, f + hh * .32], [W * 1.24, f + hh * .50], [W * 1.62, f + hh * .45], [W * 2 + 40, f + hh * .52]]), N)]; }
      else { var c = W / 2, g = hy + hh * .30, r = hh * .56; V = [bande.chemin(bez([[c - 40, -30], [c + 14, hy * .35], [c - 12, hy * .75], [c, g]]), N), bande.chemin(bez([[c, g], [c - r * .30, g + r * .72], [c - r * 1.15, g + r], [c * .55, g + r * .90], [c * .24, g + r * 1.04], [-60, g + r * .92]]), N), bande.chemin(bez([[c, g], [c + r * .30, g + r * .72], [c + r * 1.15, g + r], [c * 1.45, g + r * .90], [c * 1.76, g + r * 1.04], [W + 60, g + r * .92]]), N)]; }
      fait = [0, 0, 0]; suit();
    }
    function trace(k, n) { n = Math.min(n | 0, V[k].length); if (n < fait[k]) return n; for (var i = fait[k]; i < n; i++) bande.tampon(V[k], i, k); fait[k] = n; }
    function regarde() { cam += (but - cam) * .16; if (Math.abs(but - cam) < .001) { cam = but; roule = false; } bases.style.transform = 'translate3d(' + (-cam * W).toFixed(1) + 'px,0,0)'; if (roule) requestAnimationFrame(regarde); }
    function suit() {
      if (!colle || !V) return; var r = piste.getBoundingClientRect(); if (r.top > H + off || r.bottom < 0) return;
      var p = lin(0, r.height - H, -r.top), haut = etage.getBoundingClientRect().top - off, d = H * (tel ? .60 : .52) - haut, n0 = Math.max(0, d / bande.rang), t0 = Math.min(n0, V[0].length), av = Math.max(0, n0 - V[0].length), L = tel ? [av + lin(0, .30, p) * V[1].length, lin(.44, .82, p) * V[2].length] : [av * .5 + lin(0, .72, p) * V[1].length, av * .5 + lin(.03, .80, p) * V[2].length];
      var N = [t0, Math.min(L[0], V[1].length), Math.min(L[1], V[2].length)];
      if (N.some(function (n, k) { return (n | 0) < fait[k] - 2; })) { x.clearRect(0, 0, toile.width, toile.height); fait = [0, 0, 0]; }
      N.forEach(function (n, k) { trace(k, n); });
      /* les prix tombent dès qu'on voit leur place ; la trace qui passe les secoue */
      var vu = -etage.getBoundingClientRect().top / H + (r.top > 0 ? 0 : p); if (vu > -.55) { pluie(P.slice(0, 2)); if (!tel) pluie(P.slice(2), 300); } if (tel && p > .50) pluie(P.slice(2));
      (tel ? [.22, .70] : [.38, .44]).forEach(function (s, k) { if (p >= s && !P[k * 2].secoue) { P[k * 2].secoue = true; if (P[k * 2].etat === 2) secoue(P.slice(k * 2, k * 2 + 2)); } });
      if (tel) { but = pas(.44, .62, p); if (!roule && Math.abs(but - cam) > .001) { roule = true; requestAnimationFrame(regarde); } }
    }
    function pret() { pose(); if (!colle) sol(); suivis.push(suit); addEventListener('resize', function () { if (R.clientWidth !== W || Math.abs(innerHeight - H) > 140) pose(); }); }
    function sol() { P.forEach(function (p) { new IntersectionObserver(function (l, o) { if (l[0].isIntersecting) { tombe(p); o.disconnect(); } }, { rootMargin: '0px 0px -14% 0px' }).observe(p.hote); }); }
    tr = charge(ici + 'trace.webp', pret);
    /* lien direct vers les prix ou clavier : tout est posé */
    route.addEventListener('focusin', function (e) { var k = P.findIndex(function (p) { return p.hote === e.target; }); if (k >= 0) P.forEach(tombe); if (colle && tel) { var q = B[1].contains(e.target) ? .8 : .3, r = piste.getBoundingClientRect(); if (e.target.matches(':focus-visible')) scrollTo({ top: scrollY + r.top + q * (r.height - H), behavior: 'instant' }); } });
  })();
  $$('.ride .plate').forEach(function (e) { var p = plaques.find(function (q) { return q.e === e; }); new IntersectionObserver(function (l, o) { if (l[0].isIntersecting) { tombe(p); o.disconnect(); } }, { rootMargin: '0px 0px -10% 0px' }).observe(p.hote.querySelector('.ph')); });

  /* ================= « You come back with this face » : la boue, puis le coup de gant ================= */
  var V = $$('.visage');
  if (V.length) charge(ici + 'gant.webp', function (gant) {
    V.forEach(function (f, i) {
      var c = document.createElement('canvas'), x = c.getContext('2d'), w, h, br, n = 0, S = [], der; c.setAttribute('aria-hidden', 'true'); f.appendChild(c);
      charge(ici + f.dataset.boue + '.webp', function (g) {
        function frotte(px, py, a, k) { x.save(); x.globalCompositeOperation = 'destination-out'; x.translate(px, py); x.rotate(a); x.drawImage(gant, -br * k / 2, -br * k / 2, br * k, br * k); x.restore(); }
        function pose() {
          w = f.clientWidth; h = f.clientHeight; if (!w) return; var d = Math.min(1.25, devicePixelRatio || 1); c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); var s = Math.max(w / g.width, h / g.height) * 1.04, m = i % 2 ? -1 : 1; x.save(); x.translate(w / 2, h / 2); x.scale(m, 1); x.drawImage(g, -g.width * s / 2, -g.height * s / 2, g.width * s, g.height * s); x.restore();
          br = Math.min(w, h) * .56; S = []; var L = Math.max(3, Math.round(h / br * 2.1)), u, v, X0 = br * .30, X1 = w - br * .30, prec = null;
          for (v = 0; v < L; v++) for (u = 0; u <= 12; u++) { var e = v % 2 ? 1 - u / 12 : u / 12, q = [mix(X0, X1, e), br * .26 + (h - br * .52) * (v + u / 12) / L + Math.sin(e * 3.1) * br * -.12]; S.push([q[0], q[1], prec ? Math.atan2(q[1] - prec[1], q[0] - prec[0]) : 0]); prec = q; } var k = n; n = 0; avance(k);
        }
        function avance(k) { for (; n < k && n < S.length; n++) frotte(S[n][0], S[n][1], S[n][2], 1); }
        function suit() { var r = f.getBoundingClientRect(), H = innerHeight; if (r.bottom < 0 || r.top > H) return; var k = (H * .80 - r.top - Math.min(r.height, H) * .30) / (H * .42) - (+f.dataset.d || 0) * (innerWidth > 860 ? 1 : .55); avance(Math.round(lim(k, 0, 1) * S.length)); }
        pose(); suivis.push(suit); suit(); new ResizeObserver(function () { if (Math.abs(f.clientWidth - w) > 4) pose(); }).observe(f);
        f.addEventListener('pointermove', function (e) { var r = f.getBoundingClientRect(), p = [e.clientX - r.left, e.clientY - r.top]; if (der) { var l = Math.hypot(p[0] - der[0], p[1] - der[1]), a = Math.atan2(p[1] - der[1], p[0] - der[0]), m = Math.min(12, Math.ceil(l / (br * .12))); for (var j = 1; j <= m; j++) frotte(mix(der[0], p[0], j / m), mix(der[1], p[1], j / m), a, .62); } der = p; }, { passive: true });
        f.addEventListener('pointerleave', function () { der = null; });
      });
    });
  });

  /* ================= la fin : la moto du début rentre, sa trace signe la page ================= */
  var fin = $('.end');
  if (fin) charge(ici + 'trace.webp', function (tr) {
    var c = $('.signe', fin), x = c.getContext('2d'), pil = $('.pilote', fin), mots = $('.mots', fin), bd, C, n = 0, W, h;
    function pose() {
      W = fin.clientWidth; h = fin.clientHeight; var d = Math.min(1.5, devicePixelRatio || 1), tel = W < 861, k = .42, L = pil.offsetLeft, T = pil.offsetTop, w = pil.offsetWidth, g = pil.offsetHeight, rx = L + w * .88, ry = T + g * .735, fx = L + w * .27, fy = T + g * .975;
      c.width = W * d; c.height = h * d; x.setTransform(d, 0, 0, d * k, 0, 0); bd = Bande(x, tr, tel ? 76 : 128, null);
      var P = tel ? [[W + 70, ry + g * .20], [W * .90, ry + g * .17], [rx + w * .16, ry - g * .02], [rx, ry], [fx, fy]] : [[W + 90, h - 92], [W * .84, h - 50], [W * .62, h - 74], [rx + w * .34, ry - 4], [rx, ry], [fx, fy]];
      C = bd.chemin(bez(P.map(function (p) { return [p[0], p[1] / k]; })), 1500); n = 0; suit();
    }
    function suit() {
      var r = fin.getBoundingClientRect(), H = innerHeight; if (r.top > H || r.bottom < 0) return; var q = lin(H * .98, Math.max(H - r.height, H * .30), r.top), e = 1 - Math.pow(1 - q, 2.2);
      pil.style.transform = 'translate3d(' + ((1 - e) * (W - pil.offsetLeft + 30)).toFixed(1) + 'px,0,0) rotate(' + (Math.sin(e * 3.1416) * -3.2).toFixed(2) + 'deg)';
      /* ordinateur : les mots se posent derrière la moto, une fois qu'elle est passée */
      if (W > 860) { var v = lin(.86, .96, e); mots.style.opacity = v.toFixed(3); mots.style.transform = 'translate3d(' + ((1 - v) * 40).toFixed(1) + 'px,0,0)'; } else mots.style.opacity = mots.style.transform = '';
      var m = Math.round(e * C.length); if (m < n - 1) { x.clearRect(0, 0, W, h / .42); n = 0; } for (; n < m; n++) bd.tampon(C, n, 0);
    }
    pose(); suivis.push(suit); addEventListener('resize', function () { if (fin.clientWidth !== W) pose(); });
  });

  /* ================= la voix de Vlad, mot à mot ; arrivées ================= */
  var cit = $('.say blockquote');
  if (cit) { cit.innerHTML = cit.textContent.split(' ').map(function (m) { return '<span>' + m + '</span>'; }).join(' '); var mots = $$('span', cit); suivis.push(function () { var r = cit.getBoundingClientRect(), H = innerHeight; if (r.top > H || r.bottom < 0) return; var k = lin(H * .88, H * .42 - r.height * .35, r.top) * (mots.length + 6); mots.forEach(function (m, i) { m.style.opacity = (.32 + .68 * lin(0, 6, k - i)).toFixed(2); }); }); }
  var arr = new IntersectionObserver(function (l) { l.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('la'); arr.unobserve(e.target); } }); }, { rootMargin: '0px 0px -7% 0px' });
  $$('main .sec h2,.tete p,.marks a,.gear .list,.facts dt,.facts dd,.duo img,.see li,.see img,.know .t p,.trio img,.ride h3,.ride .m,.ride .dots li').forEach(function (e) {
    if (e.getBoundingClientRect().top < innerHeight) return; var f = [].indexOf.call(e.parentElement.children, e); if (/^(LI|DT|DD|A)$/.test(e.tagName) || e.parentElement.matches('.duo')) e.style.setProperty('--d', Math.min(f, 6) * .06 + 's'); e.classList.add('av'); arr.observe(e);
  });
  addEventListener('resize', demande); defile();
})();
