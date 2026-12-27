{
const $ = id => document.getElementById(id), cv = $('cv'), c = cv.getContext('2d'), view = $('view');
const W = 400, GAP = 84, WALL = 13, TAU = Math.PI * 2, MAXP = 3;
const store = { get(k, d) { try { return localStorage.getItem('yk_' + k) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('yk_' + k, v); } catch (e) {} } };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
// scroll speed = base + floors * up, capped; fast: how much the whole game speeds up at the top
const MODES = [{ base: 20, up: .5, max: 84, from: 5, fast: .16, hard: .7 }, { base: 38, up: .85, max: 122, from: 3, fast: .3, hard: 1 }];
const WORLDS = ['החתונה', 'השוק', 'המדבר', 'העננים', 'הסופה', 'החלל', 'ארץ הכנאפה', 'הדיסקו'];
// [voice clip, big text, Hebrew line]
const PHRASES = [['akbar', 'الله أكبر!', 'אללה וואכבר!'], ['hamd', 'الحمد لله!', 'אלחמדולילה!'], ['berfect', 'BERFECT!', 'ורי ורי ברפקט!'], ['mashallah', 'ما شاء الله!', 'מאשאללה!'], ['yalla', 'يلا يلا حبيبي!', 'יאללה יאללה חביבי!'], ['bower', 'BIG BOWER!', 'ביג באוור!'], ['salam', 'يا سلام!', 'יא סלאם!'], ['subhan', 'سبحان الله!', 'סובחאן אללה!'], ['barty', 'HABBY BARTY!', 'האבי בארטי!'], ['wallah', 'والله العظيم!', 'וואללה אל־עזים!'], ['mumtaz', 'ممتاز!', 'מומתאז!'], ['suber', 'SUBER!', 'סובר!'], ['inshallah', 'إن شاء الله!', 'אינשאללה!'], ['ahlan', 'أهلا وسهلا!', 'אהלן וסהלן!'], ['bizza', 'BIZZA!', 'ביזה בברוני!']];
// short lines he throws in while playing, by occasion
const LINES = {
  combo: [['berfect', 'Berfect! Very berfect!'], ['suber', 'Suber!'], ['bower', 'Big bower!'], ['brof', 'I am brofessional!'], ['bilot', 'I am the bilot!'], ['majnun', 'מג׳נון!'], ['mumtaz', 'מומתאז!'], ['tayer', 'אנא טאייר!']],
  hurt: [['waili', 'יא ווילי!'], ['yamama', 'יא מאמא!'], ['bolice', 'Bolice! Bolice!'], ['bush', 'Don\'t bush me!'], ['stob', 'Stob it, blease!'], ['haram', 'חראם עליק!'], ['leish', 'לישׁ? לישׁ?'], ['combuter', 'Combuter broblem!']],
  eat: [['sahtein', 'צחתין!'], ['asal', 'עסל!'], ['bebber', 'Hot bebber!'], ['bizza', 'Bizza bebberoni!'], ['exben', 'Very exbensive!']],
  coffee: [['ahwa', 'קהווה! יא סלאם!']],
  idle: [['sheeb', 'Stubid sheeb!'], ['jumb', 'Jumb, habibi, jumb!'], ['broblem', 'No broblem, habibi!'], ['bassbort', 'Bassbort, blease!'], ['bicture', 'No bicture, blease!'], ['shuhad', 'שו האדא?'], ['jamal', 'וין אל־ג׳מל?'], ['habibi', 'יא חביבי!'], ['barking', 'No barking!'], ['yalla', 'יאללה חביבי!'], ['khalas', 'ח׳לאס! ח׳לאס!']],
  hurry: [['bisura', 'ביסורעה! ביסורעה!'], ['yalla', 'יאללה יאללה!']],
  fall: [['lahawla', 'לא חוול ולא קווה...'], ['khsara', 'יא ח׳סארה!'], ['bants', 'Oh! My bants!'], ['helb', 'Blease! Helb me!'], ['barachute', 'Where is my barachute?'], ['yamama', 'יא מאמא!']]
};
const COMBO = ['', '', 'אחלה!', 'סחתיין!', 'וואו, יא עלי!', 'טירוף!', 'הכבשים בהלם!', 'אגדה של הכפר!'];
const MISSIONS = [['הגיעו לקומה 15', 'top', 15], ['אספו 3 מנות אוכל בסיבוב', 'food', 3], ['עשו קומבו של 6', 'combo', 6], ['צלו תרנגולת ביריה', 'chick', 1], ['קפצו על 5 כבשים עם בלונים בסיבוב', 'once', 5], ['הגיעו לקומה 40', 'top', 40], ['שתו קפה פעמיים בסיבוב', 'coffee', 2], ['עשו קומבו של 12', 'combo', 12], ['הגיעו לקומה 20 בלי יריה כפולה', 'pure', 20], ['צלו 4 תרנגולות בסיבוב', 'chick', 4], ['הגיעו לקומה 80', 'top', 80], ['השיגו 3,000 נקודות', 'score', 3000], ['הגיעו לקומה 120, לדיסקו עוד קצת', 'top', 120], ['עשו קומבו של 20', 'combo', 20], ['הגיעו לקומה 160', 'top', 160]];
const SKINS = [['אבו־כבש', 0], ['הדוד מהצפון', 25], ['החתן', 60], ['אסטרונאוט', 100]];
let mode = +store.get('mode', 0), best = +store.get('best', 0), mis = +store.get('mis', 0), skin = +store.get('skin', 0), state = 'menu';
const desk = matchMedia('(hover:hover) and (pointer:fine)').matches;
let ox = 0, overAt = 0;                               // ox: free space beside the shaft on wide screens
let H = 600, k = 1, cam = 0, t = 0, shake = 0, plats, items, parts, texts, foes, me, top, floor, score, combo, bestCombo, comboT, ammo, turbo, banner, tipN, overT, flash, run, talkT, bubble, foeT, melonT, slow, wind, dish, boltT, toast;
const keys = { l: false, r: false }; let stick = 0;

const rand = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hardAt = i => Math.min(1, i / 120) * MODES[mode].hard;
function addSheep() {
  const i = plats.length, p = { i, y: -i * GAP, dir: Math.random() < .5 ? 1 : -1, coat: 0, hat: 0, sq: 0, baa: 0, soot: 0, vx: 0, t0: 0, vy: 0, type: 'n' };
  const h = hardAt(i), prev = plats[i - 1];
  if (i === 0) { p.type = 'g'; p.w = W; p.x = W / 2; }
  else if (i % 10 === 0) { p.type = 'c'; p.w = 252 - h * 70; p.x = W / 2; }
  else {
    p.w = rand(108, 138) - h * 48;
    // [type, first floor, weight]
    const opts = [['n', 0, 1.5 - h * 1.1], ['m', 7, .22 + h * .35], ['o', 10, .22 + h * .4], ['s', 17, .12 + h * .2], ['r', 12, .07], ['t', 24, .12 + h * .2], ['l', 34, .12 + h * .22]].filter(o => i > o[1] && !(o[0] !== 'n' && o[0] !== 'm' && prev.type === o[0]));
    let q = Math.random() * opts.reduce((a, o) => a + o[2], 0); for (const o of opts) if ((q -= o[2]) <= 0) { p.type = o[0]; break; }
    if (p.type === 'm') { p.walk = true; p.vx = p.dir * rand(34, 56 + h * 70); } if (p.type === 't') p.w += 26;
    const m = WALL + p.w / 2 + 16; do p.x = rand(m, W - m); while (prev.i && Math.abs(p.x - prev.x) < 40 && Math.random() < .85);
    p.coat = [0, 0, 0, 1, 1, 2, 3, i > 20 ? 4 : 1][Math.random() * 8 | 0]; if (p.type === 'r') p.coat = 2; if (p.type === 'l' || p.type === 't') p.coat = 0;
    p.hat = 'nmo'.includes(p.type) ? [0, 0, 0, 1, 2, 3][Math.random() * 6 | 0] : 0;
  }
  p.w0 = p.w; plats.push(p);
  if (i > 2 && p.type !== 'r') {
    if (i % 19 === 11) items.push({ kind: 'coffee', p, dx: 0, dy: -38 });
    else if (i % 9 === 7) items.push({ kind: 'powder', p, dx: rand(-p.w * .25, p.w * .25), dy: Math.random() < .4 ? -80 : -32 });
    else if (Math.random() < .28) items.push({ kind: Math.random() < .5 ? 'knafeh' : 'falafel', p, dx: rand(-p.w * .3, p.w * .3), dy: Math.random() < .4 ? -80 : -30 });
  }
}
const menuCam = () => { const v = view.getBoundingClientRect(), m = $('menu').querySelector('.card').getBoundingClientRect(); return m.height ? 26 - (m.top - v.top) * cv.width / v.width / k : -H * .4; };   // plaza sits just above the menu card
function reset() {
  plats = []; items = []; parts = []; texts = []; foes = []; for (let i = 0; i < 18; i++) addSheep();
  me = { x: W / 2 - 40, y: 0, vx: 0, vy: 0, on: plats[0], dir: 1, shot: 9, spin: 0, coyote: 0, buf: 0, talk: 0, jumps: 0, extra: 0, stun: 0 };
  top = floor = score = combo = bestCombo = comboT = turbo = shake = overT = flash = slow = wind = boltT = 0; ammo = MAXP; banner = bubble = dish = toast = null; tipN = best > 15 ? 9 : 0; talkT = 5; foeT = 4; melonT = 5;
  run = { top: 0, food: 0, combo: 0, chick: 0, once: 0, coffee: 0, pure: 0, score: 0, shots: 0 };
  cam = state === 'menu' ? menuCam() : -(H - 120);
}
function resize() {
  const r = view.getBoundingClientRect(), d = Math.min(2.5, devicePixelRatio || 1); if (!r.width) return;
  const h0 = H; cv.width = r.width * d; cv.height = r.height * d; k = Math.min(cv.width / W, cv.height / 600); H = cv.height / k; ox = (cv.width / k - W) / 2;
  Art.init(k); if (state === 'menu') cam = menuCam(); else if (me) cam += h0 - H;
}

// ---------- effects ----------
function smoke(x, y, n, up) {
  for (let i = 0; i < n; i++) { const a = rand(0, Math.PI), s = rand(20, 150); parts.push({ k: 's', x: x + rand(-8, 8), y: y + rand(-4, 6), vx: Math.cos(a) * s * 1.3, vy: -Math.sin(a) * s * .35 * up, l: 0, m: rand(.6, 1.25), r: rand(12, 26) }); }
  for (let i = 0; i < 9; i++) { const a = rand(-.3, Math.PI + .3); parts.push({ k: 'f', x, y: y - 2, vx: Math.cos(a) * rand(90, 290), vy: -Math.sin(a) * rand(40, 220), l: 0, m: rand(.2, .5), r: rand(1.4, 3) }); }
}
function confetti(x, y, n, cols = ['#c8202f', '#ffd257', '#fff', '#2fa58f', '#3f8cff']) { for (let i = 0; i < n; i++) { const a = rand(0, TAU), s = rand(60, 330); parts.push({ k: 'c', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 130, l: 0, m: rand(.9, 1.8), r: rand(3, 5.5), col: cols[i % cols.length], a }); } }
function fluff(x, y, n, col, r = 1) { for (let i = 0; i < n; i++) parts.push({ k: 'w', x: x + rand(-14, 14), y: y + rand(-4, 8), vx: rand(-70, 70) * r, vy: rand(-90, -10) * r, l: 0, m: rand(.6, 1.2), r: rand(2.5, 5) * r, col }); }
const wool = (p, x, n) => fluff(x, p.y, n, Art.coats[p.coat][0]);
const say = (x, y, s, size = 21, col = '#fff', m = .95) => texts.push({ x, y, s, size, col, l: 0, m });
let lastLine = '';
function shout(kind, force) {                         // spoken line plus a speech bubble
  if (!force && (Snd.talking || talkT > 0)) return; let q; do q = pick(LINES[kind]); while (q[0] === lastLine && LINES[kind].length > 1); lastLine = q[0];
  const d = Snd.say(q[0]); me.talk = d; bubble = { s: q[1], l: 0, m: Math.max(1.2, d + .3) }; talkT = 7;
}

// ---------- actions ----------
function leave(p) { if (p && p.type === 'o' && !p.air) { p.air = true; p.vy = -60; p.baa = .9; Snd.play('tek', 1, .7); setTimeout(() => Snd.play('tek', 1, .9), 70); confetti(p.x - p.dir * p.w * .35, p.y - 40, 9, ['#ff5a6e', '#ffd257', '#5fb8ff']); say(p.x, p.y - 24, pick(['ביי!', 'היה נעים!', 'פעם אחת אמרתי!']), 19); } }
function grill() {                                    // muzzle blast cooks a chicken below
  for (const h of foes) if (h.k === 'chicken' && !h.done && Math.abs(h.x - me.x) < 62 && h.y > me.y - 40 && h.y < me.y + 110) { h.done = true; h.l = 0; h.vy = -260; fluff(h.x, h.y, 12, '#fff', 1.4); score += 100; run.chick++; say(h.x, h.y - 20, 'שווארמה! +100', 24, '#ffd257', 1.2); if (ammo < MAXP) ammo++; shout('eat'); quest(); }
}
function fire() {
  if (state === 'dead') { if (overT < 1.7) overT = 0; return; }
  if (state !== 'play' && state !== 'menu') return;
  const loud = state === 'play'; if (me.stun > 0) return;
  if (me.on || me.coyote > 0) {
    const p = me.on; me.vy = -(640 + Math.min(1, Math.abs(me.vx) / 300) * 200); me.on = null; me.coyote = 0; me.shot = 0; me.buf = 0; me.jumps++; me.extra = 0;
    smoke(me.x + me.dir * 8, me.y - 2, 13, 1); shake = 5; flash = .07;
    if (p && p.type !== 'g') { p.soot = 1.5; p.sq = 1; wool(p, me.x, 7); if (p.type === 's') p.t0 = Math.max(p.t0, .8); leave(p); }
    if (loud) { Snd.play('shot', .75, rand(.95, 1.1)); grill(); }
  } else {
    if (me.vy > 0 && plats.some(p => p && !p.gone && !p.air && p.y >= me.y - 2 && p.y - me.y < me.vy * .11 && Math.abs(me.x - p.x) < p.w / 2 + 8)) { me.buf = .16; return; }
    if (me.extra < (turbo > 0 ? 2 : 1) && (ammo > 0 || turbo > 0)) {   // one extra shot per jump, from a limited pouch
      me.vy = Math.min(me.vy, 0) * .25 - 650; me.shot = 0; me.spin = .5; me.extra++; run.shots++; if (turbo <= 0) ammo--;
      smoke(me.x, me.y, 18, -1); shake = 8; flash = .1; if (loud) { Snd.play('shot', 1, rand(.72, .85)); Snd.blip(400, 1100, .22, .07); grill(); }
      if (tipN === 2) tipN = 3;
    } else { me.buf = .16; if (loud) { Snd.blip(190, 120, .06, .1); if (me.extra === 0 && !texts.some(x => x.dry)) { say(me.x, me.y - 84, 'נגמרה האבקה!', 20, '#9fe8ff', .8); texts[texts.length - 1].dry = true; } } }
  }
}
function quest() {
  run.top = top; run.combo = bestCombo; run.score = score; if (!run.shots) run.pure = top;
  const m = MISSIONS[mis]; if (!m || run[m[1]] < m[2]) return;
  mis++; store.set('mis', mis); toast = { s: 'משימה הושלמה! ' + m[0], l: 0 }; score += 250; ammo = MAXP; Snd.trill(); confetti(W / 2, cam + H * .25, 30);
}
function hit(dx, what) {
  if (me.stun > 0 || turbo > 0 && what === 'chicken') return; leave(me.on); me.on = null; me.coyote = 0; me.stun = .42; me.vx = dx * 230; me.vy = Math.max(-140, me.vy * .2 - 60); me.spin = .5; combo = 0; shake = 9; fluff(me.x, me.y - 30, 10, what === 'chicken' ? '#fff' : '#ff5a5a', 1.3); Snd.play('dum', 1.4, .8); shout('hurt', talkT < 4);
}
function land(p) {
  const v = me.vy; me.y = p.y; me.vy = 0; me.on = p; me.spin = 0; me.extra = 0;
  if (state !== 'play' || p.type === 'g') return;
  p.sq = Math.min(1, .45 + v / 900); p.baa = .75; wool(p, me.x, 3); Snd.baa((p.w - 60) / 180); if (p.type === 'o' && !p.seen) { p.seen = 1; run.once++; }
  texts.push({ x: p.x + p.dir * (p.w / 2 + 2), y: p.y - 30, s: 'מ' + 'ה'.repeat(2 + Math.random() * 4 | 0) + (Math.random() < .3 ? '?!' : '!'), size: rand(17, 23), col: '#fff', l: 0, m: .9 });
  const gain = p.i - floor; floor = p.i;
  if (gain >= 2) { combo += gain; comboT = 2.4; bestCombo = Math.max(bestCombo, combo); score += gain * gain * 5; const n = Math.min(7, 1 + (combo / 3 | 0)); if (COMBO[n]) say(W / 2, me.y - 118, COMBO[n] + ' x' + combo, 24 + n, '#ffd257', 1.1); Snd.blip(500 + n * 80, 800 + n * 120, .14, .08); if (combo > 4 && Math.random() < .35) shout('combo'); }
  else if (gain <= 0) combo = 0;
  if (p.i > top) {
    const old = top; score += (p.i - top) * 10; top = p.i;
    if ((top / 10 | 0) > (old / 10 | 0)) milestone(top / 10 | 0);
    if (best > 5 && old <= best && top > best) say(W / 2, me.y - 150, 'שיא חדש!', 32, '#7dffce', 1.8);
  }
  quest();
  if (p.type === 'r') { me.vy = -1080; me.on = null; me.spin = .5; me.shot = .17; p.sq = 1; confetti(p.x, p.y, 10); say(p.x, p.y - 60, 'נגיחה!', 28, '#ffd257'); Snd.blip(200, 1300, .4, .14); shake = 7; shout('combo'); return; }
  if (me.buf > 0) fire();
}
function milestone(n) {
  const q = PHRASES[(n - 1) % PHRASES.length], w = Art.worldAt(n * 10), fresh = n % 2 === 0; banner = { q, sub: fresh ? 'עולם חדש: ' + WORLDS[w] : 'קומה ' + n * 10, fresh, l: 0 }; bubble = null; shake = 4; score += 50; ammo = mode ? Math.min(MAXP, ammo + 1) : MAXP;
  me.talk = Snd.say(q[0]); talkT = 3.5; setTimeout(() => state === 'play' && Snd.trill(), 1300); Snd.tempo(Math.min(168, 112 + n * 4)); if (fresh) Snd.world(w);
  confetti(60, cam + H * .6, 34); confetti(W - 60, cam + H * .6, 34); if (navigator.vibrate) try { navigator.vibrate(60); } catch (e) {}
}
function die() {                                      // tossed up once more, then into lunch
  state = 'dead'; overT = 3; Snd.stop(); shout('fall', true); $('tip').hidden = true; stick = 0; dish = { kind: Math.random() * 3 | 0, l: 0, hit: false }; Snd.play('shot', .6, .6);
  me.on = null; me.y = cam + H + 40; me.x = clamp(me.x, 90, W - 90); me.vy = -Math.sqrt(2 * 1500 * H * .55); me.spinA = 0; smoke(me.x, cam + H, 14, 1);
}
function showOver() {
  state = 'over'; overAt = performance.now(); const nb = top > best, had = SKINS.filter(s => s[1] <= best).length; if (nb) { best = top; store.set('best', best); } const now = SKINS.filter(s => s[1] <= best).length;
  $('ot').textContent = nb && top > 0 ? 'שיא חדש, יא מלכ!' : ['נחתת בחומוס, חביבי', 'טבעת בכנאפה, חביבי', 'הכבשים תפסו אותך'][dish.kind]; $('of').textContent = top; $('os').textContent = score.toLocaleString('he'); $('oc').textContent = bestCombo; $('ob').textContent = best;
  const nx = SKINS.find(s => s[1] > best); $('oq').textContent = now > had ? 'נפתחה דמות חדשה: ' + SKINS[now - 1][0] + '!' : nx ? `עוד ${nx[1] - best} קומות מעל השיא ונפתח "${nx[0]}"` : 'כל הדמויות פתוחות. כל הכבוד!'; mission(); $('over').hidden = false; $('hud').hidden = true;
}

// ---------- simulation ----------
function step(d) {
  const M = MODES[mode]; if (state === 'play') d *= 1 + Math.min(1, top / 150) * M.fast; t += d;
  const world = Art.worldAt(Math.max(0, -(cam + H * .5) / GAP));
  let dir = state === 'play' ? (keys.r ? 1 : 0) - (keys.l ? 1 : 0) || stick : 0; if (me.stun > 0) { me.stun -= d; dir = 0; }
  const oil = me.on && me.on.type === 'l', lim = 300 * Math.max(.35, Math.min(1, Math.abs(dir) || 1)), sg = Math.sign(dir);
  if (sg) { me.dir = sg; if (me.vx * sg < lim) me.vx += sg * d * (oil ? 520 : me.vx * sg < 0 ? 2600 : 1250); else me.vx -= Math.sign(me.vx) * d * (oil ? 60 : 900); } else me.vx -= Math.sign(me.vx) * Math.min(Math.abs(me.vx), d * (oil ? 70 : me.on ? 1700 : me.stun > 0 ? 100 : 650));
  wind = state === 'play' && world === 4 ? Math.sin(t * .7) * 330 : 0; if (wind && !me.on) me.vx += wind * d;
  me.vx = clamp(me.vx, -320, 320);
  if (state === 'dead') { me.vx *= .98; me.vy += 1500 * d; me.y += me.vy * d; me.spinA += d * 11; dish.l += d; const rim = cam + H - 78; if (!dish.hit && me.vy > 0 && me.y > rim) { dish.hit = true; shake = 12; me.vx = 0; const col = [['#f3dfae', '#e6cd92', '#c6b52a'], ['#f0761f', '#ffb04a', '#5b9e3b'], ['#fff8ea', '#fff', '#dccbae']][dish.kind]; for (let i = 0; i < 46; i++) parts.push({ k: 'g', x: me.x + rand(-26, 26), y: rim, vx: rand(-260, 260), vy: rand(-620, -120), l: 0, m: rand(.7, 1.3), r: rand(3, 9), col: pick(col) }); Snd.play('dum', 1.6, .55); Snd.play('clap', 1, .5); if (dish.kind === 2) Snd.baa(.8); } if (dish.hit) { me.y = rim + 26 + Math.max(0, 40 - (dish.l2 = (dish.l2 || 0) + d) * 90); me.vy = 0; } }
  else {
    const oy = me.y; me.x += me.vx * d;
    if (me.x < WALL + 13) { me.x = WALL + 13; me.vx = Math.abs(me.vx) * (me.on ? 0 : .85); } if (me.x > W - WALL - 13) { me.x = W - WALL - 13; me.vx = -Math.abs(me.vx) * (me.on ? 0 : .85); }
    if (me.on) { me.y = me.on.y; if (Math.abs(me.x - me.on.x) > me.on.w / 2 + 9) { leave(me.on); me.on = null; me.coyote = .1; } }
    else {
      const G = world === 5 && state === 'play' ? 1300 : 1600; me.vy = Math.min(900, me.vy + G * d); me.y += me.vy * d;
      if (me.vy > 0) for (const p of plats) if (p && !p.gone && !p.air && oy <= p.y + .5 && me.y >= p.y && Math.abs(me.x - p.x) < p.w / 2 + 9) { land(p); break; }
    }
  }
  me.shot += d; me.buf -= d; me.coyote -= d; me.talk -= d; talkT -= d; if (me.spin > 0) me.spin = Math.max(0, me.spin - d);
  for (const p of plats) {
    if (!p || p.gone) continue;
    p.sq = Math.max(0, p.sq - d * 3.4); p.baa -= d; p.soot -= d;
    if (p.type === 'm') { p.x += p.vx * d; const m = WALL + p.w / 2 + 14; if (p.x < m || p.x > W - m) { p.x = clamp(p.x, m, W - m); p.vx *= -1; p.dir = Math.sign(p.vx); } if (me.on === p) me.x += p.vx * d; }
    if (p.type === 't' && me.on === p && p.w > 46) { p.w = Math.max(46, p.w - 62 * d); if (Math.random() < .35) fluff(p.x + rand(-p.w / 2, p.w / 2), p.y, 1, '#fff8ea'); }
    if (p.type === 'o' && me.on === p && (p.t0 += d) > 2.4) { leave(p); me.on = null; me.coyote = .14; }
    if (p.type === 's' && !p.air) { if (me.on === p || p.t0) p.t0 += d; if (p.t0 > .95) { p.air = true; p.baa = .8; if (state === 'play') Snd.baa(.1); say(p.x, p.y - 26, 'נמאס לי!', 21); if (me.on === p) { me.on = null; me.coyote = .14; } } }
    if (p.air) { p.vy += 1100 * d; p.y += p.vy * d; if (p.y > cam + H + 200) p.gone = true; }
  }
  if (turbo > 0) turbo -= d; if (comboT > 0 && (comboT -= d) <= 0) combo = 0;
  for (const i of items) if (!i.got && state === 'play') { const x = i.p.x + i.dx, y = i.p.y + i.dy; if (i.p.air) i.got = true; else if (Math.abs(x - me.x) < 27 && Math.abs(y - me.y + 28) < 42) {
    i.got = true; if (i.kind === 'coffee') { turbo = 6; ammo = MAXP; run.coffee++; say(W / 2, me.y - 90, 'קפה! שתי יריות באוויר, חסין לתרנגולות', 21, '#ffd257', 1.8); Snd.blip(300, 1500, .5, .12); shout('coffee'); }
    else if (i.kind === 'powder') { ammo = Math.min(MAXP, ammo + 1); say(x, y - 14, 'אבק שריפה!', 20, '#9fe8ff'); Snd.blip(500, 900, .12, .12); }
    else { const v = i.kind === 'knafeh' ? 40 : 25; score += v; run.food++; say(x, y - 14, (i.kind === 'knafeh' ? 'כנאפה' : 'פלאפל') + ' +' + v, 19, '#ffe9b0'); Snd.blip(700, 1250, .1, .1); if (Math.random() < .35) shout('eat'); } quest(); } }
  // chickens and falling melons
  if (state === 'play' && top >= 12) {
    const h = hardAt(top);
    if ((foeT -= d) <= 0) { foeT = rand(5.5, 9) - h * 3.6; const s = Math.random() < .5 ? 1 : -1; foes.push({ k: 'chicken', x: s > 0 ? -30 : W + 30, y: cam + H * rand(.12, .5), vx: s * rand(80, 120 + h * 70), vy: 0, l: 0 }); Snd.blip(620, 900, .07, .1); setTimeout(() => Snd.blip(700, 1100, .1, .1), 110); }
    if (top >= 30 && (melonT -= d) <= 0) { melonT = rand(5, 8.5) - h * 3; foes.push({ k: 'melon', x: clamp(me.x + rand(-90, 90), 40, W - 40), y: 0, vx: 0, vy: 250 + h * 130, wait: 1.1, l: 0, space: world === 5 }); Snd.blip(1300, 900, .25, .07); }
  }
  for (const h of foes) { h.l += d;
    if (h.k === 'chicken') { h.x += h.vx * d; if (h.done) { h.vy += 900 * d; h.y += h.vy * d; } else { h.y += Math.cos(h.l * 4) * 34 * d; if (state === 'play' && Math.abs(h.x - me.x) < 25 && Math.abs(h.y - (me.y - 32)) < 38) { hit(Math.sign(h.vx), 'chicken'); } } if (h.x < -50 || h.x > W + 50) h.dead = true; }
    else if (h.wait > 0) { h.wait -= d; h.y = cam - 24; } else { h.y += h.vy * d; if (state === 'play' && Math.abs(h.x - me.x) < 27 && Math.abs(h.y - (me.y - 32)) < 42) { hit(me.x < h.x ? -1 : 1, 'melon'); h.dead = true; } }
    if (h.y > cam + H + 60) h.dead = true; }
  foes = foes.filter(h => !h.dead);
  for (const p of parts) { p.l += d; p.x += p.vx * d; p.y += p.vy * d; if (p.k === 's') { p.vx *= 1 - 2.6 * d; p.vy = p.vy * (1 - 2 * d) - 22 * d; } else if (p.k === 'w') { p.vx *= 1 - 2 * d; p.vy += (45 - p.vy) * d * 2; } else p.vy += (p.k === 'c' ? 330 : p.k === 'g' ? 1100 : 500) * d; }
  parts = parts.filter(p => p.l < p.m).slice(-170); for (const x of texts) { x.l += d; x.y -= 34 * d; } texts = texts.filter(x => x.l < x.m);
  if (banner && (banner.l += d) > 2.4) banner = null; if (bubble && (bubble.l += d) > bubble.m) bubble = null; if (toast && (toast.l += d) > 2.6) toast = null; shake = Math.max(0, shake - d * 26); flash = Math.max(0, flash - d);
  if (state === 'play') {
    if (world === 4 && (boltT -= d) <= 0) { boltT = rand(3, 6); flash = .16; setTimeout(() => state === 'play' && Snd.play('shot', .7, .33), 350); }
    const goal = me.y - H * .48; if (goal < cam) cam += (goal - cam) * Math.min(1, d * 7);
    if (top >= M.from) cam -= Math.min(M.max, M.base + (top - M.from) * M.up) * d;
    if (me.y > cam + H - 70 && me.on) shout('hurry'); else if (talkT < -9 && !banner) shout('idle');
    while (plats.length * GAP < -cam + 300) addSheep();
    for (let i = 0; i < plats.length; i++) if (plats[i] && (plats[i].gone || plats[i].y > cam + H + 260) && plats[i] !== me.on) plats[i] = null; else if (plats[i] && plats[i].y < cam) break;
    items = items.filter(i => !i.got && i.p.y < cam + H + 80);
    if (me.y > cam + H + 62) die();
    if (tipN === 0 && Math.abs(me.vx) > 120) tipN = 1; if (tipN === 1 && me.jumps) tipN = 2; if (tipN < 4 && top >= 9) tipN = 4;
  } else if (state === 'menu') { if (me.on && me.shot > 1.7) { me.dir *= -1; fire(); } }
  else if (state === 'dead' && (overT -= d) <= 0) showOver();
}

// ---------- drawing ----------
const FONT = '"Secular One",Arial';
const flow = s => { c.direction = /^[A-Za-z]/.test(s) ? 'ltr' : 'rtl'; };
function label(s, x, y, size, col, font = FONT, lw = 5) { flow(s); c.font = size + 'px ' + font; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = '#38241c'; c.lineWidth = lw; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }
function plate(s, x, y, size, bg, fg) { flow(s); c.font = size + 'px ' + FONT; c.textAlign = 'center'; const w = c.measureText(s).width + 22; x = clamp(x, w / 2 + 6, W - w / 2 - 6); c.fillStyle = bg; c.strokeStyle = '#38241c'; c.lineWidth = 2.2; c.beginPath(); c.roundRect(x - w / 2, y - size - 3, w, size + 15, 11); c.fill(); c.stroke(); c.fillStyle = fg; c.fillText(s, x, y + 2); return x; }
function draw() {
  c.setTransform(k, 0, 0, k, ox * k, 0); c.direction = 'rtl';
  const f = Math.max(0, -(cam + H * .5) / GAP), world = Art.worldAt(f);
  const lo = Math.max(0, Math.floor(-(cam + H) / GAP) - 1), hi = Math.ceil(-cam / GAP) + 1;
  const scene = lite => {
    c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip(); Art.back(c, H, cam, f, t, lite); c.translate(0, -cam);
    for (let i = lo; i <= hi; i++) { const y = -i * GAP, w = Art.worldAt(i);   // scenery that climbs with the shaft
      if (w < 2 && i > 5) { if (i % 9 === 7) Art.granny(c, i % 2 ? 11 : W - 11, y, i % 2 ? 1 : -1, i, t); if (i % 9 === 3) Art.lights(c, y - 40, i, t); }
      else if (w === 3 && i % 5 === 1) Art.flyer(c, (i * 97 + t * 22) % 520 - 60, y - 30, i, t);
      else if (w === 5) { if (i % 6 === 2) Art.camel(c, 60 + (i * 83) % 280, y - 30, i, t); if (i % 6 === 5) Art.planet(c, 60 + (i * 61) % 280, y - 40, i); }
      else if (w === 7 && i % 4 === 1) Art.lights(c, y - 40, i, t * 2); }
    if (cam + H > -130) Art.ground(c, t);
    c.restore();
  };
  if (ox > 1) {                                       // wide screen: the village goes on, mirrored, on both sides
    scene(true); const w = Math.round(W * k), x0 = Math.round(ox * k), h = cv.height; c.save();
    for (let n = 1; x0 - (n - 1) * w > 0; n++) for (const s of [-1, 1]) { const x = x0 + s * n * w; if (n % 2) { c.setTransform(-1, 0, 0, 1, x + w, 0); c.drawImage(cv, x0, 0, w, h, 0, 0, w, h); } else { c.setTransform(1, 0, 0, 1, x, 0); c.drawImage(cv, x0, 0, w, h, 0, 0, w, h); } }
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#12082a66'; c.fillRect(0, 0, x0, h); c.fillRect(x0 + w, 0, cv.width, h); c.restore();
  }
  scene(false);
  c.save(); if (shake > 0 && !calm) c.translate(rand(-shake, shake) * .6, rand(-shake, shake) * .6);
  c.translate(0, -cam);
  c.translate(0, cam); Art.sides(c, H, cam);
  if (world === 4) { c.strokeStyle = '#cfe4ff66'; c.lineWidth = 1.6; c.beginPath(); for (let i = 0; i < 60; i++) { const x = (i * 71.3 + wind * t * .02 + 4000) % W, y = (i * 137 + t * (900 + i * 7)) % (H + 40) - 20; c.moveTo(x, y); c.lineTo(x + wind * .035, y + 20); } c.stroke(); }
  c.translate(0, -cam);
  if (state !== 'menu') for (const p of plats) if (p && !p.gone && p.i && p.y > cam - 70 && p.y < cam + H + 60) {
    c.save(); c.translate(p.x, p.y); if (p.air) c.rotate(clamp(p.vy / 1400, 0, .5)); Art.sheep(c, p, t);
    if (p.type === 'c') { c.fillStyle = '#fff6e3'; c.strokeStyle = '#38241c'; c.lineWidth = 2; c.beginPath(); c.roundRect(-27, 3 + p.sq * 9, 54, 27, 7); c.fill(); c.stroke(); c.fillStyle = '#c8202f'; c.font = '23px ' + FONT; c.textAlign = 'center'; c.fillText(p.i, 0, 25 + p.sq * 9); }
    c.restore();
  }
  if (state !== 'menu') for (const i of items) if (!i.got && !i.p.air) { c.save(); c.translate(i.p.x + i.dx, i.p.y + i.dy); i.kind === 'powder' ? Art.powder(c, t) : Art.item(c, i.kind, t + i.dx); c.restore(); }
  for (const p of parts) if (p.k === 's') { const u = p.l / p.m, r = p.r * (1 + u * 2.4); c.globalAlpha = (1 - u) * .8; c.drawImage(Art.puff, p.x - r, p.y - r, r * 2, r * 2); } c.globalAlpha = 1;
  for (const h of foes) { c.save(); c.translate(h.x, h.y); if (h.k === 'chicken') Art.chicken(c, h, t); else if (h.wait <= 0) Art.melon(c, h); else { c.translate(0, 124 + Math.sin(t * 16) * 5); c.fillStyle = '#ff3b4a'; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(-17, -20); c.lineTo(17, -20); c.lineTo(0, 12); c.closePath(); c.fill(); c.stroke(); } c.restore(); }
  const hero = () => {
    c.save(); c.translate(me.x, me.y + (me.on ? me.on.sq * 9 : 0));
    if (me.shot < .09) { const a = c.createRadialGradient(me.dir * 13, 6, 2, me.dir * 13, 6, 34); a.addColorStop(0, '#fffbe0'); a.addColorStop(.4, '#ffb52e'); a.addColorStop(1, '#ff5a1f00'); c.fillStyle = a; Art.el(c, me.dir * 13, 6, 34, 26); c.fill(); }
    if (turbo > 0) { const a = c.createRadialGradient(0, -36, 8, 0, -36, 62); a.addColorStop(0, '#ffe58acc'); a.addColorStop(1, '#ffd25700'); c.fillStyle = a; c.globalAlpha = .75 + .25 * Math.sin(t * 14); Art.el(c, 0, -36, 62); c.fill(); c.globalAlpha = 1; }
    const dead = state === 'dead', dip = dead && dish.hit;
    Art.guy(c, { t, skin, dir: me.dir, air: !me.on && !dip, vy: dip ? 0 : me.vy, run: me.on && Math.abs(me.vx) > 40 ? 1 : 0, shot: dip ? 9 : me.shot, spin: dead && !dip ? me.spinA : me.spin > 0 ? (1 - me.spin / .5) * TAU : 0, talk: me.talk > 0, dead: dead || me.stun > 0 });
    c.restore();
  };
  if (state === 'dead' || state === 'over') {         // he sinks behind the front rim
    const y = cam + H - 78 + Math.max(0, 1 - dish.l * 2.2) * 240; if (dish.kind === 2) { hero(); c.save(); c.translate(0, y); Art.dish(c, 2, t); c.restore(); }
    else { c.save(); c.translate(0, y); Art.dish(c, dish.kind, t); c.restore(); c.save(); c.beginPath(); c.rect(0, cam - 200, W, y - cam + 204 + (dish.hit ? 0 : 200)); c.clip(); hero(); c.restore(); }
  } else hero();
  for (const p of parts) if (p.k !== 's') { const u = 1 - p.l / p.m; c.globalAlpha = Math.min(1, u * 2); c.fillStyle = p.k === 'f' ? '#ffd257' : p.col; if (p.k === 'c') { c.save(); c.translate(p.x, p.y); c.rotate(p.a + t * 6); c.fillRect(-p.r, -p.r * .5 * Math.cos(t * 9 + p.a), p.r * 2, p.r * Math.cos(t * 9 + p.a)); c.restore(); } else { Art.el(c, p.x, p.y, p.r); c.fill(); } }
  c.globalAlpha = 1;
  for (const x of texts) { c.globalAlpha = clamp((x.m - x.l) * 3, 0, 1); c.font = x.size + 'px ' + FONT; const hw = c.measureText(x.s).width / 2 + 8, z = Math.min(1, x.l * 9); c.save(); c.translate(clamp(x.x, hw, W - hw), Math.max(cam + 110, x.y)); c.scale(z, z); label(x.s, 0, 0, x.size, x.col); c.restore(); }
  c.globalAlpha = 1;
  if (bubble && state !== 'over') plate(bubble.s, me.x, clamp(me.y - 104, cam + 116, cam + H - 130), 21, '#fff', '#b3172a');
  c.restore();
  if (flash > 0 && !calm) { c.fillStyle = `rgba(255,236,190,${flash * 1.6})`; c.fillRect(-ox, 0, W + 2 * ox, H); }
  if (state === 'play' && top >= MODES[mode].from && me.y > cam + H - 130) { const g = c.createLinearGradient(0, H - 90, 0, H); g.addColorStop(0, '#ff203000'); g.addColorStop(1, '#ff2030' + (Math.sin(t * 14) > 0 ? 'aa' : '66')); c.fillStyle = g; c.fillRect(0, H - 90, W, 90); }
  if (toast) { c.globalAlpha = clamp((2.6 - toast.l) * 3, 0, 1); plate(toast.s, W / 2, 104, 18, '#7dffce', '#0a3a2a'); c.globalAlpha = 1; }
  if (banner && state !== 'over') {
    const b = banner, z = b.l < .22 ? b.l / .22 * 1.18 : b.l < .32 ? 1.18 - (b.l - .22) * 1.8 : 1, wob = calm ? 0 : Math.sin(b.l * 16) * .025; c.save(); c.globalAlpha = Math.min(1, (2.4 - b.l) * 3); c.translate(W / 2, H * .75); c.rotate(wob); c.scale(z, z);
    c.font = '58px Lalezar,Arial'; const w = Math.min(1, 350 / c.measureText(b.q[1]).width); c.save(); c.scale(w, w); label(b.q[1], 0, 0, 58, '#ffd257', 'Lalezar,Arial', 9); c.restore();
    label(b.q[2], 0, 36, 25, '#fff'); label(b.sub, 0, b.fresh ? 70 : 64, b.fresh ? 27 : 19, '#9fe8ff'); c.restore();
  }
}
const last = {}, put = (id, v) => { if (last[id] !== v) { last[id] = v; $(id).textContent = v; } };
const TIPS = desk ? ['חצים ימינה ושמאלה: רצים', 'רווח: יורים וקופצים', 'רווח נוסף באוויר = יריה כפולה. יש רק 3, אז בחוכמה', 'ריצה לפני הקפיצה = קפיצה גבוהה יותר'] : ['אגודל שמאל: החליקו ימינה או שמאלה על המסך כדי לרוץ', 'אגודל ימין: הקישו כדי לירות ולקפוץ', 'הקשה נוספת באוויר = יריה כפולה. יש רק 3, אז בחוכמה', 'ריצה לפני הקפיצה = קפיצה גבוהה יותר'];
function ui() {
  put('fl', top); put('sc', score); put('bs', Math.max(best, top));
  const n = turbo > 0 ? 9 : ammo; if (last.am !== n) { last.am = n; [...$('am').children].forEach((e, i) => e.className = n === 9 ? 'inf' : i < n ? 'full' : ''); }
  const tip = state === 'play' && tipN < 4 && !banner ? TIPS[tipN] : ''; if (last.tip !== tip) { last.tip = tip; $('tip').hidden = !tip; $('tip').textContent = tip; }
}
let prev = 0, acc = 0;
function frame(now) {
  requestAnimationFrame(frame); const d = Math.min(.05, (now - prev) / 1000 || 0); prev = now; if (window.game.manual) return;
  if (state !== 'pause' && state !== 'over') { acc += d; while (acc >= 1 / 120) { step(1 / 120); acc -= 1 / 120; if (state === 'over') break; } draw(); ui(); }
}

// ---------- screens ----------
function mission() { const m = MISSIONS[mis]; for (const e of document.querySelectorAll('.mis')) e.textContent = m ? `משימה ${mis + 1}: ${m[0]}` : 'כל המשימות הושלמו!'; }
function skins() {
  $('skins').replaceChildren(...SKINS.map(([n, need], i) => { const b = document.createElement('button'), q = document.createElement('canvas'), s = document.createElement('span'), open = best >= need; q.width = 150; q.height = 170; const g = q.getContext('2d'); g.scale(1.95, 1.95); g.translate(37, 80); if (!open) g.filter = 'brightness(.25)'; Art.guy(g, { t: 0, skin: i, dir: 1, air: false, vy: 0, run: 0, shot: 9, spin: 0 }); s.textContent = open ? n : 'קומה ' + need; b.append(q, s); b.disabled = !open; b.setAttribute('aria-pressed', i === skin); b.onclick = () => { skin = i; store.set('skin', i); skins(); }; return b; }));
}
let wantFull = true;                                  // computers go full screen on start, until the player leaves it
function goFull() { if (desk && wantFull && document.fullscreenEnabled && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {}); }
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) { wantFull = false; pause(); } });
function play() { goFull(); Snd.init(); state = 'play'; reset(); for (const i of ['menu', 'over', 'pz']) $(i).hidden = true; $('hud').hidden = false; Snd.tempo(112); Snd.world(0); Snd.start(); me.talk = Snd.say('bismillah'); release(); }
function menu() { Snd.stop(); state = 'menu'; for (const i of ['over', 'pz', 'hud', 'tip']) $(i).hidden = true; last.tip = null; $('menu').hidden = false; reset(); mission(); skins(); }
function pause() { if (state !== 'play') return; state = 'pause'; Snd.stop(); release(); mission(); $('pz').hidden = false; }
function resume() { Snd.init(); $('pz').hidden = true; state = 'play'; Snd.start(); }

