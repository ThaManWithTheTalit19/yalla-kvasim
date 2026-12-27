// Sound: recorded sheep, Arabic voice clips, synthesised musket, drums and mizmar.
const Snd = (() => {
  let ac, master, sfx, mus, vox, key = 1, beat = 0, voiceTill = 0, bufs = {}, noise, timer = 0, step = 0, next = 0, tempo = 112, lastBaa = -1, baaNode = null;
  const FX = .5, MU = .3, VO = .85;
  const on = { music: true, sfx: true };
  const files = ['baa0','baa1','baa2','baa3','baa4','baa5','baa6','akbar','hamd','mashallah','yalla','subhan','salam','wallah','inshallah','ahlan','habibi','mumtaz','lahawla','khsara','bismillah',
    'shuhad','khalas','yamama','haram','leish','miyeh','sahtein','asal','bisura','majnun','tayer','waili','jamal','ahwa',
    'berfect','suber','broblem','barty','bizza','bower','jumb','bants','stob','helb','sheeb','exben','barking','bebber','combuter',
    'brof','bolice','bassbort','barachute','bilot','bush','bicture'];
  const raw = {};
  for (const f of files) raw[f] = fetch('audio/' + f + '.mp3').then(r => r.ok ? r.arrayBuffer() : null).catch(() => null);

  function make(len, fn) {
    const b = ac.createBuffer(1, len * ac.sampleRate | 0, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = fn(i / ac.sampleRate);
    return b;
  }
  function init() {
    if (ac) { ac.resume(); return; }
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC(); ac.resume();
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -6; comp.ratio.value = 3;
    master = ac.createGain(); master.gain.value = .8; master.connect(comp); comp.connect(ac.destination);
    sfx = ac.createGain(); sfx.connect(master); mus = ac.createGain(); mus.connect(master);
    vox = ac.createGain(); vox.connect(ac.destination);   // speech goes straight out, with no compressor to pump it up
    sfx.gain.value = on.sfx ? FX : 0; mus.gain.value = on.music ? MU : 0; vox.gain.value = on.sfx ? VO : 0;
    const R = () => Math.random() * 2 - 1;
    let lp = 0, ph = 0;
    noise = make(1, R);
    bufs.shot = make(.9, t => {                       // crack, low thump, rolling tail
      lp += (R() - lp) * Math.max(.03, .75 * Math.exp(-t * 14));
      ph += 2 * Math.PI * (42 + 130 * Math.exp(-t * 22)) / ac.sampleRate;
      return Math.tanh(lp * 3 * Math.exp(-t * 9) + Math.sin(ph) * 1.5 * Math.exp(-t * 8) + lp * 1.3 * Math.exp(-t * 3.2)) * .85;
    });
    let p2 = 0;
    bufs.dum = make(.35, t => { p2 += 2 * Math.PI * (72 + 70 * Math.exp(-t * 40)) / ac.sampleRate; return Math.sin(p2) * Math.exp(-t * 11) + R() * .15 * Math.exp(-t * 90); });
    let h = 0;
    bufs.tek = make(.12, t => { const n = R(), o = n - h; h = n; return (o * .5 + Math.sin(t * 2 * Math.PI * 1150) * .4) * Math.exp(-t * 60); });
    bufs.clap = make(.16, t => R() * .5 * (Math.exp(-t * 45) + (t > .012 ? Math.exp(-(t - .012) * 60) : 0) + (t > .026 ? Math.exp(-(t - .026) * 35) : 0)));
    for (const f of files) raw[f].then(a => a && ac.decodeAudioData(a, b => bufs[f] = b, () => {}));
  }
  function play(name, vol = 1, rate = 1, bus = sfx, when = 0) {
    if (!ac || !bufs[name]) return null;
    const s = ac.createBufferSource(), g = ac.createGain();
    s.buffer = bufs[name]; s.playbackRate.value = rate; g.gain.value = vol;
    s.connect(g); g.connect(bus); s.start(when);
    return { s, g };
  }
  function baa(size) {                                // size 0 small .. 1 huge
    if (!ac) return;
    let i; do i = Math.random() * 7 | 0; while (i === lastBaa); lastBaa = i;
    if (baaNode) try { baaNode.g.gain.setTargetAtTime(0, ac.currentTime, .04); } catch (e) {}
    baaNode = play('baa' + i, .85, 1.3 - size * .55 + (Math.random() - .5) * .16);
  }
  let vNode = null;
  function say(name) {
    if (!ac || !bufs[name]) return 1.2;
    if (vNode) try { vNode.g.gain.setTargetAtTime(0, ac.currentTime, .03); } catch (e) {}
    const r = .98 + Math.random() * .07, v = vNode = play(name, 1, r, vox), t = ac.currentTime, d = v.s.buffer.duration / r; voiceTill = t + d;
    for (const [n, k, full] of [[mus, 'music', MU], [sfx, 'sfx', FX]]) if (on[k]) { n.gain.cancelScheduledValues(t); n.gain.setTargetAtTime(full * .6, t, .03); n.gain.setTargetAtTime(full, t + d * .92, .18); }
    return d;
  }
  function trill() {                                  // the crowd claps
    if (!ac) return; for (let i = 0; i < 9; i++) play('clap', .5 + Math.random() * .25, .85 + Math.random() * .35, sfx, ac.currentTime + i * .13 + Math.random() * .03);
  }
  function blip(f0, f1, d = .15, v = .12) {
    if (!ac) return;
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    o.type = 'triangle'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d + .05);
    o.connect(g); g.connect(sfx); o.start(t); o.stop(t + d + .06);
  }
  // original tune in Hijaz on D; one entry per eighth note, null = rest
  const SC = [293.66, 311.13, 369.99, 392, 440, 466.16, 523.25, 587.33];
  const TUNE = [
    [0,null,2,3, 4,null,4,null], [5,4,3,2, 3,null,null,null], [4,5,6,5, 4,3,2,null], [3,2,1,2, 0,null,null,null],
    [7,null,7,6, 5,null,4,null], [5,6,5,4, 3,4,3,2], [1,2,3,4, 3,2,1,null], [2,1,0,1, 0,null,null,null],
    [null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null]];
  function mizmar(f, t, d) {
    const g = ac.createGain(), bp = ac.createBiquadFilter(), l = ac.createOscillator(), lg = ac.createGain();
    bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = .4; l.frequency.value = 6; lg.gain.value = f * .012; l.connect(lg);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.17, t + .02); g.gain.setValueAtTime(.14, t + d * .8); g.gain.linearRampToValueAtTime(0, t + d);
    for (const k of [1, 2]) { const o = ac.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(f * k * .96, t); o.frequency.linearRampToValueAtTime(f * k, t + .035); lg.connect(o.frequency); o.connect(bp); o.start(t); o.stop(t + d + .02); }
    bp.connect(g); g.connect(mus); l.start(t); l.stop(t + d + .02);
  }
  const BEATS = [[[0, 4], [1, 3, 6]], [[0, 3], [2, 4, 6, 7]], [[0, 2, 4, 6], [1, 5, 7]], [[0], [3, 6]]];
  function tick() {
    if (!ac || ac.state !== 'running') return;
    if (next < ac.currentTime) next = ac.currentTime + .06;
    while (next < ac.currentTime + .25) {
      const e = 30 / tempo, k = step % 8, bar = TUNE[(step / 8 | 0) % TUNE.length], q = (v, n) => play(n, v, 1, mus, next);
      if (on.music) {
        const B = BEATS[beat];
        if (B[0].includes(k)) q(1, 'dum');
        if (B[1].includes(k)) q(.7, 'tek');
        if (k === 7 && step % 16 === 15) { q(.5, 'tek'); play('tek', .5, 1.1, mus, next + e / 2); }
        if (k === 2 || k === 6) q(.35, 'clap');
        if (bar[k] !== null) { let n = 1; while (k + n < 8 && bar[k + n] === null && n < 3) n++; mizmar(SC[bar[k]] * key, next, e * n * .92); }
      }
      next += e; step++;
    }
  }
  return {
    init, play, baa, say, trill, blip, on,
    start() { step = 0; clearInterval(timer); timer = setInterval(tick, 60); },
    stop() { clearInterval(timer); timer = 0; },
    tempo(v) { tempo = v; },
    world(n) { beat = n % 4; key = [1, 1.122, .944, 1.189, .891, 1.06, 1.122, 1.26][n % 8]; },
    get talking() { return ac ? ac.currentTime < voiceTill : false; },
    set(k, v) { on[k] = v; if (!ac) return; const g = k === 'music' ? mus : sfx; g.gain.cancelScheduledValues(ac.currentTime); g.gain.value = v ? (k === 'music' ? MU : FX) : 0; if (k === 'sfx') vox.gain.value = v ? VO : 0; }
  };
})();
