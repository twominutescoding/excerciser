/* Coach: guided workout player for today's run.
   Walks the unticked sets in order: get ready → work → rest → … → summary.
   - reps: optional tempo (one beep per rep at the exercise's seconds per rep), auto-finishes at the target
   - minutes: countdown of the planned time, auto-finishes at zero (no minutes but km → stopwatch)
   - rest: between sets and a longer one between exercises, with a "next exercise" signal
   Signals: WebAudio beeps, vibration and spoken cues (speechSynthesis). The screen stays on (Wake Lock).
   Every finished set is logged at once through P.logSets, exactly like ticking it in Today. */
const Coach = (() => {
  let S = null, el = null, cfg = null, pid = null;
  let queue = [], q = 0, phase = 'intro', clock = null, ticker = null, wake = null;
  let total = { start: 0, paused: 0 }, pausedAt = 0, lastWhole = -1, reps = 0, target = 0, log = [];

  const $ = id => document.getElementById(id);
  const esc = s => P.esc(s);
  const now = () => performance.now();
  const settings = () => (S.coach = P.coachCfg(S));

  // ── Signals ──
  let ac = null;
  function tone(freq, dur, at = 0, vol = 0.25) {
    if (!cfg.sound || !ac) return;
    if (ac.state !== 'running') ac.resume();
    const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(Music.sink() || ac.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  const vib = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
  const sig = {
    tick: () => { tone(1000, 0.09, 0, 0.5); tone(2000, 0.05, 0, 0.2); vib(30); },
    count: () => tone(880, 0.12),
    go: () => { tone(1320, 0.35, 0, 0.3); vib(250); },
    done: () => { tone(660, 0.15); tone(990, 0.3, 0.16); vib([120, 80, 120]); },
    change: () => { tone(523, 0.15); tone(659, 0.15, 0.16); tone(784, 0.35, 0.32); vib([200, 100, 200]); },
    half: () => tone(740, 0.2, 0, 0.18),
  };
  function say(text) {
    if (!cfg.voice || !window.speechSynthesis) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text); u.lang = 'en-GB'; u.rate = 1.05;
      Music.duck(true); u.onend = u.onerror = () => Music.duck(false);
      speechSynthesis.speak(u);
    } catch (e) {}
  }
  // Audio on: an AudioContext started by a tap, and the page's audio session set to "playback" so beeps and
  // music are heard like media (iOS otherwise mutes Web Audio with the silent switch while speech still plays).
  // Older iOS: a silent looping <audio> element switches the session the same way.
  let silent = null;
  function audioOn() {
    ac = Music.ctx();
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    try {
      if (!silent) {
        const n = 8000, b = new DataView(new ArrayBuffer(44 + n));
        [[0, 'RIFF'], [8, 'WAVE'], [12, 'fmt '], [36, 'data']].forEach(([o, t]) => [...t].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0))));
        b.setUint32(4, 36 + n, true); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
        b.setUint32(24, 8000, true); b.setUint32(28, 8000, true); b.setUint16(32, 1, true); b.setUint16(34, 8, true); b.setUint32(40, n, true);
        for (let i = 0; i < n; i++) b.setUint8(44 + i, 128);
        silent = new Audio(URL.createObjectURL(new Blob([b], { type: 'audio/wav' })));
        silent.loop = true; silent.setAttribute('playsinline', '');
      }
      silent.play().catch(() => {});
    } catch (e) {}
  }
  const track = () => P.musicFor(S, pid);
  const musicOn = () => { if (ac && track() !== 'off') Music.start(ac, track(), cfg.musicVol); };
  const musicOff = () => Music.stop();
  const musicOptions = cur => `<option value="off" ${cur === 'off' ? 'selected' : ''}>Off</option>` +
    Music.TRACKS.map(t => `<option value="${t.id}" ${cur === t.id ? 'selected' : ''}>${t.name} · ${t.mood} · ${t.bpm} bpm</option>`).join('');
  async function keepAwake(on) {
    try {
      if (on && 'wakeLock' in navigator && !wake) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); }
      if (!on && wake) { await wake.release(); wake = null; }
    } catch (e) { wake = null; }
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && phase !== 'intro' && phase !== 'end' && el && !el.hidden) keepAwake(true); });

  // ── Queue of unticked sets ──
  const run = () => S.activeRun;
  const cur = () => queue[q];
  const item = r => run().items[r.i];
  const set = r => item(r).sets[r.k];
  const exOf = r => P.ex(S, item(r).exerciseId);
  // Seconds per rep: the exercise's usual pace, or the user's own (saved per exercise)
  const secPerRep = x => P.repSec(S, x);
  const unitTxt = (x, st) => x.unit === 'min'
    ? (st.v ? `${fmtMin(st.v)}${st.km ? ` · ${st.km} km` : ''}` : `${st.km} km`)
    : `${st.v} reps`;
  const fmtMin = v => (v >= 1 ? `${Math.round(v * 10) / 10} min` : `${Math.round(v * 60)} s`);
  function buildQueue() {
    queue = [];
    run().items.forEach((it, i) => { if (P.ex(S, it.exerciseId)) it.sets.forEach((st, k) => { if (!st.done && (st.v > 0 || st.km > 0)) queue.push({ i, k }); }); });
  }
  const setNo = r => { const sets = item(r).sets; return `Set ${r.k + 1} of ${sets.length}`; };
  const estimate = () => P.durationSec(S, run().items, true);      // same sets as the queue: unticked, with minutes or km

  // ── Clock: phase time from timestamps so background throttling never drifts ──
  const elapsed = () => (clock ? ((clock.paused ? clock.pausedAt : now()) - clock.start - clock.off) / 1000 : 0);
  const totalSec = () => ((pausedAt || now()) - total.start - total.paused) / 1000;
  function startPhase(name, len) {
    phase = name; clock = { start: now(), off: 0, len, paused: false, pausedAt: 0 }; lastWhole = -1;
    render();
  }
  function pause() {
    if (!clock || clock.paused) return;
    clock.paused = true; clock.pausedAt = now(); pausedAt = now();
    try { speechSynthesis.cancel(); } catch (e) {}
    musicOff();
    render();
  }
  function resume() {
    if (!clock || !clock.paused) return;
    const d = now() - clock.pausedAt; clock.off += d; total.paused += d; clock.paused = false; pausedAt = 0;
    audioOn(); musicOn();
    render();
  }

  // ── Phases ──
  function prep() {
    const r = cur(), x = exOf(r);
    say(`Get ready. ${x.name}. ${unitTxt(x, set(r))}.`);
    startPhase('prep', cfg.prep);
  }
  function work() {
    const r = cur(), x = exOf(r), st = set(r);
    reps = 0; target = st.v;
    const len = x.unit === 'min' && st.v > 0 ? Math.round(st.v * 60) : 0;   // 0 → count up
    sig.go();
    startPhase('work', len);
  }
  function finishSet(skipped) {
    const r = cur(), x = exOf(r), st = set(r), t = Math.round(elapsed());
    if (!skipped) {
      if (x.unit === 'reps') st.v = Math.max(1, target);
      else if (!clock.len) st.v = Math.max(0.1, Math.round(t / 6) / 10);   // stopwatch: log the real minutes
      else if (t < clock.len - 1) st.v = Math.max(0.1, Math.round(t / 6) / 10);   // stopped early
      st.time = t;
      const res = P.logSets(S, [[r.i, r.k]]);
      if (res.ok) {
        log.push({ name: x.name, txt: unitTxt(x, st), time: t, xp: res.totalXp, kcal: res.result.totalCalories });
        res.levelUps.forEach(l => P.toast(`${l.part.name} reached level ${l.to}`, 'gold'));
      }
    } else log.push({ name: x.name, txt: 'skipped', time: t, xp: 0, kcal: 0, skipped: true });
    Store.save(S);
    q++;
    if (q >= queue.length) return end();
    const change = cur().i !== r.i, nx = exOf(cur());
    if (change) { sig.change(); say(`Rest. Next exercise: ${nx.name}, ${unitTxt(nx, set(cur()))}.`); }
    else { sig.done(); say(`Rest. Next: ${setNo(cur()).toLowerCase()}, ${unitTxt(nx, set(cur()))}.`); }
    startPhase('rest', change ? cfg.restEx : cfg.restSet);
  }
  function end() {
    phase = 'end'; clearInterval(ticker); ticker = null; pausedAt = now();
    musicOff();
    sig.done(); say('Workout complete. Well done.');
    keepAwake(false);
    App.rerender();
    render();
  }

  function tick() {
    if (!clock || clock.paused) return;
    const t = elapsed(), whole = Math.floor(t);
    updateClock();
    if (phase === 'work' && !clock.len && cfg.tempo && exOf(cur()).unit === 'reps') {   // tempo: one beep per rep, at any pace
      const n = Math.floor(t / secPerRep(exOf(cur())));
      if (n > reps) { reps = n; if (reps < target) sig.tick(); updateClock(); if (reps >= target) return finishSet(false); }
    }
    if (whole === lastWhole) return;
    lastWhole = whole;
    if (phase === 'prep' || phase === 'rest') {
      const left = clock.len - whole;
      if (left <= 3 && left > 0) sig.count();
      if (left <= 0) work();
      return;
    }
    if (phase !== 'work') return;
    const x = exOf(cur());
    if (clock.len) {                                     // timed set
      const left = clock.len - whole;
      if (clock.len >= 40 && whole === Math.floor(clock.len / 2)) { sig.half(); say('Halfway'); }
      if (left <= 3 && left > 0) sig.count();
      if (left <= 0) finishSet(false);
      return;
    }
  }

  // ── Render ──
  const R = 54, C = 2 * Math.PI * R;
  function ring(frac, color) {
    return `<svg class="c-ring" viewBox="0 0 128 128"><circle cx="64" cy="64" r="${R}" fill="none" stroke="var(--line)" stroke-width="10"/>
      <circle id="c-arc" cx="64" cy="64" r="${R}" fill="none" stroke="${color}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${C * frac} ${C}" style="opacity:${frac > 0.005 ? 1 : 0}" transform="rotate(-90 64 64)"/></svg>`;
  }
  function clockState() {
    const t = elapsed(), x = cur() && exOf(cur());
    if (phase === 'prep' || phase === 'rest') { const left = Math.max(0, Math.ceil(clock.len - t)); return { big: phase === 'prep' ? String(left) : P.mmss(left), frac: left / clock.len, sub: '' }; }
    if (phase === 'work' && clock.len) { const left = Math.max(0, Math.ceil(clock.len - t)); return { big: P.mmss(left), frac: left / clock.len, sub: 'left' }; }
    if (phase === 'work' && x.unit === 'reps' && cfg.tempo) return { big: String(Math.min(reps, target)), frac: target ? Math.min(1, reps / target) : 0, sub: `of ${target} reps · ${P.mmss(Math.floor(t))}` };
    return { big: P.mmss(Math.floor(t)), frac: (t % 60) / 60, sub: x && x.unit === 'reps' ? `${target} reps` : 'stopwatch' };
  }
  function updateClock() {
    if (!clock) return;
    const c = clockState(), big = $('c-big'), sub = $('c-sub'), arc = $('c-arc'), tot = $('c-total');
    if (big) big.textContent = c.big;
    if (sub) sub.textContent = c.sub;
    if (arc) { arc.setAttribute('stroke-dasharray', `${C * c.frac} ${C}`); arc.style.opacity = c.frac > 0.005 ? 1 : 0; }
    if (tot) tot.textContent = P.mmss(Math.floor(totalSec()));
  }
  const pic = x => { const m = P.media(x.id); return m ? `<img src="${m.gif}" alt="">` : `<span class="ph">${esc(x.name[0])}</span>`; };
  const stepper = (key, label, step) => `<div class="c-step"><span>${label}</span><button data-c="cfg-dec" data-key="${key}" data-step="${step}" aria-label="Less">−</button><b class="mono">${cfg[key]}s</b><button data-c="cfg-inc" data-key="${key}" data-step="${step}" aria-label="More">+</button></div>`;
  const volStepper = () => `<div class="c-step"><span>Music volume</span><button data-c="vol-dec" aria-label="Quieter">−</button><b class="mono">${Math.round(cfg.musicVol * 100)}%</b><button data-c="vol-inc" aria-label="Louder">+</button></div>`;
  const toggle = (key, label) => `<button class="chip" data-c="cfg-toggle" data-key="${key}" aria-pressed="${!!cfg[key]}">${label}</button>`;

  function render() {
    if (!el) return;
    const head = `<div class="c-head"><span class="eyebrow">${phase === 'intro' ? 'Guided workout' : phase === 'end' ? 'Finished' : `Set ${Math.min(q + 1, queue.length)} / ${queue.length}`}</span>
      ${phase !== 'intro' && phase !== 'end' ? `<span class="mono" id="c-total">${P.mmss(Math.floor(totalSec()))}</span>` : ''}
      ${phase !== 'intro' && phase !== 'end' && track() !== 'off' ? `<button class="x" data-c="music-toggle" aria-pressed="${!!Music.playing}" aria-label="${Music.playing ? 'Mute music' : 'Play music'}" title="Music">${Music.playing ? '♪' : '♪̸'}</button>` : ''}
      <button class="x" data-c="close" aria-label="Close">×</button></div>
      ${phase !== 'intro' && phase !== 'end' ? `<span class="meter"><i style="width:${q / queue.length * 100}%;background:var(--plum)"></i></span>` : ''}`;
    let body = '';
    if (phase === 'intro') {
      const groups = [];
      queue.forEach(r => { const g = groups[groups.length - 1]; if (g && g.i === r.i) g.sets.push(set(r)); else groups.push({ i: r.i, x: exOf(r), sets: [set(r)] }); });
      body = `<h1>Today, step by step</h1>
        <span class="muted">${queue.length} sets · about ${Math.round(estimate() / 60)} min with rests</span>
        <div class="c-list">${groups.map(g => `<div class="c-row">${pic(g.x)}<span><b>${esc(g.x.name)}</b><small class="muted">${g.sets.map(st => unitTxt(g.x, st)).join(' · ')}${g.x.unit === 'reps' && cfg.tempo ? ` · ${secPerRep(g.x)} s/rep` : ''}</small></span></div>`).join('')}</div>
        <div class="panel c-cfg">${stepper('restSet', 'Rest between sets', 15)}${stepper('restEx', 'Rest between exercises', 15)}${stepper('prep', 'Get ready', 5)}
          <div class="chips">${toggle('tempo', 'Rep tempo')}${toggle('sound', 'Beeps')}${toggle('voice', 'Voice')}</div>
          <label class="c-music"><span>Music${pid ? ' for this program' : ''}</span><span class="c-musicrow"><select id="c-music" class="field">${musicOptions(track())}</select>${track() !== 'off' ? `<button class="btn btn--line" data-c="music-preview" aria-pressed="${Music.playing === track()}">${Music.playing === track() ? '■ Stop' : '▶ Listen'}</button>` : ''}</span></label>
          ${track() !== 'off' ? volStepper() : ''}
          <span class="muted" style="font-size:12px">Rep tempo beeps once per rep at the exercise's usual pace and finishes the set at the target. Without it a stopwatch runs and you tap Done.</span></div>
        <button class="btn btn--plum c-main" data-c="go">Start</button>`;
    } else if (phase === 'end') {
      const done = log.filter(l => !l.skipped);
      body = `<h1>Well done!</h1>
        <div class="tiles c-tiles"><div><span class="eyebrow">Time</span><span class="big">${P.mmss(Math.floor(totalSec()))}</span></div><div><span class="eyebrow">Sets</span><span class="big">${done.length}</span></div>
          <div><span class="eyebrow">XP</span><span class="big">+${done.reduce((a, l) => a + l.xp, 0)}</span></div><div><span class="eyebrow">kcal</span><span class="big">${done.reduce((a, l) => a + l.kcal, 0)}</span></div></div>
        <div class="panel">${log.map(l => `<div class="trow"><span>${esc(l.name)}</span><span class="mono muted">${l.txt}</span><span class="mono">${P.mmss(l.time)}</span></div>`).join('') || '<span class="muted">No sets done.</span>'}</div>
        <button class="btn btn--plum c-main" data-c="close">Close</button>`;
    } else {
      const r = cur(), x = exOf(r), st = set(r), c = clockState();
      const resting = phase === 'rest', change = resting && q > 0 && queue[q - 1].i !== r.i;
      const color = resting ? 'var(--good)' : phase === 'prep' ? 'var(--decay)' : 'var(--plum)';
      const label = phase === 'prep' ? 'Get ready' : resting ? (change ? 'Rest · next exercise' : 'Rest') : x.unit === 'reps' ? (cfg.tempo ? 'Follow the beat' : 'Go!') : 'Go!';
      body = `<div class="c-stage ${resting ? 'is-rest' : ''} ${change ? 'is-change' : ''}">
          <span class="c-label" style="color:${color}">${label}</span>
          <div class="c-clock">${ring(c.frac, color)}<div><b id="c-big">${c.big}</b><small id="c-sub" class="muted">${c.sub}</small></div></div>
          <div class="c-ex">${pic(x)}<div><span class="eyebrow">${resting ? 'Up next · ' : ''}${setNo(r)}</span><h2>${esc(x.name)}</h2>
            ${phase === 'work' && x.unit === 'reps' ? `<div class="c-target"><button data-c="t-dec" aria-label="Fewer reps">−</button><b class="mono">${target} reps</b><button data-c="t-inc" aria-label="More reps">+</button></div>
            ${cfg.tempo ? `<div class="c-target c-pace"><button data-c="p-dec" aria-label="Faster">−</button><span class="mono">${secPerRep(x)} s / rep</span><button data-c="p-inc" aria-label="Slower">+</button></div>` : ''}` : `<span class="mono">${unitTxt(x, st)}</span>`}</div></div>
        </div>
        <div class="c-ctl">
          ${resting ? `<button class="btn btn--line" data-c="rest-dec">−15s</button><button class="btn btn--line" data-c="rest-inc">+15s</button><button class="btn btn--plum" data-c="skip">Start now</button>`
            : phase === 'prep' ? `<button class="btn btn--line" data-c="${clock.paused ? 'resume' : 'pause'}">${clock.paused ? 'Resume' : 'Pause'}</button><button class="btn btn--plum" data-c="skip">Start now</button>`
            : `<button class="btn btn--line" data-c="${clock.paused ? 'resume' : 'pause'}">${clock.paused ? 'Resume' : 'Pause'}</button><button class="btn btn--line" data-c="skip-set">Skip</button><button class="btn btn--plum" data-c="done">Done ✓</button>`}
        </div>
        ${clock.paused ? '<span class="c-paused">Paused</span>' : ''}`;
    }
    el.innerHTML = `<div class="c-wrap">${head}${body}</div>`;
  }

  // ── Controls ──
  function onClick(e) {
    const b = e.target.closest('[data-c]');
    if (!b) return;
    const a = b.dataset.c, key = b.dataset.key;
    if (a === 'cfg-inc' || a === 'cfg-dec') { cfg[key] = Math.max(key === 'prep' ? 0 : 5, Math.min(300, cfg[key] + (a === 'cfg-inc' ? 1 : -1) * +b.dataset.step)); Store.save(S); return render(); }
    if (a === 'cfg-toggle') { cfg[key] = !cfg[key]; Store.save(S); return render(); }
    if (a === 'vol-inc' || a === 'vol-dec') {
      cfg.musicVol = Math.max(0.05, Math.min(1, Math.round((cfg.musicVol + (a === 'vol-inc' ? 0.05 : -0.05)) * 100) / 100));
      Music.setVolume(cfg.musicVol); Store.save(S); return render();
    }
    if (a === 'music-preview') { Music.playing === track() ? Music.stop() : (audioOn(), Music.preview(track(), cfg.musicVol)); return render(); }
    if (a === 'music-toggle') { Music.playing ? musicOff() : (audioOn(), musicOn()); return render(); }
    if (a === 'go') return go();
    if (a === 'close') return close();
    if (a === 'pause') return pause();
    if (a === 'resume') return resume();
    if (a === 'skip') { if (phase === 'prep' || phase === 'rest') work(); return; }
    if (a === 'done') { if (clock.paused) resume(); return finishSet(false); }
    if (a === 'skip-set') return finishSet(true);
    if (a === 'rest-inc' || a === 'rest-dec') { clock.len = Math.max(Math.ceil(elapsed()) + 1, clock.len + (a === 'rest-inc' ? 15 : -15)); lastWhole = -1; return updateClock(); }
    if (a === 'p-inc' || a === 'p-dec') {
      const x = exOf(cur()), v = Math.max(1, Math.min(10, secPerRep(x) + (a === 'p-inc' ? 0.5 : -0.5)));
      cfg.pace = { ...(cfg.pace || {}), [x.id]: v };
      if (clock && !clock.paused) clock.start = now() - clock.off - reps * v * 1000;   // keep the rep count, continue at the new pace
      Store.save(S); return render();
    }
    if (a === 't-inc' || a === 't-dec') { target = Math.max(1, target + (a === 't-inc' ? 1 : -1)); render(); }
  }

  function onChange(e) {
    if (e.target.id !== 'c-music') return;
    P.setMusicFor(S, pid, e.target.value); cfg = settings();
    if (Music.playing) { Music.stop(); if (track() !== 'off') Music.preview(track(), cfg.musicVol); }   // keep listening, to the new pick
    Store.save(S); render();
  }

  function go() {
    audioOn(); musicOn();
    keepAwake(true);
    total = { start: now(), paused: 0 }; pausedAt = 0; q = 0; log = [];
    clearInterval(ticker); ticker = setInterval(tick, 100);
    if (cfg.prep) prep(); else work();
  }

  function open(state, programId) {
    S = state; cfg = settings();
    const ids = (S.activeRun && S.activeRun.programIds) || [];
    pid = programId || ids[ids.length - 1] || null;
    buildQueue();
    if (!queue.length) return P.toast('Nothing left to do today. Add exercises first.', 'info');
    el = $('coach');
    if (!el.dataset.bound) { el.addEventListener('click', onClick); el.addEventListener('change', onChange); el.dataset.bound = '1'; }
    phase = 'intro'; clock = null;
    el.hidden = false; document.body.classList.add('coaching');
    render();
  }

  function close() {
    const active = phase !== 'intro' && phase !== 'end';
    const finish = () => {
      clearInterval(ticker); ticker = null; clock = null; phase = 'intro';
      try { speechSynthesis.cancel(); } catch (e) {}
      musicOff(); if (silent) silent.pause();
      keepAwake(false);
      el.hidden = true; document.body.classList.remove('coaching');
      App.rerender();
    };
    if (active) { pause(); P.confirmDialog('<strong>Stop the guided workout?</strong><p>Sets you finished stay logged.</p>', finish); }
    else finish();
  }

  return { open, close, get phase() { return phase; } };
})();