// ---------- invisible touch controls: left half steers by sliding, right half fires ----------
const ptr = new Map();
function release() { ptr.clear(); stick = 0; keys.l = keys.r = false; }
view.addEventListener('pointerdown', e => {
  if (e.target.closest('button')) return; e.preventDefault(); const r = view.getBoundingClientRect();
  if (e.pointerType === 'mouse' || e.clientX - r.left > r.width * .5 || state !== 'play') { fire(); return; }
  try { view.setPointerCapture(e.pointerId); } catch (x) {} ptr.set(e.pointerId, e.clientX); stick = 0;
});
view.addEventListener('pointermove', e => {
  if (!ptr.has(e.pointerId)) return; let x0 = ptr.get(e.pointerId), dx = e.clientX - x0;
  if (Math.abs(dx) > 34) { x0 = e.clientX - Math.sign(dx) * 34; ptr.set(e.pointerId, x0); dx = e.clientX - x0; }   // the centre follows the thumb, so turning back is instant
  stick = Math.abs(dx) < 6 ? 0 : clamp(dx / 26, -1, 1);
});
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (ptr.delete(e.pointerId) && !ptr.size) stick = 0; });
for (const n of ['contextmenu', 'selectstart', 'gesturestart', 'dblclick']) document.addEventListener(n, e => e.preventDefault());
document.addEventListener('touchmove', e => { if (!e.target.closest('.ov')) e.preventDefault(); }, { passive: false });
const KEY = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' };
addEventListener('keydown', e => {
  if (KEY[e.code]) { keys[KEY[e.code]] = true; e.preventDefault(); }
  else if (['Space', 'ArrowUp', 'KeyW'].includes(e.code)) { if (state === 'play' || state === 'dead') { e.preventDefault(); if (!e.repeat) fire(); } else if ((state === 'menu' || state === 'over' && performance.now() - overAt > 500) && e.code === 'Space' && !e.repeat && e.target.tagName !== 'BUTTON') { e.preventDefault(); play(); } }
  else if (e.code === 'Escape' || e.code === 'KeyP') state === 'pause' ? resume() : pause();
});
addEventListener('keyup', e => { if (KEY[e.code]) keys[KEY[e.code]] = false; });
const setMode = m => { mode = m; store.set('mode', m); for (const b of $('mode').children) b.setAttribute('aria-pressed', b.dataset.m == m); };
for (const b of $('mode').children) b.onclick = () => { setMode(+b.dataset.m); b.blur(); };
if (desk) { $('how').hidden = true; $('howk').hidden = false; }
if (desk && document.fullscreenEnabled) { $('fs').hidden = false; $('fs').onclick = e => { e.currentTarget.blur(); wantFull = !document.fullscreenElement; (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => { $('fs').hidden = true; }); }; }
$('start').onclick = $('again').onclick = e => { e.currentTarget.blur(); play(); }; $('home').onclick = $('quit').onclick = menu; $('pause').onclick = pause; $('resume').onclick = resume;
for (const [id, n] of [['tm', 'music'], ['ts', 'sfx']]) { const v = store.get(n, '1') === '1'; Snd.on[n] = v; $(id).setAttribute('aria-pressed', v); $(id).onclick = () => { const on = !Snd.on[n]; Snd.set(n, on); store.set(n, on ? '1' : '0'); $(id).setAttribute('aria-pressed', on); }; }
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); }); addEventListener('blur', () => { if (state === 'play') release(); });

// hooks for testing
window.game = { step, draw, ui, fire, keys, play, die, skipTo(n) { while (plats.length < n + 12) addSheep(); const p = plats[n]; me.x = p.x; me.y = p.y; me.vy = 0; me.on = p; top = floor = n; cam = p.y - H * .5; }, get s() { return { state, me, plats, items, foes, top, floor, score, cam, H, ammo, turbo, combo, bestCombo, stick, mis }; }, set mode(m) { setMode(m); }, set skin(v) { skin = v; }, set dish(v) { dish.kind = v; } };
setMode(mode ? 1 : 0); if (!SKINS[skin] || SKINS[skin][1] > best) skin = 0; state = 'menu'; H = 600; resize(); reset(); mission(); skins(); new ResizeObserver(resize).observe(view);
if (document.fonts) { document.fonts.load('30px "Secular One"', 'אב'); document.fonts.load('30px Lalezar', 'الله'); }
requestAnimationFrame(frame);
}
