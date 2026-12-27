// All drawing. World units: the screen is 400 wide.
const Art = (() => {
  const TAU = Math.PI * 2, W = 400;
  let S = 2;                                          // sprite resolution
  const cache = new Map();
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * S); c.height = Math.ceil(h * S); const g = c.getContext('2d'); g.scale(S, S); return [c, g]; };
  const rnd = s => { let a = s * 9301 + 49297; return () => (a = (a * 16807 + 11) % 2147483647, (a % 100000) / 100000); };
  const el = (c, x, y, a, b = a, r = 0) => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, TAU); };
  const line = (c, col, w, ...p) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));
  const mix = (a, b, t) => { a = hex(a); b = hex(b); return `rgb(${a.map((v, i) => lerp(v, b[i], t) | 0)})`; };
  const INK = '#38241c';

  function checks(c, col) {                           // keffiyeh weave
    const t = document.createElement('canvas'); t.width = t.height = 12; const g = t.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, 12, 12); g.fillStyle = col; g.fillRect(0, 0, 6, 5); g.fillRect(6, 6, 6, 5); g.fillRect(5, 4, 2, 3);
    const p = c.createPattern(t, 'repeat'); if (p.setTransform) p.setTransform(new DOMMatrix().scale(.42)); return p;
  }
  let red, blk, gold;

  // ---------- sheep ----------
  const COATS = [['#fff8ea', '#dccbae', '#3a2a26'], ['#fff8ea', '#dccbae', '#e9c4a4'], ['#c99a6b', '#9a6c43', '#4a3022'], ['#5a4a4a', '#3d3032', '#231a1b'], ['#ffd9e2', '#e5a6b8', '#5b3540']];
  function wool(w, coat) {
    const key = 'w' + w + coat; if (cache.has(key)) return cache.get(key);
    const H = 46, [c, g] = cv(w + 24, H + 10), r = rnd(w + coat * 7), [a, b] = COATS[coat];
    g.translate(12, 7);
    const n = Math.max(5, Math.round(w / 13)), pts = [];
    for (let i = 0; i <= n; i++) { const x = 6 + (w - 12) * i / n; pts.push([x, 7 + r() * 1.5, 8.5 + r() * 1.5]); pts.push([x, 30 + r() * 2, 8 + r() * 2]); }
    pts.push([4, 18, 9], [w - 4, 18, 9]);
    g.fillStyle = INK; for (const p of pts) { el(g, p[0], p[1], p[2] + 2.2); g.fill(); } g.fillRect(2, 6, w - 4, 26);
    g.fillStyle = b; for (const p of pts) { el(g, ...p); g.fill(); } g.fillRect(4, 6, w - 8, 26);
    g.fillStyle = a; for (const p of pts) { el(g, p[0], p[1] - (p[1] > 20 ? 7 : 0), p[2] - .5); g.fill(); } g.fillRect(4, 5, w - 8, 19);
    g.strokeStyle = b; g.lineWidth = 1.8; g.lineCap = 'round';
    for (let i = 0; i < w / 11; i++) { const x = 10 + r() * (w - 20), y = 8 + r() * 15; g.beginPath(); g.arc(x, y, 3.4, .2, 2.7); g.stroke(); }
    cache.set(key, c); return c;
  }
  function rug(w) {
    const key = 'r' + w; if (cache.has(key)) return cache.get(key);
    const [c, g] = cv(w, 34);
    g.fillStyle = '#e9bd4f'; g.fillRect(0, 0, w, 27); g.fillStyle = '#0b56b8'; g.fillRect(3, 0, w - 6, 24);
    g.strokeStyle = '#e9bd4f'; g.lineWidth = 1.6;
    for (let x = 14; x < w - 6; x += 22) { el(g, x, 11, 5, 8); g.stroke(); el(g, x + 11, 11, 3.5, 3.5); g.stroke(); g.beginPath(); g.moveTo(x - 7, 11); g.lineTo(x + 7, 11); g.stroke(); }
    for (let x = 1; x < w; x += 5) line(g, '#e9bd4f', 2, x, 27, x, 33);
    cache.set(key, c); return c;
  }
  // p: {w,type,dir,coat,hat,sq,baa,soot,walk}; origin = middle of the back (standing surface)
  function sheep(c, p, t) {
    const w = Math.round(p.w / 6) * 6, sq = p.sq || 0, coat = COATS[p.coat];
    c.save(); c.translate(0, sq * 9); c.scale(p.dir * (1 + sq * .06), 1 - sq * .22);
    c.lineCap = 'round'; c.lineJoin = 'round';
    if (p.type === 'o') for (const [i, col] of [[-1, '#ff5a6e'], [0, '#ffd257'], [1, '#5fb8ff']]) {   // held up by balloons: good for one visit
      const bx = -w / 2 + 14 + i * 15, by = -38 - (i ? 0 : 12) + Math.sin(t * 2 + i) * 3; if (p.air) continue;
      line(c, INK, 1.4, -w / 2 + 14, 8, bx, by + 12); c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 1.8; el(c, bx, by, 9.5, 12); c.fill(); c.stroke(); line(c, '#fffb', 2.4, bx - 4, by - 5, bx - 2, by - 7);
    }
    const legs = w > 170 ? 4 : 2;
    for (let i = 0; i < legs; i++) for (const o of [-6, 6]) {
      const x = lerp(-w / 2 + 16, w / 2 - 18, legs > 1 ? i / (legs - 1) : 0) + o, s = p.walk ? Math.sin(t * 13 + i * 2 + o) * 5 : p.air ? Math.sin(t * 30 + o) * 7 : 0;
      line(c, INK, 7.5, x, 32, x + s, 47); line(c, coat[2], 4.2, x, 32, x + s, 45);
    }
    c.fillStyle = INK; el(c, -w / 2 - 3, 13, 7, 6); c.fill(); c.fillStyle = coat[0]; el(c, -w / 2 - 3, 13, 5, 4); c.fill();
    const im = wool(w, p.coat); c.drawImage(im, -w / 2 - 12, -5.5, w + 24, 56);
    if (p.type === 'l') {                             // dipped in olive oil
      c.fillStyle = '#b9c833aa'; c.beginPath(); c.moveTo(-w / 2 + 2, 6); c.quadraticCurveTo(-w / 2 + 4, -4, -w / 2 + 14, -4); c.lineTo(w / 2 - 14, -4); c.quadraticCurveTo(w / 2 - 4, -4, w / 2 - 4, 8);
      for (let x = w / 2 - 4, i = 0; x > -w / 2 + 6; x -= 13, i++) c.quadraticCurveTo(x - 6, 12 + (i * 7 % 11) + Math.sin(t * 2 + i) * 2, x - 13 < -w / 2 + 2 ? -w / 2 + 2 : x - 13, 8); c.closePath(); c.fill(); line(c, '#fffd', 3, -w / 2 + 18, 1, -w / 2 + 40, 1); line(c, '#fffd', 3, w / 2 - 34, 1, w / 2 - 27, 1);
    }
    if (p.type === 't') { c.fillStyle = '#f3b7a6'; c.strokeStyle = INK; c.lineWidth = 1.5; c.beginPath(); c.roundRect(-w * .2, -2, w * .4, 22, 9); c.fill(); c.stroke(); c.fillStyle = '#c8202f'; c.beginPath(); c.roundRect(-w * .2 - 9 + (Math.sin(t * 5) + 1) * w * .2, -9, 17, 9, 3); c.fill(); c.stroke(); }
    if (p.type === 'c') { const r = rug(w - 36); c.drawImage(r, -w / 2 + 18, -1, w - 36, 34); }
    // head
    const op = p.baa > 0 ? Math.min(1, p.baa * 4) * (.75 + .25 * Math.sin(t * 38)) : 0, shock = p.soot > 0;
    c.translate(w / 2 + 3, 9 - op * 3); c.rotate(-op * .28 + Math.sin(t * 2 + p.w) * .04);
    const f = shock ? '#1d1614' : coat[2];
    if (p.type === 'r') { c.lineWidth = 1; for (const s of [-1, 1]) { c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.arc(s * 9 - 1, -4, 7.5, Math.PI * (s > 0 ? 1.1 : 1.9), Math.PI * (s > 0 ? 2.75 : .25), s < 0); c.stroke(); c.strokeStyle = '#e3b765'; c.lineWidth = 5.5; c.stroke(); } }
    for (const s of [-1, 1]) { c.fillStyle = INK; el(c, s * 12, 0, 8, 4.6, s * .45); c.fill(); c.fillStyle = f; el(c, s * 12, 0, 6, 2.8, s * .45); c.fill(); }
    c.fillStyle = INK; el(c, 1, 4, 11.5, 14.5); c.fill(); c.fillStyle = f; el(c, 1, 4, 9.6, 12.6); c.fill();
    if (op > 0) { c.fillStyle = '#7b1423'; el(c, 2, 12, 5.5, 2 + op * 5.5); c.fill(); c.fillStyle = '#ff8794'; el(c, 2, 13 + op * 3, 3.4, 1 + op * 2); c.fill(); c.fillStyle = '#fff'; c.fillRect(-1, 10 - op * 3, 6, 2.2); }
    else { c.strokeStyle = p.coat === 1 && !shock ? INK : '#fff9'; c.lineWidth = 1.4; c.beginPath(); c.arc(2, 10, 4, .3, 2.6); c.stroke(); }
    const sleepy = p.type === 's' && !(p.baa > 0) && !p.air, big = shock || p.air ? 1.35 : 1;
    if (p.hat === 1) { c.fillStyle = '#111'; c.beginPath(); c.roundRect(-9, -4, 9, 7, 3); c.roundRect(3, -4, 9, 7, 3); c.fill(); line(c, '#111', 2, -9, -2, 12, -2); line(c, '#fff8', 1.4, -7, -1, -5, 1.5); }
    else for (const s of [-1, 1]) { c.fillStyle = '#fff'; el(c, 1.5 + s * 4.8, -.5, 4.4 * big); c.fill(); c.fillStyle = '#000'; el(c, 2.4 + s * 4.6 + Math.sin(t + p.w) * .8, -.2, shock ? 1.2 : 2); c.fill(); if (sleepy) { c.fillStyle = f; c.fillRect(1.5 + s * 4.8 - 5, -6, 10, 5.6); line(c, '#fff8', 1, 1.5 + s * 4.8 - 4, -.5, 1.5 + s * 4.8 + 4, -.5); } }
    if (p.hat === 2) { c.fillStyle = red; c.strokeStyle = INK; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-13, 3); c.quadraticCurveTo(-12, -14, 1, -14); c.quadraticCurveTo(14, -14, 15, 3); c.quadraticCurveTo(10, -6, 1, -6); c.quadraticCurveTo(-8, -6, -13, 3); c.fill(); c.stroke(); line(c, '#111', 2.6, -9.5, -8, 11.5, -8); }
    else if (p.type !== 'r') { c.fillStyle = INK; for (const o of [-5, 1, 7]) { el(c, o, -9, 6); c.fill(); } c.fillStyle = shock ? '#8b8078' : coat[0]; for (const o of [-5, 1, 7]) { el(c, o, -9 - (shock ? Math.random() * 2 : 0), 4.4); c.fill(); } }
    if (p.hat === 3) { c.fillStyle = '#e9bd4f'; c.strokeStyle = INK; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-3, 24); c.quadraticCurveTo(-3, 17, 1, 17); c.quadraticCurveTo(5, 17, 5, 24); c.closePath(); c.fill(); c.stroke(); }
    c.restore();
    if (sleepy) { c.fillStyle = '#fff'; c.font = '15px "Secular One"'; for (let k = 0; k < 2; k++) { const q = (t * .5 + k * .5) % 1; c.globalAlpha = 1 - q; c.fillText('z', p.dir * (w / 2 + 8 + q * 8), -8 - q * 18); } c.globalAlpha = 1; }
  }

  // ---------- the dancer ----------
  function musket(c, x, y, a, s = 1) {                // origin: grip; barrel points along +x
    c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.lineCap = 'round';
    line(c, INK, 6, -14, 0, 36, 0); line(c, '#a7adb3', 3, 8, -1, 36, -1); line(c, '#8a4d22', 4.4, -10, .6, 24, .6);
    c.fillStyle = '#8a4d22'; c.strokeStyle = INK; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-9, -2); c.lineTo(-24, 1); c.lineTo(-25, 9); c.lineTo(-20, 9); c.lineTo(-8, 3.5); c.closePath(); c.fill(); c.stroke();
    for (const k of [6, 15, 24]) line(c, '#ffd257', 2.2, k, -2, k, 2.4);
    c.restore();
  }
  const redK = () => red;
  // skins: 0 red keffiyeh, 1 black, 2 groom in a gold cloak, 3 astronaut
  // o: {t,dir,air,vy,run,shot,spin,talk,dead}; origin = feet
  function guy(c, o) {
    const t = o.t, sk = o.skin | 0, red = [redK(), blk, gold, '#dfe8f3'][sk]; c.save(); c.scale(o.dir, 1); c.lineCap = 'round'; c.lineJoin = 'round';
    if (o.spin) { c.translate(0, -30); c.rotate(o.spin); c.translate(0, 30); }
    const launch = o.shot < .17, SK = '#c88a5a', air = o.air, bob = air ? 0 : Math.abs(Math.sin(t * (o.run ? 11 : 6))) * (o.run ? 3 : 2);
    const fall = Math.max(-1, Math.min(1, o.vy / 500)), tuck = air && !launch ? 1 : 0;
    c.translate(0, -bob);
    if (!air) c.rotate(o.run * .1);
    // legs
    for (const s of [-1, 1]) {
      let fx = s * 5, fy = bob, kx = s * 6, ky = -8;
      if (tuck) { fx = s * 7 - 6; fy = -5 + s * 2; kx = s * 7 + 5; ky = -13; }
      else if (launch) { fx = s * 9; fy = 2; }
      else if (o.run) { fx = Math.sin(t * 15 + s * 1.57) * 11; fy = bob - Math.max(0, Math.cos(t * 15 + s * 1.57)) * 7; }
      line(c, INK, 7, s * 4, -16, kx, ky, fx, fy - 3); line(c, SK, 4.2, s * 4, -16, kx, ky, fx, fy - 3);
      c.fillStyle = '#6d3a1a'; el(c, fx + 3, fy - 1.6, 6, 2.6); c.fill();
    }
    // keffiyeh tail behind
    const fl = air ? -fall * 12 : Math.sin(t * 7) * 2 - o.run * 4;
    c.fillStyle = red; c.strokeStyle = INK; c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(-7, -60); c.quadraticCurveTo(-18, -52, -19 - o.run * 6, -36 - (air ? fall * 22 : 0)); c.lineTo(-8 - o.run * 4, -33 + fl * .5); c.lineTo(2, -46); c.closePath(); c.fill(); c.stroke();
    // thobe
    const hem = tuck ? -10 : -7, sw = air ? fall * 4 : Math.sin(t * 8) * 1.5;
    c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-8, -43); c.quadraticCurveTo(-11, -28, -13 - sw - o.run * 3, hem - (air ? fall * 5 : 0)); c.quadraticCurveTo(0, hem + 5, 13 + sw, hem); c.quadraticCurveTo(12, -30, 8, -43); c.closePath(); c.fill(); c.stroke();
    c.save(); c.clip(); c.fillStyle = '#cfd8ea'; c.fillRect(-20, -44, 10.5, 50); line(c, '#cfd8ea', 1.6, 4, -26, 6, -8); c.restore();
    line(c, '#b9c3d8', 1.3, 3, -42, 3, -30);
    if (sk === 2) { c.fillStyle = '#22242c'; c.strokeStyle = '#e9bd4f'; c.lineWidth = 2; c.beginPath(); c.moveTo(-8, -43); c.quadraticCurveTo(-14, -26, -14 - sw, hem - 1); c.lineTo(-3 - sw * .5, hem + 1); c.lineTo(0, -43); c.closePath(); c.fill(); c.stroke(); }
    if (sk === 3) { c.fillStyle = '#c8202f'; c.fillRect(-2, -32, 9, 6); c.fillStyle = '#3f8cff'; c.fillRect(-2, -24, 4, 4); }
    // arms and musket
    let gx, gy, ga, h1, h2;
    if (launch) { gx = 13; gy = -28; ga = Math.PI / 2; h1 = [13, -34]; h2 = [13, -20]; }
    else if (air) { gx = 0; gy = -76; ga = -.12 + fall * .25 + (o.shot < .62 ? (o.shot - .17) / .45 * TAU : 0); h1 = [-8, -75]; h2 = [11, -76]; }
    else { const d = Math.sin(t * 6) * .12; gx = 8; gy = -30 + (o.run ? 0 : Math.sin(t * 6) * 3); ga = -1.05 + d; h1 = [6, -27 + (o.run ? 0 : Math.sin(t * 6) * 3)]; h2 = [15, -42 + (o.run ? 0 : Math.sin(t * 6) * 3)]; }
    const arm = (sx, h) => { line(c, INK, 8.4, sx, -40, h[0], h[1]); line(c, '#fff', 5.2, sx, -40, h[0], h[1]); c.fillStyle = SK; c.strokeStyle = INK; c.lineWidth = 1.3; el(c, h[0], h[1], 3.4); c.fill(); c.stroke(); };
    arm(-6, h1); musket(c, gx, gy, ga); arm(6, h2);
    // head
    c.translate(1, -54); c.rotate(air ? -fall * .12 : Math.sin(t * 6) * .06);
    c.fillStyle = SK; c.strokeStyle = INK; c.lineWidth = 2; el(c, 1, 0, 11.5, 12); c.fill(); c.stroke();
    c.fillStyle = '#b87547'; el(c, 10.5, 1, 4.6, 3.6); c.fill(); c.stroke();
    const wide = launch || o.vy > 420 || o.dead;
    c.fillStyle = '#fff'; el(c, 5.4, -3.4, wide ? 4 : 3); c.fill(); c.fillStyle = '#000'; el(c, 6.4, -3.2, wide ? 1.4 : 1.8); c.fill();
    line(c, '#1b1210', 2.6, 1.5, -8 - (wide ? 2 : 0), 9, -7.4 - (wide ? 2.4 : 0));
    if (o.talk || wide) { c.fillStyle = '#6d1420'; el(c, 6, 8.4, 3.6, o.talk ? 1.6 + Math.abs(Math.sin(t * 19)) * 3 : 2.6); c.fill(); }
    c.strokeStyle = '#1b1210'; c.lineWidth = 3.6; c.beginPath(); c.moveTo(0, 6.4); c.quadraticCurveTo(4, 2.6, 7.6, 4.6); c.quadraticCurveTo(12, 3, 15, 6.6); c.stroke();
    c.fillStyle = red; c.strokeStyle = INK; c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(11, -7); c.quadraticCurveTo(8, -17, -2, -16.5); c.quadraticCurveTo(-15, -14, -14, 4); c.quadraticCurveTo(-13, 12, -8, 14); c.quadraticCurveTo(-5, 2, 0, -5); c.quadraticCurveTo(5, -9, 11, -7); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = '#111'; c.lineWidth = 3.2; c.beginPath(); c.moveTo(10, -10.5); c.quadraticCurveTo(-2, -14, -13, -5); c.stroke();
    if (o.soot) { c.fillStyle = '#1d1614bb'; el(c, 1, 0, 11, 11.5); c.fill(); }
    if (sk === 3) { c.fillStyle = '#bfe6ff44'; el(c, 0, -2, 20); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2.2; c.stroke(); line(c, '#fff', 2.5, -12, -13, -8, -16); }
    c.restore();
  }

  // ---------- people, props ----------
  function person(c, x, y, s, k, t) {                 // guest, clapping
    c.save(); c.translate(x, y - Math.abs(Math.sin(t * 5.8 + k)) * 3); c.scale(s, s); c.lineCap = 'round'; c.lineWidth = 1.6; c.strokeStyle = INK;
    const robe = ['#fff', '#fff', '#22252f', '#fff', '#7e8797', '#efe3cf'][k % 6], sk = ['#c88a5a', '#a86e43', '#d9a071'][k % 3], cl = Math.abs(Math.sin(t * 5.8 + k)) * 5;
    c.fillStyle = robe; c.beginPath(); c.moveTo(-6, -36); c.quadraticCurveTo(-10, -14, -11, 0); c.lineTo(11, 0); c.quadraticCurveTo(10, -14, 6, -36); c.closePath(); c.fill(); c.stroke();
    for (const d of [-1, 1]) { line(c, INK, 6.4, d * 6, -32, d * 9, -24, d * (1 + cl), -28); line(c, robe, 4, d * 6, -32, d * 9, -24, d * (1 + cl), -28); c.fillStyle = sk; el(c, d * (1 + cl), -28.5, 2.4); c.fill(); }
    c.strokeStyle = INK; c.lineWidth = 1.6; c.fillStyle = sk; el(c, 0, -43, 7, 7.5); c.fill(); c.stroke();
    c.fillStyle = '#000'; el(c, -2.6, -43.5, 1); c.fill(); el(c, 2.6, -43.5, 1); c.fill(); if (k % 4 !== 1) line(c, '#1b1210', 2.4, -3.4, -39.6, 3.4, -39.6); else { c.fillStyle = '#e8e4dc'; el(c, 0, -37.5, 4, 4.5); c.fill(); }
    c.fillStyle = k % 3 === 0 ? '#fff' : k % 3 === 1 ? red : blk; c.beginPath(); c.moveTo(-8, -31); c.quadraticCurveTo(-11, -52, 0, -52); c.quadraticCurveTo(11, -52, 8, -31); c.quadraticCurveTo(7, -46, 0, -46.5); c.quadraticCurveTo(-7, -46, -8, -31); c.fill(); c.stroke(); line(c, '#111', 2, -6.5, -48.4, 6.5, -48.4);
    c.restore();
  }
  function granny(c, x, y, side, k, t) {              // stone balcony with an auntie and laundry
    c.save(); c.translate(x, y); c.scale(side, 1);
    c.fillStyle = '#ffcf6b'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(12, 0); c.lineTo(12, -44); c.quadraticCurveTo(12, -62, 32, -66); c.quadraticCurveTo(52, -62, 52, -44); c.lineTo(52, 0); c.closePath(); c.fill(); c.stroke();
    const w = Math.sin(t * 7 + k) * .5; c.lineCap = 'round';
    line(c, INK, 8, 42, -24, 52 + w * 4, -42 + w * 5); line(c, '#6a2c70', 5, 42, -24, 52 + w * 4, -42 + w * 5); c.fillStyle = '#d9a071'; el(c, 52 + w * 5, -45 + w * 6, 3.5); c.fill();
    c.strokeStyle = INK; c.lineWidth = 1.8; c.fillStyle = '#6a2c70'; c.beginPath(); c.moveTo(18, 0); c.quadraticCurveTo(20, -30, 32, -30); c.quadraticCurveTo(45, -30, 47, 0); c.fill(); c.stroke();
    c.fillStyle = ['#e84a5f', '#2fa58f', '#f2a541'][k % 3]; el(c, 32, -36, 11, 12.5); c.fill(); c.stroke(); c.fillStyle = '#d9a071'; el(c, 33, -35, 7.4, 8.6); c.fill();
    c.fillStyle = '#000'; el(c, 31, -37, 1.1); c.fill(); el(c, 37, -37, 1.1); c.fill(); c.fillStyle = '#7b1423'; el(c, 34, -31, 2.6, 1.4 + Math.abs(Math.sin(t * 9 + k)) * 1.6); c.fill();
    c.fillStyle = '#d8b98c'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.roundRect(0, -14, 62, 18, 3); c.fill(); c.stroke();
    ['#fff', '#e84a5f', '#7ec8e3'].forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.roundRect(6 + i * 18, 2, 13, 15 + Math.sin(t * 2 + i) * 1.5, 2); c.fill(); c.lineWidth = 1.3; c.stroke(); });
    c.restore();
  }
  function flyer(c, x, y, k, t) {                     // tea on a flying carpet
    c.save(); c.translate(x, y + Math.sin(t * 1.6 + k) * 6); c.rotate(Math.sin(t * 1.3 + k) * .06);
    person(c, -4, 0, .85, k, t * .5); c.drawImage(rug(76), -38, -2, 76, 34 * .6);
    c.fillStyle = '#b5451b'; c.strokeStyle = INK; c.lineWidth = 1.3; c.beginPath(); c.moveTo(16, -14); c.lineTo(26, -14); c.lineTo(24, -2); c.lineTo(18, -2); c.closePath(); c.fill(); c.stroke();
    c.restore();
  }
  function camel(c, x, y, k, t) {                     // astronaut camel
    c.save(); c.translate(x, y); c.rotate(Math.sin(t * .6 + k) * .35); c.lineCap = 'round'; c.lineJoin = 'round';
    for (const l of [-15, -8, 9, 16]) { line(c, INK, 7, l, 8, l + Math.sin(t * 2 + l) * 4, 27); line(c, '#e8eef7', 4.4, l, 8, l + Math.sin(t * 2 + l) * 4, 26); }
    c.fillStyle = '#e8eef7'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(-22, 10); c.quadraticCurveTo(-26, -6, -10, -7); c.quadraticCurveTo(0, -30, 9, -7); c.quadraticCurveTo(24, -6, 21, 10); c.closePath(); c.fill(); c.stroke();
    line(c, INK, 10, 19, 0, 32, -18); line(c, '#e8eef7', 6.6, 19, 0, 32, -18);
    c.fillStyle = '#d29a5b'; el(c, 37, -23, 9, 6, .15); c.fill(); c.lineWidth = 1.5; c.stroke(); c.fillStyle = '#000'; el(c, 35, -25, 1.5); c.fill(); line(c, INK, 1.4, 39, -19, 45, -20);
    c.fillStyle = '#bfe6ff55'; el(c, 37, -23, 15); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#c8202f'; c.fillRect(-9, -3, 14, 7);
    c.restore();
  }
  function planet(c, x, y, k) {                       // falafel with a pita ring
    c.save(); c.translate(x, y); c.rotate(-.35); const r = 20 + k % 3 * 5, q = rnd(k + 3);
    c.strokeStyle = '#f0d9a6'; c.lineWidth = 8; c.beginPath(); c.ellipse(0, 0, r * 1.75, r * .45, 0, Math.PI, TAU); c.stroke();
    c.fillStyle = '#9a5a24'; c.strokeStyle = INK; c.lineWidth = 2; el(c, 0, 0, r); c.fill(); c.stroke();
    for (let i = 0; i < 16; i++) { const a = q() * TAU, d = q() * r * .82; c.fillStyle = ['#6f3c14', '#c98a45', '#6d8b3a'][i % 3]; el(c, Math.cos(a) * d, Math.sin(a) * d, 1.6 + q() * 2.4); c.fill(); }
    c.strokeStyle = '#f0d9a6'; c.lineWidth = 8; c.beginPath(); c.ellipse(0, 0, r * 1.75, r * .45, 0, 0, Math.PI); c.stroke(); c.restore();
  }
  function item(c, kind, t) {
    c.save(); c.translate(0, Math.sin(t * 4) * 3); c.strokeStyle = INK; c.lineWidth = 1.8; c.lineJoin = 'round'; c.lineCap = 'round';
    if (kind === 'coffee') {                          // dallah
      c.fillStyle = '#ffe08a55'; el(c, 0, 0, 21 + Math.sin(t * 6) * 2); c.fill();
      line(c, INK, 5, 7, -5, 15, 0, 8, 9); line(c, '#8a4d22', 2.4, 7, -5, 15, 0, 8, 9);
      c.fillStyle = '#f0b93a'; c.beginPath(); c.moveTo(-5, -8); c.quadraticCurveTo(-17, -11, -17, -3); c.quadraticCurveTo(-11, -5, -7, 2); c.quadraticCurveTo(-12, 12, -8, 13); c.lineTo(8, 13); c.quadraticCurveTo(12, 8, 5, -8); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-6, -8); c.lineTo(0, -18); c.lineTo(6, -8); c.closePath(); c.fill(); c.stroke();
    } else if (kind === 'knafeh') {
      c.fillStyle = '#fff6df'; c.beginPath(); c.roundRect(-13, 1, 26, 8, 2); c.fill(); c.stroke(); c.fillStyle = '#f0761f'; c.beginPath(); c.roundRect(-13, -6, 26, 8, 3); c.fill(); c.stroke();
      c.fillStyle = '#5b9e3b'; for (const [x, y] of [[-7, -5], [0, -3], [6, -5], [3, -6], [-3, -5]]) c.fillRect(x, y, 3, 2.4);
    } else {
      c.fillStyle = '#a3602a'; for (const [x, y] of [[-7, 4], [7, 4], [0, -6]]) { el(c, x, y, 7.5); c.fill(); c.stroke(); c.fillStyle = '#d59a55'; el(c, x - 2, y - 2, 1.7); c.fill(); el(c, x + 2, y + 1, 1.2); c.fill(); c.fillStyle = '#a3602a'; }
    }
    c.restore();
  }

  // ---------- scenery ----------
  const palm = (g, x, y, h) => { g.lineCap = 'round'; g.strokeStyle = '#3b2440'; g.lineWidth = 7; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 8, y - h / 2, x + 2, y - h); g.stroke(); g.fillStyle = '#2c5a45'; for (let a = 0; a < 8; a++) { const q = -Math.PI * (.02 + a / 7 * .96), ex = x + 2 + Math.cos(q) * 38, ey = y - h + Math.sin(q) * 20 + 14; g.beginPath(); g.moveTo(x + 2, y - h); g.quadraticCurveTo(x + 2 + Math.cos(q) * 24, y - h + Math.sin(q) * 34 - 5, ex, ey); g.quadraticCurveTo(x + 2 + Math.cos(q) * 20, y - h + Math.sin(q) * 20, x + 2, y - h); g.fill(); } };
  const arch = (g, x, y, w, h, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x - w / 2, y - h * .65); g.quadraticCurveTo(x - w / 2, y - h * .9, x, y - h); g.quadraticCurveTo(x + w / 2, y - h * .9, x + w / 2, y - h * .65); g.lineTo(x + w / 2, y); g.fill(); };
  let village, hall, column, puff, gloom;
  function village_() {
    const [c, g] = cv(W, 420), r = rnd(5);
    g.fillStyle = '#8a4468'; g.beginPath(); g.moveTo(0, 420); g.lineTo(0, 190); g.quadraticCurveTo(110, 90, 210, 165); g.quadraticCurveTo(310, 100, 400, 190); g.lineTo(400, 420); g.fill();
    const rows = [[205, '#a85a72', .8], [262, '#c77a72', 1], [328, '#e09a78', 1.25]];
    for (const [y, col, s] of rows) {
      let x = -20 - r() * 20;
      while (x < 410) {
        const w = (46 + r() * 34) * s, h = (44 + r() * 46) * s, dome = r() < .4;
        g.fillStyle = col; g.fillRect(x, y - h, w, h + 100); g.fillStyle = '#0002'; g.fillRect(x + w * .72, y - h, w * .28, h + 100); g.fillStyle = '#fff3'; g.fillRect(x, y - h, w, 3);
        if (dome) { g.fillStyle = ['#2f9a9a', '#e9bd4f', '#e7d5c0'][r() * 3 | 0]; g.beginPath(); g.arc(x + w / 2, y - h, w * .34, Math.PI, 0); g.fill(); line(g, '#e9bd4f', 2, x + w / 2, y - h - w * .34, x + w / 2, y - h - w * .34 - 8); }
        else if (r() < .6) { g.fillStyle = '#e8e2e6'; g.fillRect(x + w * .2, y - h - 13 * s, 15 * s, 11 * s); line(g, '#5b3550', 2, x + w * .7, y - h, x + w * .7, y - h - 9); g.fillStyle = '#d9d3e0'; el(g, x + w * .7 - 3, y - h - 12, 8 * s, 5 * s, -.7); g.fill(); }
        const n = w > 60 * s ? 2 : 1; for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) arch(g, x + w * (i + .6) / (n + .3), y - h + (28 + j * 34) * s, 13 * s, 20 * s, r() < .7 ? '#ffd777' : '#5b3550');
        x += w + 2 + r() * 10 * s;
      }
      palm(g, 20 + r() * 360, y + 20, 78 * s);
    }
    return c;
  }
  function hall_() {                                  // the white hall with lit arches
    const [c, g] = cv(W, 250);
    const q = g.createLinearGradient(0, 30, 0, 250); q.addColorStop(0, '#fff3dd'); q.addColorStop(1, '#c9a9a0'); g.fillStyle = q; g.fillRect(26, 34, 348, 216); g.fillStyle = '#fffaf0'; g.fillRect(18, 24, 364, 14); g.fillStyle = '#d8c0ae'; g.fillRect(18, 38, 364, 5);
    for (let i = 0; i < 5; i++) { const x = 60 + i * 70; if (i % 2) { g.fillStyle = '#fffaf0'; g.fillRect(x - 17, 72, 34, 140); g.fillStyle = '#4b3a55'; g.fillRect(x - 12, 78, 24, 130); } else { g.shadowColor = '#fff'; g.shadowBlur = 22; arch(g, x, 214, 42, 148, '#fff'); g.shadowBlur = 0; arch(g, x, 212, 32, 138, '#ffe9a8'); g.strokeStyle = '#d9a94e'; g.lineWidth = 1.2; g.save(); arch(g, x, 212, 32, 138, '#0000'); g.clip(); for (let y = 70; y < 215; y += 11) for (let k = -16; k < 20; k += 11) { el(g, x + k, y, 5.5); g.stroke(); } g.restore(); } }
    for (let i = 0; i < 6; i++) { const x = 40 + i * 64, l = g.createRadialGradient(x, 20, 0, x, 20, 24); l.addColorStop(0, '#fff'); l.addColorStop(.25, '#fff2c9cc'); l.addColorStop(1, '#fff2c900'); g.fillStyle = l; g.fillRect(x - 24, 0, 48, 46); }
    return c;
  }
  function column_() {
    const [c, g] = cv(16, 96), r = rnd(9); g.fillStyle = '#6b4038'; g.fillRect(0, 0, 16, 96);
    for (let y = 0, k = 0; y < 96; y += 16, k++) { g.fillStyle = mix('#d9a577', '#b87e5b', r()); if (k % 2) g.fillRect(1, y + 1, 14, 14); else { g.fillRect(1, y + 1, 6, 14); g.fillStyle = mix('#d9a577', '#b87e5b', r()); g.fillRect(8, y + 1, 7, 14); } }
    return c;
  }
  function init(scale) {
    S = Math.min(3, Math.max(1.5, scale)); cache.clear();
    const [, g] = cv(4, 4); red = checks(g, '#d3212f'); blk = checks(g, '#2b2b33'); gold = checks(g, '#d99a1c');
    village = village_(); hall = hall_(); column = column_();
    puff = document.createElement('canvas'); puff.width = puff.height = 64; const p = puff.getContext('2d'), q = p.createRadialGradient(32, 32, 2, 32, 32, 32);
    q.addColorStop(0, 'rgba(255,248,238,.95)'); q.addColorStop(.55, 'rgba(246,232,222,.6)'); q.addColorStop(1, 'rgba(240,220,214,0)'); p.fillStyle = q; p.fillRect(0, 0, 64, 64);
    gloom = document.createElement('canvas'); gloom.width = gloom.height = 64; const p2 = gloom.getContext('2d'); p2.drawImage(puff, 0, 0); p2.globalCompositeOperation = 'source-atop'; p2.fillStyle = '#232d3dee'; p2.fillRect(0, 0, 64, 64);
  }
  // one row per world: sky top, middle, bottom
  const SKY = [['#43215f', '#d4526c', '#ffb765'], ['#0f1b58', '#2c3a8f', '#9a4482'], ['#e2683a', '#f5ad62', '#ffe0a3'], ['#2f78d8', '#7fc4f2', '#fff1d4'], ['#161d2c', '#33445a', '#63778a'], ['#07041a', '#1d1048', '#44206e'], ['#f58a2e', '#ffc067', '#d3df8c'], ['#22063c', '#861a78', '#ff4f8b']];
  const LEN = 20, wrap = f => f < 160 ? Math.max(0, f) : 20 + (f - 20) % 140;
  const worldAt = i => { const s = Math.floor(i / LEN); return s < 8 ? s : 1 + (s - 1) % 7; };
  const STARS = Array.from({ length: 70 }, (_, i) => { const r = rnd(i + 40); return [r() * W, r() * 900, .6 + r() * 1.4, r() * 6]; });
  const dune = (c, H, y, col, a, b) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, H); c.lineTo(0, y + a); c.quadraticCurveTo(110, y - b, 220, y + a * .6); c.quadraticCurveTo(310, y + a * 1.3, W, y - b * .3); c.lineTo(W, H); c.fill(); };
  function back(c, H, cam, f, t, lite) {      // lite: no moon or sun, for the mirrored side views                    // f = height in floors at mid-screen
    const u = wrap(f) / LEN, s = Math.min(7, Math.floor(u)), nx = s === 7 ? 1 : s + 1, b = Math.max(0, Math.min(1, (u - s - .84) / .16)), wt = n => n === s ? 1 - b : n === nx ? b : 0;
    const g = c.createLinearGradient(0, 0, 0, H); for (let j = 0; j < 3; j++) g.addColorStop(j / 2, mix(SKY[s][j], SKY[nx][j], b)); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const up = -(cam + H), rise = (u - s) * 90;       // up: height of the view's bottom edge
    const st = Math.max(wt(1), wt(5), wt(7) * .6, wt(0) * .35);
    if (st > 0) { c.fillStyle = '#fff'; for (const q of STARS) { c.globalAlpha = st * (.55 + .45 * Math.sin(t * 2 + q[3])); const y = (q[1] + up * .06) % 900; if (y < H) { el(c, q[0], y, q[2]); c.fill(); } } c.globalAlpha = 1; }
    const moon = Math.max(wt(0), wt(1));
    if (moon > 0 && f < 60 && !lite) { c.save(); c.globalAlpha = moon; c.translate(318, H * .1 + up * .055 + 40); c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(0, 0, 32, .6, TAU - .9); c.arc(11, -3, 25, TAU - 1.05, .75, true); c.fill(); c.restore(); }
    const vy = H - 330 + up * .3; if (f < 60 && vy < H) c.drawImage(village, 0, vy, W, 420);
    const hy = H - 262 + up * .72; if (f < 60 && hy < H) c.drawImage(hall, 0, hy, W, 250);
    let w;
    if (w = wt(1)) {                                  // the market: striped awnings and spice heaps
      c.globalAlpha = w; const o = (up * .45) % 300;
      for (let r = -1; r < H / 300 + 1; r++) { const y = o + r * 300; c.fillStyle = '#3a2150'; c.fillRect(0, y + 60, W, 96); c.fillStyle = '#6b3b2f'; c.fillRect(0, y + 150, W, 12);
        for (let i = 0; i < 6; i++) { const x = 36 + i * 66; c.fillStyle = '#4e2a24'; c.fillRect(x - 25, y + 136, 50, 16); c.fillStyle = ['#e0431f', '#f2b134', '#7b8f2a', '#c96f1e', '#a3254a', '#f0dfb5'][(i + r + 6) % 6]; c.beginPath(); c.moveTo(x - 23, y + 137); c.quadraticCurveTo(x - 5, y + 96, x, y + 96); c.quadraticCurveTo(x + 5, y + 96, x + 23, y + 137); c.fill(); }
        for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? '#f3e6cf' : '#b32436'; c.beginPath(); c.moveTo(i * 40, y + 30); c.lineTo(i * 40 + 40, y + 30); c.lineTo(i * 40 + 40, y + 62); c.arc(i * 40 + 20, y + 62, 20, 0, Math.PI); c.fill(); } }
    }
    if (w = wt(2)) {                                  // desert
      c.globalAlpha = w; if (!lite) { const l = c.createRadialGradient(110, H * .3 + rise, 20, 110, H * .3 + rise, 120); l.addColorStop(0, '#fff7d6'); l.addColorStop(.35, '#ffe08acc'); l.addColorStop(1, '#ffe08a00'); c.fillStyle = l; c.fillRect(0, 0, W, H); }
      const y = H - 300 + rise; for (const [x, z] of [[285, 120], [365, 80], [190, 62]]) { c.fillStyle = '#d98a45'; c.beginPath(); c.moveTo(x - z, y + 130); c.lineTo(x, y + 130 - z); c.lineTo(x + z, y + 130); c.fill(); c.fillStyle = '#b96b35'; c.beginPath(); c.moveTo(x + z * .2, y + 130); c.lineTo(x, y + 130 - z); c.lineTo(x + z, y + 130); c.fill(); }
      dune(c, H, y + 110, '#eba457', 30, 26); c.fillStyle = '#8a4a2e';
      for (let i = 0; i < 4; i++) { const x = (i * 62 + t * 9) % 520 - 60, yy = y + 128 + Math.sin(x / 60) * 8; el(c, x, yy, 15, 7); c.fill(); el(c, x, yy - 7, 6, 7); c.fill(); line(c, '#8a4a2e', 4, x + 12, yy, x + 21, yy - 14, x + 28, yy - 13); for (const q of [-9, -4, 6, 11]) line(c, '#8a4a2e', 2.4, x + q, yy, x + q + Math.sin(t * 4 + q) * 3, yy + 18); }
      dune(c, H, y + 170, '#db8a43', 40, 14); dune(c, H, y + 236, '#c4713a', 26, 30);
    }
    if (w = Math.max(wt(3), wt(4))) { const dark = wt(4) > wt(3);
      if (dark) c.filter = 'none'; for (let n = 0; n < 11; n++) { const r = rnd(n + 77), y = (r() * 900 + up * (.25 + r() * .3)) % 900 - 60, x = (r() * 520 + t * (4 + r() * 8) * (dark ? 5 : 1)) % 540 - 70, z = .8 + r() * .9; if (y < H + 50) { c.globalAlpha = w * (dark ? .85 : .85); for (const [dx, dy, q] of [[-34, 6, 44], [0, -8, 62], [36, 5, 48], [10, 14, 50]]) c.drawImage(dark ? gloom : puff, x + (dx - q / 2) * z, y + (dy - q / 2) * z, q * z, q * z); } } }
    if (w = wt(6)) {                                  // knafeh land
      const o = up * .4; for (let n = 0; n < 16; n++) { const r = rnd(n + 11), x = r() * W, y = (r() * 800 + o) % 800 - 40; if (y > H + 40) continue; c.save(); c.globalAlpha = w * .85; c.translate(x, y); c.rotate(r() * 6 + t * .1);
        if (n % 2) { c.fillStyle = '#6f9c36'; el(c, 0, 0, 13, 8); c.fill(); c.fillStyle = '#a9c95a'; el(c, -2, -2, 9, 4); c.fill(); } else { c.fillStyle = '#d9862c'; c.beginPath(); c.moveTo(0, -24); c.lineTo(19, 0); c.lineTo(0, 24); c.lineTo(-19, 0); c.fill(); for (let q = -1; q < 2; q++) line(c, '#ffd98a', 2.4, -10 + q * 5, -10 + q * 9, 9 + q * 3, 6 + q * 8); c.fillStyle = '#6f9c36'; el(c, 0, 0, 5, 3); c.fill(); } c.restore(); }
      c.globalAlpha = w; const y = H - 80 + rise * .6; c.fillStyle = '#c85f14'; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 40) c.quadraticCurveTo(x + 20, y - 40 + (x % 80 ? 10 : 0), x + 40, y + 8); c.lineTo(W, H); c.fill();
    }
    if (w = wt(7)) {                                  // disco
      for (let i = 0; i < 7; i++) { const a = Math.PI / 2 + Math.sin(t * .8 + i * .9) * .95; c.globalAlpha = w * .2; c.fillStyle = ['#ffe14d', '#4dffd2', '#ff7ae0', '#7aa7ff'][i % 4]; c.beginPath(); c.moveTo(W / 2, 60); c.lineTo(W / 2 + Math.cos(a - .1) * 1100, 60 + Math.sin(a - .1) * 1100); c.lineTo(W / 2 + Math.cos(a + .1) * 1100, 60 + Math.sin(a + .1) * 1100); c.fill(); }
      c.globalAlpha = w; line(c, '#fff8', 2, W / 2, 0, W / 2, 34); c.fillStyle = '#cfd6ea'; el(c, W / 2, 62, 28); c.fill(); for (let i = 0; i < 26; i++) { const r = rnd(i + 5), a = r() * TAU, d = r() * 25; c.fillStyle = ['#fff', '#8fa0c8', '#ffd1f2'][(i + (t * 5 | 0)) % 3]; c.fillRect(W / 2 + Math.cos(a) * d - 3, 62 + Math.sin(a) * d - 3, 6, 6); }
    }
    c.globalAlpha = 1;
  }
  function chicken(c, h, t) {
    c.save(); c.scale(h.vx > 0 ? 1 : -1, 1); c.strokeStyle = INK; c.lineWidth = 1.8; c.lineCap = c.lineJoin = 'round';
    if (h.done) { c.rotate(h.l * 7); c.fillStyle = '#b8651f'; el(c, 0, 0, 15, 11); c.fill(); c.stroke(); for (const s of [-1, 1]) { line(c, INK, 7, 10, s * 5, 19, s * 9); line(c, '#b8651f', 4, 10, s * 5, 19, s * 9); c.fillStyle = '#fff'; el(c, 21, s * 10, 3); c.fill(); c.stroke(); } c.restore(); return; }
    const f = Math.sin(t * 34); line(c, '#f29a1f', 2.4, -2, 10, -7, 18); line(c, '#f29a1f', 2.4, 4, 10, -1, 18);
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-12, 0); c.lineTo(-24, -9); c.lineTo(-20, 2); c.lineTo(-25, 6); c.lineTo(-10, 8); c.fill(); c.stroke(); el(c, 0, 0, 15, 12); c.fill(); c.stroke(); el(c, 14, -11, 8); c.fill(); c.stroke();
    c.fillStyle = '#d3212f'; for (const x of [10, 14, 18]) { el(c, x, -20, 3); c.fill(); } c.fillStyle = '#f29a1f'; c.beginPath(); c.moveTo(21, -13); c.lineTo(30, -10); c.lineTo(21, -7); c.fill(); c.stroke(); c.fillStyle = '#000'; el(c, 16, -12, 1.8); c.fill(); line(c, INK, 2, 12, -17, 19, -14.5);
    c.fillStyle = '#e9e2d2'; c.beginPath(); c.moveTo(-8, -4); c.quadraticCurveTo(-8, -6 - f * 22, 6 - 10, -8 - f * 24); c.quadraticCurveTo(8, -6 - f * 10, 7, -2); c.closePath(); c.fill(); c.stroke(); c.restore();
  }
  function melon(c, h) {
    c.save(); c.rotate(h.l * 5); c.strokeStyle = INK; c.lineWidth = 2; c.fillStyle = h.space ? '#9a5a24' : '#2f8a3c'; el(c, 0, 0, 18, 16); c.fill(); c.stroke();
    if (h.space) { c.fillStyle = '#d59a55'; for (const [x, y] of [[-7, -4], [5, -7], [2, 5], [-5, 8], [10, 3]]) { el(c, x, y, 2.6); c.fill(); } } else { c.save(); c.clip(); c.strokeStyle = '#174d22'; c.lineWidth = 3.4; for (const x of [-12, -4, 4, 12]) { c.beginPath(); c.moveTo(x, -18); c.quadraticCurveTo(x * 1.5, 0, x, 18); c.stroke(); } c.restore(); } c.restore();
  }
  function powder(c, t) {                             // powder horn: one more double shot
    c.save(); c.translate(0, Math.sin(t * 4) * 3); c.fillStyle = '#7fe0ff44'; el(c, 0, 0, 20 + Math.sin(t * 6) * 2); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.lineJoin = 'round'; c.fillStyle = '#f1e2c0'; c.beginPath(); c.moveTo(-14, -9); c.quadraticCurveTo(-10, 14, 14, 9); c.lineTo(13, 4); c.quadraticCurveTo(0, 5, -1, -11); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#c8202f'; el(c, -7.5, -10, 7.5, 3.6); c.fill(); c.stroke(); c.fillStyle = '#ffd257'; el(c, 15, 6.5, 3, 4); c.fill(); c.stroke(); c.restore();
  }
  // where a fallen dancer ends up. y=0 is the rim
  function dish(c, kind, t) {
    c.strokeStyle = INK; c.lineWidth = 3; c.lineJoin = 'round';
    if (kind === 2) { for (let r = 1; r >= 0; r--) for (let i = 0; i < 4; i++) { c.save(); c.translate(55 + i * 98 + r * 40, 26 - r * 24 + Math.sin(t * 9 + i * 2 + r) * 4); sheep(c, { w: 90, dir: (i + r) % 2 ? 1 : -1, coat: (i * 2 + r) % 5, type: 'n', hat: (i + r) % 4, baa: Math.sin(t * 5 + i * 1.7) > .2 ? .5 : 0 }, t); c.restore(); } return; }
    c.fillStyle = kind ? '#c9ced6' : '#2c6fb5'; c.beginPath(); c.moveTo(24, 0); c.quadraticCurveTo(50, 120, 200, 120); c.quadraticCurveTo(350, 120, 376, 0); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = kind ? '#fff' : '#ffe9a8'; c.lineWidth = 4; c.beginPath(); for (let x = 60; x <= 340; x += 20) c.lineTo(x, 42 + (x / 20 % 2 ? 14 : 0)); c.stroke();
    c.strokeStyle = INK; c.lineWidth = 3; c.fillStyle = kind ? '#f0761f' : '#f3dfae'; el(c, 200, 0, 178, 34); c.fill(); c.stroke();
    if (kind) { c.fillStyle = '#5b9e3b'; for (let i = 0; i < 46; i++) { const r = rnd(i + 3), a = r() * TAU, d = Math.sqrt(r()); el(c, 200 + Math.cos(a) * d * 160, Math.sin(a) * d * 27, 4, 2.4, a); c.fill(); } }
    else { c.strokeStyle = '#d8bd7c'; c.lineWidth = 4; for (const q of [.75, .5]) { c.beginPath(); c.ellipse(200, 0, 178 * q, 34 * q, 0, 0, TAU); c.stroke(); } c.fillStyle = '#c6b52a'; el(c, 200, 2, 52, 10); c.fill(); c.fillStyle = '#c9542b'; for (let i = 0; i < 22; i++) { const r = rnd(i + 60); el(c, 60 + r() * 280, -14 + r() * 28, 2.4, 1.5); c.fill(); } }
  }
  function sides(c, H, cam) {
    const o = ((-cam % 96) + 96) % 96 - 96;
    for (let y = o; y < H; y += 96) { c.drawImage(column, -4, y, 16, 96); c.drawImage(column, W - 12, y, 16, 96); }
    line(c, INK, 2, 12.5, 0, 12.5, H); line(c, INK, 2, W - 12.5, 0, W - 12.5, H);
  }
  function lights(c, y, k, t) {                       // garland across the shaft
    c.strokeStyle = '#2a1a2e'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(12, y); c.quadraticCurveTo(W / 2, y + 46, W - 12, y); c.stroke();
    for (let i = 1; i < 12; i++) { const u = i / 12, x = 12 + (W - 24) * u, yy = y + 92 * u * (1 - u) + 4, col = ['#ffd257', '#ff6b6b', '#6fe3c1', '#7fb8ff'][(i + k) % 4]; c.globalAlpha = .28 + .2 * Math.sin(t * 5 + i * 2); c.fillStyle = col; el(c, x, yy, 8); c.fill(); c.globalAlpha = 1; el(c, x, yy, 3.4); c.fill(); }
  }
  function ground(c, t) {                             // y=0 is the plaza
    const g = c.createLinearGradient(0, 0, 0, 170); g.addColorStop(0, '#9a6a52'); g.addColorStop(1, '#5a3840');
    for (let i = 0; i < 15; i++) person(c, 14 + i * 27, -4 + (i % 2) * 3, .92, i * 5 + 1, t);
    c.fillStyle = g; c.fillRect(0, -2, W, 700); c.fillStyle = '#c08a64'; c.fillRect(0, -2, W, 4);
    c.save(); c.transform(1, 0, -.5, 1, 0, 0); for (const [x, y, s] of [[60, 34, 1.5], [250, 40, 1.6], [120, 104, 2.1]]) c.drawImage(rug(110), x, y, 110 * s, 34 * s); c.restore();
  }
  return { init, sheep, guy, person, granny, flyer, camel, planet, item, chicken, melon, powder, dish, worldAt, back, sides, lights, ground, line, el, get puff() { return puff; }, coats: COATS };
})();
