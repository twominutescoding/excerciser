/* Music: original, generated background loops for the guided workout (Web Audio, no audio files).
   Each track is a 4-bar loop: pad chords, bass, an arpeggio hook and drums, repeated until stopped.
   Notes are scheduled slightly ahead of time (look-ahead scheduler) so timers in the background don't stutter.
   Shares the Coach's AudioContext; duck() lowers the music while the voice speaks. */
const Music = (() => {
  const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10];
  // root: MIDI note of the key (bass octave); prog: scale degree of each bar's chord (0 = I/i);
  // arp: chord-tone indexes per step (-1 = rest), steps per beat in div; drums: k = kick, h = hat, s = snare per 16th
  const TRACKS = [
    { id: 'sunrise',  name: 'Sunrise',  mood: 'Warm and hopeful',     bpm: 100, root: 48, scale: MAJ, prog: [0, 4, 5, 3], div: 2, arp: [0, 1, 2, 3, 2, 1, 0, 1], drums: { k: 'x...x...x...x...', h: '..x...x...x...x.' }, wave: 'triangle', bright: 1800 },
    { id: 'momentum', name: 'Momentum', mood: 'Steady drive',         bpm: 120, root: 45, scale: MIN, prog: [0, 5, 2, 6], div: 4, arp: [0, 1, 2, 1, 3, 2, 1, 2], drums: { k: 'x...x...x...x...', h: 'x.x.x.x.x.x.x.x.', s: '....x.......x...' }, wave: 'sawtooth', bright: 1400 },
    { id: 'summit',   name: 'Summit',   mood: 'Big and cinematic',    bpm: 88,  root: 50, scale: MAJ, prog: [0, 5, 3, 4], div: 2, arp: [0, 2, 3, 2, 1, 2, 3, 2], drums: { k: 'x.......x.......', s: '........x.......', h: '....x.......x...' }, wave: 'sawtooth', bright: 1100 },
    { id: 'pulse',    name: 'Pulse',    mood: 'Driving, HIIT',        bpm: 128, root: 41, scale: MIN, prog: [0, 3, 5, 4], div: 4, arp: [0, -1, 2, 1, -1, 3, 2, -1], drums: { k: 'x...x...x...x...', h: '..x...x...x...x.', s: '....x.......x...' }, wave: 'square', bright: 1600, bass8: true },
    { id: 'horizon',  name: 'Horizon',  mood: 'Open and bright',      bpm: 110, root: 43, scale: MAJ, prog: [3, 0, 4, 5], div: 2, arp: [0, 1, 2, 3, 4, 3, 2, 1], drums: { k: 'x.....x...x.....', h: 'x.x.x.x.x.x.x.x.', s: '....x.......x...' }, wave: 'triangle', bright: 2200 },
    { id: 'breathe',  name: 'Breathe',  mood: 'Calm, for stretching', bpm: 70,  root: 52, scale: MAJ, prog: [0, 3, 5, 3], div: 1, arp: [0, 2, 1, 3], drums: {}, wave: 'sine', bright: 900 },
    { id: 'ignite',   name: 'Ignite',   mood: 'Fast and fierce',      bpm: 136, root: 47, scale: MIN, prog: [0, 6, 5, 6], div: 4, arp: [0, 2, 1, 2, 0, 3, 1, 2], drums: { k: 'x...x...x...x.x.', h: 'xxxxxxxxxxxxxxxx', s: '....x.......x...' }, wave: 'sawtooth', bright: 2000, bass8: true },
    { id: 'rise',     name: 'Rise Up',  mood: 'Building confidence',  bpm: 115, root: 51, scale: MAJ, prog: [0, 2, 3, 4], div: 2, arp: [0, 1, 2, 1, 3, 1, 2, 1], drums: { k: 'x...x...x...x...', h: '..x...x...x...x.', s: '....x.......x...' }, wave: 'triangle', bright: 1700 },
    { id: 'flow',     name: 'Flow',     mood: 'Relaxed groove',       bpm: 92,  root: 48, scale: MIN, prog: [3, 6, 0, 0], div: 2, arp: [0, -1, 1, 2, -1, 1, 3, -1], drums: { k: 'x......x..x.....', h: 'x.xxx.xxx.xxx.x.', s: '....x.......x...' }, wave: 'sine', bright: 1200 },
    { id: 'victory',  name: 'Victory',  mood: 'Triumphant finish',    bpm: 124, root: 46, scale: MAJ, prog: [5, 3, 0, 4], div: 4, arp: [0, 1, 2, 3, 2, 3, 4, 3], drums: { k: 'x...x...x...x...', h: '..x...x...x...x.', s: '....x.......x..x' }, wave: 'sawtooth', bright: 1900 },
  ];

  let ac = null, out = null, duckG = null, noise = null, track = null, timer = null, step = 0, nextT = 0, vol = 0.35;
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const chord = (t, deg) => [0, 2, 4, 7].map(o => {                     // triad + octave from the key's scale
    const d = deg + o;
    return t.root + t.scale[d % 7] + 12 * Math.floor(d / 7);
  });

  function voice(type, freq, at, dur, peak, { attack = 0.01, filter = 0, dest = out } = {}) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = freq;
    let node = o;
    if (filter) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = filter; o.connect(f); node = f; }
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(peak, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    node.connect(g).connect(dest);
    o.start(at); o.stop(at + dur + 0.05);
  }
  function noiseHit(at, dur, peak, type, freq) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise; f.type = type; f.frequency.value = freq;
    g.gain.setValueAtTime(peak, at); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    s.connect(f).connect(g).connect(out); s.start(at); s.stop(at + dur + 0.02);
  }
  function kick(at) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(130, at); o.frequency.exponentialRampToValueAtTime(42, at + 0.22);
    g.gain.setValueAtTime(0.7, at); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.32);
    o.connect(g).connect(out); o.start(at); o.stop(at + 0.35);
  }

  // One 16th-note step: 16 per bar, 4 bars per loop
  function play(t, n, at) {
    const s16 = 60 / t.bpm / 4, bar = Math.floor(n / 16) % t.prog.length, i = n % 16, notes = chord(t, t.prog[bar]);
    if (i === 0) {                                                       // pad: the whole bar, soft attack
      notes.slice(0, 3).forEach(m => [-6, 6].forEach(cents => voice(t.wave === 'sine' ? 'sine' : 'sawtooth', hz(m + 12) * Math.pow(2, cents / 1200), at, s16 * 16 + 0.3, 0.05, { attack: s16 * 4, filter: t.bright * 0.6 })));
    }
    if (t.bass8 ? i % 2 === 0 : i % 8 === 0) voice('triangle', hz(notes[0]), at, s16 * (t.bass8 ? 1.8 : 7), 0.22, { filter: 500 });
    const per = 4 / t.div;                                               // 16ths per arp step
    if (i % per === 0) {
      const k = t.arp[(i / per) % t.arp.length];
      if (k >= 0) voice(t.wave, hz(notes[k % notes.length] + 24 + (k >= notes.length ? 12 : 0)), at, s16 * per * 1.6, 0.07, { filter: t.bright });
    }
    const d = t.drums;
    if (d.k && d.k[i] === 'x') kick(at);
    if (d.s && d.s[i] === 'x') noiseHit(at, 0.16, 0.25, 'bandpass', 1800);
    if (d.h && d.h[i] === 'x') noiseHit(at, 0.04, 0.12, 'highpass', 7000);
  }

  function schedule() {
    if (!track || !ac) return;
    const s16 = 60 / track.bpm / 4;
    while (nextT < ac.currentTime + 0.25) { play(track, step, nextT); step++; nextT += s16; }
  }

  function setup(ctx) {
    if (ac === ctx && out) return;
    ac = ctx;
    duckG = ac.createGain(); duckG.gain.value = 1;
    const master = ac.createGain(); master.gain.value = vol;
    const comp = ac.createDynamicsCompressor();
    out = ac.createGain(); out.connect(comp).connect(duckG).connect(master).connect(sink());
    out.master = master;
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const ch = noise.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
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
