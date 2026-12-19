/* Music: original, generated techno / trance loops for the guided workout (Web Audio, no audio files).
   Four-on-the-floor kick, offbeat or rolling bass, clap, hats, a supersaw pad and a gated lead, with
   sidechain pumping, delay and reverb. A 16-bar cycle: 4 bars groove, then the lead, a fill at the end.
   Notes are scheduled slightly ahead of time (look-ahead scheduler) so timers in the background don't stutter.
   Shares the Coach's AudioContext; duck() lowers the music while the voice speaks. */
const Music = (() => {
  const MIN = [0, 2, 3, 5, 7, 8, 10], MAJ = [0, 2, 4, 5, 7, 9, 11], PHR = [0, 1, 3, 5, 7, 8, 10];
  // root: MIDI note of the key (bass octave); prog: scale degree of each bar's chord (0 = i/I);
  // bass: 'off' (trance offbeat), 'roll' (16ths between the kicks), 'acid' (resonant squelch);
  // lead: chord-tone index per 16th (-1 = rest); hats: 16-step closed-hat pattern; open: open hat on the offbeats;
  // cut: lead filter base (Hz); hard: distorted kick. Ids stay the same so saved choices keep working.
  const X = 'x';
  const TRACKS = [
    { id: 'sunrise',  name: 'Sunrise',  mood: 'Uplifting trance', bpm: 138, root: 45, scale: MIN, prog: [0, 5, 2, 6], bass: 'off',  lead: [0, 1, 2, 1, 0, 1, 2, 3, 0, 1, 2, 1, 4, 3, 2, 1], hats: 'x.x.x.x.x.x.x.x.', open: true, cut: 2600 },
    { id: 'momentum', name: 'Momentum', mood: 'Peak-time techno', bpm: 130, root: 43, scale: MIN, prog: [0, 0, 5, 6], bass: 'roll', lead: [0, -1, -1, 0, -1, -1, 2, -1, 0, -1, -1, 0, -1, 3, -1, -1], hats: 'xxxxxxxxxxxxxxxx', open: true, cut: 1500 },
    { id: 'summit',   name: 'Summit',   mood: 'Epic trance',      bpm: 136, root: 50, scale: MIN, prog: [0, 5, 3, 4], bass: 'off',  lead: [0, 2, 1, 2, 0, 2, 3, 2, 0, 2, 1, 2, 4, 2, 3, 2], hats: 'x.x.x.x.x.x.x.x.', open: true, cut: 3000 },
    { id: 'pulse',    name: 'Pulse',    mood: 'Acid techno',      bpm: 132, root: 41, scale: PHR, prog: [0, 0, 1, 0], bass: 'acid', lead: [0, -1, 2, -1, -1, 1, -1, -1, 0, -1, 3, -1, -1, 2, -1, 1], hats: 'x.xxx.xxx.xxx.xx', open: true, cut: 1300 },
    { id: 'horizon',  name: 'Horizon',  mood: 'Progressive house', bpm: 126, root: 46, scale: MAJ, prog: [5, 3, 0, 4], bass: 'off', lead: [0, -1, 1, -1, 2, -1, 1, -1, 0, -1, 1, -1, 3, -1, 2, -1], hats: 'x.x.x.x.x.x.x.x.', open: true, cut: 2200 },
    { id: 'breathe',  name: 'Breathe',  mood: 'Deep, minimal',    bpm: 122, root: 48, scale: MIN, prog: [0, 3, 0, 5], bass: 'roll', lead: [0, -1, -1, -1, -1, -1, 2, -1, -1, -1, -1, -1, 1, -1, -1, -1], hats: '..x...x...x...x.', open: false, cut: 1100 },
    { id: 'ignite',   name: 'Ignite',   mood: 'Hard techno',      bpm: 145, root: 40, scale: PHR, prog: [0, 0, 1, 6], bass: 'roll', lead: [0, 0, -1, 0, -1, 0, 1, -1, 0, 0, -1, 0, -1, 2, -1, 1], hats: 'xxxxxxxxxxxxxxxx', open: true, cut: 1800, hard: true },
    { id: 'rise',     name: 'Rise Up',  mood: 'Driving trance',   bpm: 140, root: 47, scale: MIN, prog: [0, 6, 5, 6], bass: 'roll', lead: [0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2, 3, 2, 1, 2], hats: 'x.x.x.x.x.x.x.x.', open: true, cut: 2800 },
    { id: 'flow',     name: 'Flow',     mood: 'Melodic techno',   bpm: 124, root: 45, scale: MIN, prog: [0, 5, 3, 6], bass: 'roll', lead: [0, -1, 2, -1, 1, -1, 2, -1, 3, -1, 2, -1, 1, -1, 2, -1], hats: 'x.x.x.x.x.x.x.x.', open: false, cut: 1700 },
    { id: 'victory',  name: 'Victory',  mood: 'Euphoric trance',  bpm: 138, root: 44, scale: MAJ, prog: [5, 3, 0, 4], bass: 'off',  lead: [0, 1, 2, 3, 2, 1, 2, 3, 4, 3, 2, 3, 2, 1, 2, 1], hats: 'x.x.x.x.x.x.x.x.', open: true, cut: 3200 },
  ];

  let ac = null, out = null, duckG = null, noise = null, track = null, timer = null, step = 0, nextT = 0, vol = 0.35;
  let pump = null, fxDelay = null, fxVerb = null, shaper = null;
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const chord = (t, deg) => [0, 2, 4, 7, 9].map(o => {                  // triad + octave + 3rd above, from the key's scale
    const d = deg + o;
    return t.root + t.scale[d % 7] + 12 * Math.floor(d / 7);
  });

  // ── Instruments ──
  function env(g, at, peak, attack, dur) {
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(peak, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  }
  // detuned saws (supersaw) → lowpass → envelope → destination (+ effect sends)
  function saws(freqs, at, dur, peak, { cut = 2000, q = 1, attack = 0.005, detune = [-12, 0, 12], dest = pump, send = 0, cutEnd = 0, type = 'sawtooth' } = {}) {
    const f = ac.createBiquadFilter(), g = ac.createGain();
    f.type = 'lowpass'; f.Q.value = q; f.frequency.setValueAtTime(cut, at);
    if (cutEnd) f.frequency.exponentialRampToValueAtTime(cutEnd, at + dur);
    freqs.forEach(fr => detune.forEach(c => {
      const o = ac.createOscillator(); o.type = type; o.frequency.value = fr; o.detune.value = c;
      o.connect(f); o.start(at); o.stop(at + dur + 0.05);
    }));
    env(g, at, peak, attack, dur);
    f.connect(g).connect(dest);
    if (send) { const s = ac.createGain(); s.gain.value = send; g.connect(s); s.connect(fxDelay); s.connect(fxVerb); }
  }
  function kick(at, hard) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(160, at); o.frequency.exponentialRampToValueAtTime(48, at + 0.09);
    g.gain.setValueAtTime(1, at); g.gain.exponentialRampToValueAtTime(0.0001, at + (hard ? 0.38 : 0.42));
    o.connect(g);
    if (hard) { const d = ac.createGain(); d.gain.value = 3; g.connect(d).connect(shaper).connect(out); } else g.connect(out);
    o.start(at); o.stop(at + 0.45);
    noiseHit(at, 0.012, 0.35, 'highpass', 3000);                         // click on top
  }
  function noiseHit(at, dur, peak, type, freq, dest = out) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise; f.type = type; f.frequency.value = freq;
    g.gain.setValueAtTime(peak, at); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    s.connect(f).connect(g).connect(dest); s.start(at, Math.random() * 0.5); s.stop(at + dur + 0.02);
  }
  function clap(at) { [0, 0.011, 0.022].forEach((d, n) => noiseHit(at + d, n === 2 ? 0.2 : 0.03, 0.35, 'bandpass', 1300)); }
  // a rising noise sweep over the last bar of the cycle
  function riser(at, len) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise; s.loop = true; f.type = 'bandpass'; f.Q.value = 2;
    f.frequency.setValueAtTime(400, at); f.frequency.exponentialRampToValueAtTime(9000, at + len);
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.18, at + len);
    s.connect(f).connect(g).connect(out); s.start(at); s.stop(at + len);
  }

  // One 16th-note step; 16 per bar, a 16-bar cycle
  function play(t, n, at) {
    const beat = 60 / t.bpm, s16 = beat / 4, i = n % 16, bar = Math.floor(n / 16) % 16;
    const notes = chord(t, t.prog[bar % t.prog.length]), withLead = bar >= 4, fill = bar === 15;
    const sweep = 0.55 + 0.45 * (0.5 - 0.5 * Math.cos(Math.PI * 2 * (bar * 16 + i) / 128));   // filter opens and closes over 8 bars

    // drums
    if (i % 4 === 0 && !(fill && i >= 12)) {
      kick(at, t.hard);
      pump.gain.setValueAtTime(0.2, at); pump.gain.linearRampToValueAtTime(1, at + beat * 0.55);   // sidechain
    }
    if (i === 4 || i === 12) clap(at);
    if (fill && i >= 8 && i % 2 === 0) clap(at);                         // fill: claps on the 8ths
    if (t.hats[i] === X) noiseHit(at, 0.03, i % 4 === 2 ? 0.16 : 0.09, 'highpass', 8000);
    if (t.open && i % 4 === 2) noiseHit(at, 0.13, 0.12, 'highpass', 6500);
    if (bar === 15 && i === 0) riser(at, beat * 4);

    // bass
    const b = hz(notes[0]);
    if (t.bass === 'off' && i % 4 === 2) saws([b], at, s16 * 1.6, 0.32, { cut: 700, detune: [-6, 6], dest: pump });
    if (t.bass === 'roll' && i % 4 !== 0) saws([b], at, s16 * 0.85, 0.26, { cut: 520 + 300 * sweep, detune: [0], dest: pump });
    if (t.bass === 'acid' && i % 4 !== 0) {
      const up = i % 8 === 6 ? 12 : 0, acc = i % 3 === 0;
      saws([hz(notes[0] + up)], at, s16 * 0.9, acc ? 0.3 : 0.2, { cut: (acc ? 2600 : 1500) * sweep, cutEnd: 250, q: 14, detune: [0], dest: pump, type: 'sawtooth' });
    }
    if (i === 0) saws([hz(notes[0] - 12)], at, beat * 4, 0.1, { cut: 160, detune: [0], type: 'sine', dest: pump });   // sub under the bar

    // pad: whole bar, soft, pumping
    if (i === 0) saws(notes.slice(0, 3).map(m => hz(m + 12)), at, beat * 4 + 0.2, 0.045, { cut: 1400 * sweep, attack: beat, detune: [-14, 14], send: 0.25 });

    // lead: gated 16ths from the chord, from bar 5 of the cycle
    if (withLead && !fill) {
      const k = t.lead[i];
      if (k >= 0) saws([hz(notes[k % notes.length] + 24)], at, s16 * 0.9, 0.075, { cut: t.cut * sweep, q: 4, send: 0.35 });
    }
  }

  function schedule() {
    if (!track || !ac) return;
    const s16 = 60 / track.bpm / 4;
    while (nextT < ac.currentTime + 0.3) { play(track, step, nextT); step++; nextT += s16; }
  }

  function setup(ctx) {
    if (ac === ctx && out) return;
    ac = ctx;
    duckG = ac.createGain(); duckG.gain.value = 1;
    const master = ac.createGain(); master.gain.value = vol;
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4;
    out = ac.createGain(); out.gain.value = 0.8;
    out.connect(comp).connect(duckG).connect(master).connect(sink());
    out.master = master;
    pump = ac.createGain(); pump.connect(out);                          // everything but the drums, ducked by the kick
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const ch = noise.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
    // delay: 3/16 feedback echo, darkened
    fxDelay = ac.createDelay(1); const fb = ac.createGain(), dl = ac.createBiquadFilter(), dOut = ac.createGain();
    fb.gain.value = 0.38; dl.type = 'lowpass'; dl.frequency.value = 3000; dOut.gain.value = 0.5;
    fxDelay.connect(dl).connect(fb).connect(fxDelay); dl.connect(dOut).connect(pump);
    // reverb: 2.4 s of decaying noise as the impulse response
    fxVerb = ac.createConvolver();
    const len = Math.floor(ac.sampleRate * 2.4), ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    fxVerb.buffer = ir; const vOut = ac.createGain(); vOut.gain.value = 0.35; fxVerb.connect(vOut).connect(pump);
    // hard kick: soft clipping
    shaper = ac.createWaveShaper();
    const curve = new Float32Array(1024);
    for (let i = 0; i < curve.length; i++) { const x = i / 512 - 1; curve[i] = Math.tanh(x * 2.5) * 0.8; }
    shaper.curve = curve;
  }

  // The page's AudioContext (created on a tap; the Coach uses the same one)
  function ctx() {
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); } catch (e) { return null; }
    sinkOn();
    return ac;
  }
  // Where all sound goes (music and the Coach's beeps). An iPhone home-screen app plays Web Audio as
  // "ambient" sound that the silent switch mutes (speech is not affected). There, the sound is routed into a
  // MediaStream played by an <audio> element, which iOS treats as media (as Chrome on iOS does).
  const homeScreenIOS = () => (navigator.standalone === true || matchMedia('(display-mode: standalone)').matches)
    && (/iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1));
  let sinkNode = null, sinkEl = null;
  function sink() {
    if (!ac) return null;
    if (!sinkNode) {
      sinkNode = ac.createGain();
      if (homeScreenIOS() && ac.createMediaStreamDestination) {
        const dest = ac.createMediaStreamDestination();
        sinkNode.connect(dest);
        sinkEl = new Audio(); sinkEl.setAttribute('playsinline', ''); sinkEl.srcObject = dest.stream;
      } else sinkNode.connect(ac.destination);
    }
    return sinkNode;
  }
  function sinkOn() { sink(); if (sinkEl && sinkEl.paused) sinkEl.play().catch(() => {}); }   // play() must come from a tap
  // Listening before choosing: same loop, stopped by stopPreview() (sheet closed) or by the workout starting
  let previewing = false;
  function preview(id, volume) { start(ctx(), id, volume); previewing = !!track; }
  function stopPreview() { if (previewing) stop(); }
  const name = id => (TRACKS.find(t => t.id === id) || { name: 'Off' }).name;

  function start(ctx, id, volume) {
    stop();
    const t = TRACKS.find(x => x.id === id);
    if (!ctx || !t) return;
    setup(ctx);
    setVolume(volume);
    track = t; step = 0; nextT = ac.currentTime + 0.1;
    schedule();
    timer = setInterval(schedule, 50);
  }
  function stop() {
    clearInterval(timer); timer = null; track = null; previewing = false;
  }
  function setVolume(v) {
    vol = v == null ? vol : v;
    if (out) out.master.gain.setTargetAtTime(vol, ac.currentTime, 0.1);
  }
  function duck(on) {
    if (duckG) duckG.gain.setTargetAtTime(on ? 0.35 : 1, ac.currentTime, 0.15);
  }

  return { TRACKS, ctx, sink, start, stop, preview, stopPreview, name, setVolume, duck, get playing() { return track && track.id; } };
})();
