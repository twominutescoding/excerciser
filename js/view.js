// ── view.js ── Atlas UI: renders state into the page; all actions live in app.js ──
(() => {
  const $ = id => document.getElementById(id);
  const e = P.esc;
  let acctOpen = false;
  const pressed = on => `aria-pressed="${on}"`;
  const pic = (x, cls = '') => { const m = P.media(x.id); return m ? `<img src="${m.gif}" alt="" loading="lazy">` : `<span class="ph">${e(x.name[0])}</span>`; };
  const heat = v => `color-mix(in srgb, var(--hot) ${Math.round(Math.min(1, v / 10) * 100)}%, var(--cool))`;

  // ── Body figure: anatomical muscle paths for the LEFT half, x relative to the centre line ──
  // Each path is drawn twice: translated to the figure centre, and mirrored with scale(-1 1).
  const OUTLINE = 'M0 42 L-7 42 C-8 47 -9 50 -12 53 C-22 56 -32 57 -40 62 C-48 67 -52 78 -53 88 C-55 100 -57 112 -58 122 '
    + 'C-59 134 -60 146 -61 158 C-62 166 -63 172 -62 180 C-61 187 -55 189 -53 183 C-52 176 -52 168 -51 160 C-49 148 -46 136 -44 124 '
    + 'C-43 114 -41 104 -38 96 C-37 108 -35 120 -32 134 C-31 144 -33 152 -35 160 C-37 176 -36 200 -32 226 C-31 236 -30 244 -30 252 '
    + 'C-31 264 -32 278 -28 296 C-27 304 -25 310 -25 316 C-27 322 -20 325 -12 322 C-10 318 -11 312 -12 306 C-13 290 -14 270 -12 254 '
    + 'C-11 240 -9 226 -6 206 C-4 192 -2 184 0 182 Z';
  const FRONT = [
    ['shoulders', 'M-25 59 C-36 57 -47 63 -49 75 C-50 83 -49 90 -46 96 C-42 87 -36 77 -29 70 C-26 66 -25 62 -25 59 Z'],
    ['chest', 'M-2 61 C-10 58 -20 59 -26 64 C-31 72 -33 82 -31 90 C-23 96 -12 97 -2 93 Z'],
    ['biceps', 'M-40 96 C-47 97 -53 106 -55 117 C-54 124 -49 127 -46 124 C-43 116 -41 106 -40 96 Z'],
    ['abs', 'M-2 99 L-12 99 C-13 104 -13 108 -12 112 L-2 112 Z'],
    ['abs', 'M-2 115 L-12 115 C-13 120 -13 124 -12 128 L-2 128 Z'],
    ['abs', 'M-2 131 L-12 131 C-13 137 -12 142 -10 147 C-7 150 -4 152 -2 152 Z'],
    ['abs', 'M-15 98 C-22 98 -27 96 -30 96 C-31 110 -31 124 -30 136 C-27 144 -22 150 -16 152 C-15 134 -15 116 -15 98 Z'],
    ['quads', 'M-31 168 C-35 184 -35 208 -30 232 C-28 242 -24 248 -18 248 C-12 244 -8 236 -7 222 C-7 206 -10 188 -16 174 C-21 168 -27 165 -31 168 Z'],
    ['calves', 'M-28 257 C-32 270 -31 284 -27 296 C-24 300 -19 298 -17 290 C-15 278 -15 266 -17 258 C-20 254 -25 254 -28 257 Z'],
  ];
  const BACK = [
    ['back', 'M0 44 L-7 44 C-10 52 -18 56 -28 60 C-20 66 -10 74 0 86 Z'],
    ['shoulders', 'M-29 61 C-38 59 -47 64 -49 76 C-50 84 -49 91 -46 96 C-42 86 -37 75 -31 68 Z'],
    ['back', 'M-2 89 C-10 80 -20 70 -31 68 C-35 82 -36 100 -32 117 C-26 129 -16 136 -2 138 Z'],
    ['back', 'M-2 141 C-12 140 -22 136 -29 130 C-31 140 -31 148 -30 153 L-2 153 Z'],
    ['triceps', 'M-42 96 C-49 98 -55 108 -56 119 C-54 125 -49 127 -46 123 C-43 113 -41 104 -42 96 Z'],
    ['glutes', 'M-2 157 C-12 153 -26 153 -33 161 C-37 172 -34 186 -24 190 C-14 192 -6 188 -2 182 Z'],
    ['hamstrings', 'M-31 195 C-34 208 -33 224 -29 240 C-26 248 -20 250 -16 246 C-12 236 -9 222 -9 207 C-10 199 -14 193 -21 193 C-25 193 -29 193 -31 195 Z'],
    ['calves', 'M-28 256 C-33 266 -32 281 -27 293 C-24 297 -20 297 -18 291 C-15 281 -14 267 -17 257 C-20 253 -25 253 -28 256 Z'],
  ];

  // One figure centred at x = c; muscle(id, i) returns the extra attributes + inner markup for each muscle path
  const sides = c => [`translate(${c} 0)`, `translate(${c} 0) scale(-1 1)`];
  const figure = (list, c, muscle) => `<ellipse class="n" cx="${c}" cy="25" rx="13" ry="16"/>`
    + sides(c).map(t => `<path class="n" d="${OUTLINE}" transform="${t}"/>`).join('')
    + list.flatMap(([id, d], i) => { const [attrs, inner = ''] = muscle(id, i); return sides(c).map(t => `<path ${attrs} d="${d}" transform="${t}">${inner}</path>`); }).join('');

  function bodyMap(ctx, opts = {}) {
    const ps = Object.fromEntries(P.parts(ctx.S).map(p => [p.id, p]));
    const hit = P.todayStats(ctx.S).muscles;
    const muscle = id => {
      const p = ps[id];
      const cls = ['m', p.willDecay ? 'risk' : '', hit[id] > 0 ? 'hit' : '', ctx.focusPart === id ? 'sel' : ''].join(' ');
      return [`class="${cls}" style="fill:${heat(p.value)}" data-action="part" data-part="${id}"`, `<title>${p.name} · Lv ${p.level}</title>`];
    };
    const bodyFigure = (list, c) => figure(list, c, muscle);
    return `<svg viewBox="0 0 300 336" role="img" aria-label="Body map coloured by muscle level">
      ${bodyFigure(FRONT, 75)}${bodyFigure(BACK, 225)}
      ${(([a, t]) => `<path ${a} transform="translate(150 22) scale(1.25)" d="M0 6C-3-2-16-2-16 8c0 8 10 14 16 20 6-6 16-12 16-20 0-10-13-10-16-2Z">${t}</path>`)(muscle('cardio'))}
      <text class="map-cap" x="150" y="70" text-anchor="middle">CARDIO</text>
      <text class="map-cap" x="75" y="334" text-anchor="middle">FRONT</text><text class="map-cap" x="225" y="334" text-anchor="middle">BACK</text>
    </svg>`;
  }

  const gauge = (val, color, label, txt) => {
    const r = 17, C = 2 * Math.PI * r;
    return `<span class="gauge"><svg viewBox="0 0 42 42"><circle cx="21" cy="21" r="${r}" fill="none" stroke="var(--line)" stroke-width="4"/><circle cx="21" cy="21" r="${r}" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${C * val / 100} ${C}" transform="rotate(-90 21 21)"/><text x="21" y="25" text-anchor="middle">${txt}</text></svg>${label}</span>`;
  };

  function top(ctx) {
    const h = P.header(ctx.S);
    $('top').innerHTML = `
      <button class="avatar" id="avatar" aria-label="Account" aria-expanded="${acctOpen}">${e(h.name[0] || '?').toUpperCase()}</button>
      <div class="who"><b>${e(h.name)}</b><span class="muted" style="font-size:13px">Level ${h.level} · ${h.streak ? `${h.streak}-day streak` : 'no streak'} · ${h.todayCal} kcal today</span></div>
      <div class="gauges">${gauge(h.hp, 'var(--bad)', 'HP', h.hp)}${gauge(h.form, 'var(--good)', 'Form', h.form)}</div>
      <div class="acct" ${acctOpen ? '' : 'hidden'}><span class="muted" style="padding:12px 18px 4px;font-size:13px">${e(App.ctx.user?.email || '')}</span><button data-action="profile-open">Profile &amp; body</button><button data-action="logout">Sign out</button></div>`;
  }

  // ── Daily energy: one bar split into active (steps + exercises) and resting ──
  function energyCard(g) {
    if (g.total == null) return `<div class="energy-row"><div><span class="big" style="color:var(--plum)">${g.active}</span><small>active kcal</small></div></div>
      <span class="muted" style="font-size:13px">Add height, age and sex in Profile, or the total from your watch, to see the whole day.</span>`;
    const pa = g.total ? Math.min(100, g.active / g.total * 100) : 0;
    const n = v => v.toLocaleString('en-GB');
    const parts = [g.steps && `${n(g.steps)} steps${g.inWorkouts ? ` (${n(g.inWorkouts)} in workouts)` : ''} ${g.stepsKcal}`, g.exercise && `exercises ${g.exercise}`].filter(Boolean).join(' · ');
    return `<div class="energy-row">
        <div><span class="big">${g.total}</span><small>total kcal</small></div>
        <div><span class="big" style="color:var(--plum)">${g.active}</span><small>active</small></div>
        <div><span class="big" style="color:var(--mute)">${g.resting}</span><small>resting</small></div>
      </div>
      <span class="meter energy-bar"><i style="width:${pa}%;background:var(--plum)"></i><i style="width:${100 - pa}%;background:var(--line)"></i></span>
      <span class="muted" style="font-size:13px">${parts || 'No steps or exercises yet'}${g.watch ? ' · total from watch' : g.isToday ? ` · resting so far (BMR ${g.bmr}/day)` : ' · resting = BMR'}</span>`;
  }
  // ── Heart: its own segment. Cardio level (XP) + cardio minutes over the last 7 days vs WHO 150 ──
  function heartPanel(S) {
    const p = P.parts(S).find(x => x.heart), wk = P.cardioWeek(S), pct = Math.min(100, wk.total / wk.target * 100);
    const max = Math.max(30, ...wk.days.map(d => d.min));
    return `<div class="panel heart">
      <div class="spread"><span class="eyebrow">Heart</span><span class="mono muted">last 7 days</span></div>
      <div class="heart-row">
        <button class="heart-lv" data-action="part" data-part="cardio" aria-label="Cardio level ${p.level}"><svg viewBox="-18 -4 36 34"><path d="M0 6C-3-2-16-2-16 8c0 8 10 14 16 20 6-6 16-12 16-20 0-10-13-10-16-2Z" fill="${heat(p.value)}" stroke="${p.willDecay ? 'var(--decay)' : 'none'}" stroke-width="2" stroke-dasharray="${p.willDecay ? '3 2' : ''}"/></svg>
          <span><b>Cardio Lv ${p.level}</b><small class="muted">${p.into}/${p.needed} XP</small></span></button>
        <div class="heart-min"><span><span class="big">${wk.total}</span> <span class="muted">/ ${wk.target} min</span></span>
          <span class="meter"><i style="width:${pct}%;background:var(--bad)"></i></span>
          <span class="heart-days">${wk.days.map(d => `<i title="${P.fmtDate(d.date)}: ${d.min} min${d.watch ? ' (watch)' : ''}" style="height:${Math.max(2, d.min / max * 100)}%;${d.watch ? 'background:var(--plum)' : ''}"></i>`).join('')}</span></div>
      </div>
      <span class="muted" style="font-size:12px">Cardio minutes: cardio and HIIT time, vigorous minutes count double (WHO: 150 a week). They make up 40% of Form.</span>
    </div>`;
  }

  function energyPanel(S) {
    return `<div class="panel energy">
      <div class="spread"><span class="eyebrow">Burned today</span><button class="btn btn--soft" data-action="watch-open" style="padding:6px 12px">Watch data</button></div>
      ${energyCard(P.dayEnergy(S))}
    </div>`;
  }

  // ── Body tab ──
  function body(ctx) {
    const S = ctx.S, ps = P.parts(S);
    const f = ctx.focusPart && ps.find(p => p.id === ctx.focusPart);
    const risk = ps.filter(p => p.willDecay).length;
    const ts = P.todayStats(S);
    return `
      <section class="sec" style="margin-top:12px">
        ${ts.all ? `<button class="panel todaybar" data-action="tab" data-tab="today">
          <span><span class="eyebrow" style="color:var(--plum)">Today's workout</span><b>${ts.done}/${ts.all} sets · +${ts.xp} XP</b></span>
          <span class="meter"><i style="width:${ts.done / ts.all * 100}%;background:var(--plum)"></i></span><span class="mono">Open →</span></button>` : ''}
        ${energyPanel(S)}
        ${heartPanel(S)}
        ${P.body(S).weight ? '' : `<button class="panel nudge" data-action="profile-open"><b>Set your weight for real calories</b><span class="muted">Calories are estimated for ${DATA.REF_WEIGHT} kg until you add yours in Profile.</span></button>`}
        <div class="panel map">${bodyMap(ctx)}
          <div class="legend" style="margin-top:8px"><span>Lv 0</span><span class="ramp"></span><span>Lv 10</span><span class="dash" style="margin-left:8px"></span><span>${risk} fading</span><span class="hitkey" style="margin-left:8px"></span><span>trained today</span></div>
        </div>
        ${f ? muscleCard(ctx, f) : `<div class="panel"><span class="muted">Tap a muscle to see its level, what it needs today and the best exercises for it, then add them to today's workout with one tap.</span></div>`}
      </section>

      <section class="sec">
        <div class="spread"><h2>All muscles</h2><span class="eyebrow">Striped = lost tomorrow</span></div>
        <div class="panel plist">${ps.filter(p => !p.heart).map(p => `
          <button class="prow" data-action="part" data-part="${p.id}" title="${p.willDecay ? `Minimum ${p.minXp} XP today to prevent decay tomorrow` : ''}">
            <span><span class="dot" style="background:${heat(p.value)}"></span>${p.name}</span>
            <span class="lv">${p.level}</span>
            <span class="meter"><i style="width:${p.pct}%;background:var(--plum)"></i><i class="decay" style="left:${p.decayLeft}%;width:${p.decayPct}%"></i></span>
            <span class="mono muted" style="text-align:right">${p.into}/${p.needed}</span>
          </button>`).join('')}</div>
      </section>

      <section class="sec">
        <h2>Habits</h2>
        <div class="vitals">
          <button class="habit" data-action="life" data-type="alcohol"><b>Had alcohol</b><small>−${DATA.HEALTH_ALCOHOL_PENALTY} HP</small></button>
          <button class="habit" data-action="life" data-type="sweets"><b>Had sweets</b><small>−${DATA.HEALTH_SWEETS_PENALTY} HP</small></button>
        </div>
        <p class="muted" style="margin:0;font-size:13px">Logged once per day. HP scales the XP you earn and recovers ${DATA.HEALTH_RECOVERY_PER_DAY} per clean day.</p>
      </section>`;
  }

  function muscleCard(ctx, p) {
    const q = P.quests(ctx.S).find(q => q.bodyPartId === p.id);
    const ex = P.exercises(ctx.S).filter(x => (x.muscles[p.id] || 0) >= 0.25).sort((a, b) => b.muscles[p.id] - a.muscles[p.id]).slice(0, 6);
    const run = ctx.S.activeRun, inToday = new Set(run ? run.items.map(it => it.exerciseId) : []);
    const got = P.todayStats(ctx.S).muscles[p.id] || 0;
    const rp = P.ready(ctx.S).find(r => r.part === p.id && r.group === 'part'), rb = P.ready(ctx.S).find(r => r.part === p.id && r.group === 'bare');
    return `<div class="panel muscle">
      <div class="muscle-head"><div><span class="eyebrow">${p.daysSince === null ? 'Never trained' : p.daysSince === 0 ? 'Trained today' : `Last trained ${p.daysSince} d ago`}</span><h2>${p.name}</h2></div><span class="lvl"><small>Lv</small>${p.level}</span></div>
      <div class="meter" style="height:10px"><i style="width:${p.pct}%;background:var(--plum)"></i><i class="decay" style="left:${p.decayLeft}%;width:${p.decayPct}%"></i></div>
      <div class="spread"><span class="mono muted">${p.into} / ${p.needed} XP</span>${p.willDecay ? `<span class="warn">Earn ${p.minXp} XP today to stop the fade</span>` : '<span class="mono" style="color:var(--good)">Safe today</span>'}</div>
      ${got ? `<span class="mono" style="color:var(--good)">+${got} XP from today's workout</span>` : ''}
      ${q ? `<div class="spread" style="background:var(--plum-soft);border-radius:12px;padding:8px 12px"><span><b>${e(q.name)}</b> <span class="muted">quest</span></span><span class="mono">${q.progress}/${q.targetXp}</span></div>` : ''}
      <div class="spread"><span class="eyebrow">Best for ${p.name.toLowerCase()}</span><span class="eyebrow">✓ = in today</span></div>
      <div class="mini-ex">${ex.map(x => `<button class="tile ${inToday.has(x.id) ? 'in' : ''}" data-action="info" data-id="${x.id}">${pic(x)}<span>${e(x.name)}<br><span class="muted mono" style="font-size:11px;padding:0">${Math.round(x.muscles[p.id] * 100)}%</span></span></button>`).join('')}</div>
      <button class="btn btn--plum" data-action="train-part" data-part="${p.id}">Choose ${p.name.toLowerCase()} exercises for today</button>
      ${rp ? `<button class="btn btn--line" data-action="prog-add" data-id="${rp.id}">Or add “${e(rp.name)}” · ~${P.programStats(ctx.S, rp).min} min · ${P.programStats(ctx.S, rp).cal} kcal</button>` : ''}
      ${rb ? `<button class="btn btn--line" data-action="prog-add" data-id="${rb.id}">Or “${e(rb.name)}” · ~${P.programStats(ctx.S, rb).min} min · ${P.programStats(ctx.S, rb).cal} kcal, floor and wall only</button>` : ''}
    </div>`;
  }

  // ── Workout tab: today's workout on top, programs (templates) below ──
  const unitShort = u => ({ reps: 'reps', min: 'min', km: 'km' }[u] || u);
  function today(ctx) { return `<section class="sec" style="margin-top:12px" id="plan"></section>`; }

  function plan(ctx, o = {}) {
    const S = ctx.S, ts = P.todayStats(S);
    $('count').hidden = !(ts.all - ts.done); $('count').textContent = ts.all - ts.done;
    const box = $('plan');
    if (!box) return;
    const editing = ctx.prog.mode === 'edit' && curProg(ctx);
    if (o.keepInputs) {
      const s = box.querySelector('.sum');
      if (s) s.outerHTML = editing ? progSum(P.programStats(S, curProg(ctx))) : todaySum(ts);
      return;
    }
    box.innerHTML = editing ? progEdit(ctx) : todayView(ctx) + progList(ctx) + readyList(S);
  }
  const curProg = ctx => ctx.S.programs.find(p => p.id === ctx.prog.id);
  const progSum = st => `<div class="sum"><div><span class="eyebrow">Full program · ${st.sets} sets</span><div class="big">~${st.min} min</div></div><div><span class="eyebrow">+${st.xp} XP</span><div class="big">${st.cal} kcal</div></div></div>`;
  const todaySum = ts => `<div class="sum"><div><span class="eyebrow">Earned today</span><div class="big">+${ts.xp} XP</div></div><div><span class="eyebrow">Still planned</span><div class="big">+${ts.left} XP</div></div></div>`;
  const muscleChips = ts => {
    const list = Object.entries(ts.muscles).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
    return list.length ? `<div class="chips">${list.map(([k, v]) => `<button class="chip" data-action="goto-part" data-part="${k}">${P.part(k).name} <b>+${v}</b></button>`).join('')}</div>` : '';
  };

  function todayView(ctx) {
    const S = ctx.S, run = S.activeRun, ts = P.todayStats(S);
    const progs = run.programIds.map(id => P.program(S, id)).filter(Boolean);
    const one = progs.length === 1 && !progs[0].ready ? progs[0] : null;
    return `
      <div class="spread"><div><span class="eyebrow">${P.fmtDate(run.date)}${progs.length ? ' · ' + progs.map(p => e(p.name)).join(' + ') : ''}</span><h1>Today</h1></div>
        ${ts.all ? `<span class="mono muted">${ts.done}/${ts.all} sets</span>` : ''}</div>
      ${ts.all ? `<div class="meter"><i style="width:${ts.done / ts.all * 100}%;background:var(--plum)"></i></div>` : ''}
      <span class="muted" style="font-size:13px">${ts.all ? 'Every ✓ logs that set straight away: XP, quests and the body map update as you go. Untick to undo.' : 'Nothing planned yet. Add a program below, pick exercises, or tap a muscle on the body map and choose “Train this”.'}</span>
      ${ts.all > ts.done ? `<button class="btn btn--plum coach-go" data-action="coach-open">▶ Start guided workout<small>~${ts.minLeft} min · ${ts.calLeft} kcal · timer, rests and cues for the ${ts.all - ts.done} sets left</small></button>` : ''}
      ${muscleChips(ts)}
      <div class="list">${run.items.map((it, i) => {
        const x = P.ex(S, it.exerciseId);
        if (!x) return '';
        const all = it.sets.length && it.sets.every(s => s.done);
        const nd = it.sets.filter(s => s.done).length;
        return `<div class="panel item ${all ? 'complete' : ''}">
          <div class="item-head">
            <button class="thumbbtn" data-action="info" data-id="${x.id}" aria-label="How to do ${e(x.name)}">${pic(x)}</button>
            <div style="min-width:0"><b>${e(x.name)}</b><small class="muted" style="display:block;font-size:12px">${nd}/${it.sets.length} sets · ${P.sumSets(it.sets)} ${unitShort(x.unit)} done</small></div>
            <span class="row" style="gap:0;flex-wrap:nowrap"><button class="btn btn--sm ${all ? 'btn--plum' : 'btn--soft'}" data-action="ex-done" data-idx="${i}">${all ? 'Done ✓' : 'All ✓'}</button><button class="x" data-action="item-del" data-idx="${i}" aria-label="Remove ${e(x.name)}">×</button></span>
          </div>
          <div class="sets">${setsEditor(S, it, i, true)}</div>
        </div>`;
      }).join('')}</div>
      <button class="btn btn--soft" data-action="pick-open" data-target="run" style="padding:12px">+ Add exercises</button>
      ${ts.all ? todaySum(ts) : ''}
      ${ts.all ? `<div class="row">
        ${one ? `<button class="btn btn--line" style="flex:1" data-action="today-update" data-id="${one.id}">Save sets to “${e(one.name)}”</button>` : ''}
        <button class="btn btn--line" style="flex:1" data-action="today-save">Save as new program</button>
        ${ts.all > ts.done ? `<button class="btn btn--line" style="flex:1" data-action="today-clear">Remove unticked</button>` : ''}</div>` : ''}`;
  }

  function progList(ctx) {
    const S = ctx.S;
    return `
      <div class="spread" style="margin-top:18px"><h2>Programs</h2><span class="row" style="gap:6px"><button class="btn btn--line btn--sm" data-action="music-open" title="Listen to the workout music">♪ Music</button><button class="btn btn--plum btn--sm" data-action="prog-new">+ New program</button></span></div>
      <span class="muted" style="font-size:13px">Templates with planned sets. “Add to today” copies them into today's workout.</span>
      ${S.programs.map(p => progCard(S, p)).join('') || `<div class="panel"><span class="muted">No programs yet. Create one, e.g. "Monday", add exercises and plan the sets.</span></div>`}`;
  }

  function progCard(S, p) {
    const st = P.programStats(S, p), run = S.activeRun;
    const added = run.programIds.includes(p.id);
    const meta = p.ready
      ? `${p.style} · ~${st.min} min · ${st.cal} kcal · ~${st.xp} XP${p.items.some(it => (P.ex(S, it.exerciseId) || {}).type === 'weights') ? ' · dumbbells' : ''}`
      : `~${st.min} min · ${st.cal} kcal · ${p.items.length} exercises · ${st.sets} sets · ~${st.xp} XP · ${p.lastDone ? 'last done ' + P.fmtDate(p.lastDone) : 'not done yet'}`;
    return `<article class="panel prog">
      <div class="spread" style="align-items:start"><div style="min-width:0"><h2>${e(p.name)}</h2>
        <span class="muted" style="font-size:13px">${meta}</span></div>
        ${p.ready ? '' : `<button class="x" data-action="prog-edit" data-id="${p.id}" aria-label="Edit ${e(p.name)}" title="Edit">✎</button>`}</div>
      <div class="strip">${p.items.slice(0, 6).map(it => { const x = P.ex(S, it.exerciseId); return x ? pic(x) : ''; }).join('')}${p.items.length > 6 ? `<span class="more">+${p.items.length - 6}</span>` : ''}</div>
      <div class="row" style="gap:6px"><button class="chip" data-action="music-open" data-id="${p.id}" title="Listen and choose the music for this program">♪ ${e(Music.name(P.musicFor(S, p.id)))}</button></div>
      ${st.trains.length ? `<span class="muted" style="font-size:13px">Trains ${st.trains.map(f => f.fading ? `<span class="warn">${f.name}</span>` : f.name).join(', ')}</span>` : ''}
      <div class="row"><button class="btn btn--plum" data-action="coach-open" data-id="${p.id}" title="Add to today (if needed) and start the guided workout">▶ Start</button><button class="btn ${added ? 'btn--soft' : 'btn--line'}" style="flex:1" data-action="prog-add" data-id="${p.id}">${added ? 'In today ✓ · add again' : 'Add to today'}</button>
        <button class="btn btn--line" data-action="prog-dup" data-id="${p.id}" title="Make a new program from this one and change it">Copy</button></div>
    </article>`;
  }

  // Ready-made programs: calorie burners open, 10-minute muscle sessions folded
  function readyList(S) {
    const all = P.ready(S);
    const group = (title, sub, list, open) => `<details class="panel achcat readycat" ${open ? 'open' : ''}><summary><span><b>${title}</b><br><span class="muted" style="font-size:13px">${sub}</span></span></summary>
      <div class="list">${list.map(p => progCard(S, p)).join('')}</div></details>`;
    return `<div class="spread" style="margin-top:18px"><h2>Ready-made</h2></div>
      ${group('Burn calories', 'kcal estimated for a ~75 kg person', all.filter(p => p.group === 'burn'), true)}
      ${group('Burn calories · no equipment', 'Everything on a mat: no rope, no running track', all.filter(p => p.group === 'burnbare'), false)}
      ${group('Full body', 'Every muscle in one session, 30–60 min · with dumbbells or no equipment', all.filter(p => p.group === 'full'), true)}
      ${group('10 minutes per muscle', 'HIIT and strength, one muscle at a time', all.filter(p => p.group === 'part'), false)}
      ${group('10 minutes per muscle · no equipment', 'Just the floor and a wall: no towel, door, chair or dumbbells', all.filter(p => p.group === 'bare'), false)}`;
  }

  function setsEditor(S, it, i, running) {
    const x = P.ex(S, it.exerciseId);
    return it.sets.map((st, k) => {
      const v = running ? st.v : st;
      const done = running && st.done;
      return `<div class="setrow ${done ? 'done' : ''}">
        <span class="mono muted">${k + 1}</span>
        <span class="stepin"><button class="stepbtn" data-action="set-step" data-set="${i}:${k}" data-d="-1" aria-label="Set ${k + 1}: less">−</button><input id="set-${i}-${k}" class="setin" inputmode="decimal" value="${v}" data-prog-set="${i}:${k}" aria-label="Set ${k + 1} ${x.unit}" ${done ? 'title="Done: change it and its XP and kcal are recalculated"' : ''}><button class="stepbtn" data-action="set-step" data-set="${i}:${k}" data-d="1" aria-label="Set ${k + 1}: more">+</button></span>
        <span class="muted setunits">${running && x.dist ? `<span class="setkmrow">${unitShort(x.unit)}<input class="setin setkm" inputmode="decimal" placeholder="km" value="${st.km || ''}" data-run-km="${i}:${k}" aria-label="Set ${k + 1} km">km</span>` : unitShort(x.unit)}${done ? `<span class="mono setmeta">${st.time ? `⏱ ${P.mmss(st.time)} · ` : ''}${x.dist && st.km && st.v ? `${P.mmss(Math.round(st.v * 60 / st.km))}/km · ` : ''}<span style="color:var(--good)">+${Object.values(st.xp || {}).reduce((a, b) => a + b, 0)} XP</span></span>` : ''}</span>
        ${running ? `<button class="tick" data-action="set-done" data-set="${i}:${k}" aria-pressed="${!!st.done}" aria-label="Set ${k + 1} done">✓</button>` : ''}
      </div>`;
    }).join('') + `<div class="row" style="gap:6px;margin-top:2px"><button class="btn btn--soft btn--sm" data-action="set-add" data-idx="${i}">+ Set</button>${it.sets.length > 1 ? `<button class="btn btn--line btn--sm" data-action="set-del" data-idx="${i}">− Set</button>` : ''}</div>`;
  }

  function progEdit(ctx) {
    const S = ctx.S, p = curProg(ctx);
    return `
      <div class="spread"><button class="btn btn--line btn--sm" data-action="prog-list">← Workout</button>
        <span class="row" style="gap:4px"><button class="btn btn--line btn--sm" data-action="prog-dup" data-id="${p.id}">Duplicate</button><button class="btn btn--line btn--sm" style="color:var(--bad)" data-action="prog-del" data-id="${p.id}">Delete</button></span></div>
      <input id="prog-name" class="field namefield" value="${e(p.name)}" maxlength="40" aria-label="Program name">
      <label class="c-music"><span>Music in the guided workout</span><span class="c-musicrow"><select id="prog-music" class="field">${[['off', 'Off'], ...Music.TRACKS.map(t => [t.id, `${t.name} · ${t.mood} · ${t.bpm} bpm`])].map(([k, l]) => `<option value="${k}" ${P.musicFor(S, p.id) === k ? 'selected' : ''}>${l}</option>`).join('')}</select><button class="btn btn--line" data-action="music-open" data-id="${p.id}">▶ Listen</button></span></label>
      <span class="muted" style="font-size:13px">Plan the sets here. “Add to today” copies them into today's workout, where you tick them off.</span>
      <div class="list">${p.items.map((it, i) => {
        const x = P.ex(S, it.exerciseId);
        if (!x) return '';
        return `<div class="panel item">
          <div class="item-head">
            <button class="thumbbtn" data-action="info" data-id="${x.id}" aria-label="How to do ${e(x.name)}">${pic(x)}</button>
            <div style="min-width:0"><b>${e(x.name)}</b><small class="muted" style="display:block;font-size:12px">${P.musclesSorted(x).slice(0, 3).map(([k]) => P.part(k).name).join(' · ')}</small></div>
            <span class="row" style="gap:0;flex-wrap:nowrap"><button class="x" data-action="item-move" data-idx="${i}" data-dir="-1" aria-label="Move up" ${i === 0 ? 'disabled' : ''}>↑</button><button class="x" data-action="item-move" data-idx="${i}" data-dir="1" aria-label="Move down" ${i === p.items.length - 1 ? 'disabled' : ''}>↓</button><button class="x" data-action="item-del" data-idx="${i}" aria-label="Remove ${e(x.name)}">×</button></span>
          </div>
          <div class="sets">${setsEditor(S, it, i, false)}</div>
        </div>`;
      }).join('')}</div>
      <button class="btn btn--soft" data-action="pick-open" data-target="edit" style="padding:12px">+ Add exercises</button>
      ${progSum(P.programStats(S, p))}
      <button class="btn btn--plum" data-action="prog-add" data-id="${p.id}" style="padding:14px">Add to today's workout</button>`;
  }

  // ── Calories per exercise (Compendium MET × body mass) and the kcal sort shared by library and picker ──
  const fmtKcal = v => (v >= 10 ? Math.round(v) : v >= 1 ? v.toFixed(1) : v.toFixed(2));
  const kcalTxt = (S, x) => (x.met ? `${Math.round(P.kcalMin(S, x))} kcal/min` : `${fmtKcal(P.kcal(S, x))} kcal/${unitShort(x.unit).replace(/s$/, '')}`);
  const byKcal = (S, list) => [...list].sort((a, b) => (P.kcalMin(S, b) || 0) - (P.kcalMin(S, a) || 0));
  // part: the muscle filtered on (library) or picked from the body map; adds "most % of that muscle"
  const sortSeg = (ctx, part) => `<div class="seg">${[['default', 'Default order'], ['kcal', 'Most kcal / min'], ...(part ? [['muscle', `Most ${P.part(part).name.toLowerCase()} %`]] : [])].map(([k, l]) => `<button data-action="sort" data-sort="${k}" ${pressed(ctx.sort === k)}>${l}</button>`).join('')}</div>`;

  // BMI half-gauge: 15 … 40 across the arc, coloured bands, needle at the value
  function bmiGauge(b) {
    const lo = 15, hi = 40, cx = 110, cy = 104, r = 84;
    const pt = (v, rr = r) => { const a = Math.PI * (1 - (Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo)); return [cx + rr * Math.cos(a), cy - rr * Math.sin(a)].map(n => n.toFixed(1)); };
    const arc = (a, z, col) => { const [x1, y1] = pt(a), [x2, y2] = pt(z); return `<path d="M${x1} ${y1} A${r} ${r} 0 0 1 ${x2} ${y2}" stroke="${col}" stroke-width="16" fill="none"/>`; };
    const [nx, ny] = b.bmi ? pt(b.bmi, r - 22) : [cx, cy];
    return `<svg viewBox="0 0 220 128" class="bmi" role="img" aria-label="BMI ${b.bmi ? b.bmi.toFixed(1) : 'unknown'}">
      ${arc(15, 18.5, '#3b82c4')}${arc(18.5, 25, 'var(--good)')}${arc(25, 30, 'var(--decay)')}${arc(30, 40, 'var(--bad)')}
      ${[18.5, 25, 30].map(v => { const [x, y] = pt(v, r + 16); return `<text x="${x}" y="${y}" text-anchor="middle" class="bmi-tick">${v}</text>`; }).join('')}
      ${b.bmi ? `<line x1="${cx}" y1="${cy}" x2="${nx}" y2="${ny}" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="6" fill="var(--ink)"/>` : ''}
      <text x="${cx}" y="${cy + 22}" text-anchor="middle" class="bmi-val">${b.bmi ? b.bmi.toFixed(1) : '—'}</text>
    </svg>`;
  }
  function profileStats(S) {
    const b = P.body(S);
    return `${bmiGauge(b)}
      <div style="text-align:center;margin-top:-4px"><b style="color:${b.bmiClass ? b.bmiClass[1] : 'var(--mute)'}">${b.bmiClass ? b.bmiClass[0] : 'Enter height and weight'}</b>
        ${b.bmi && b.height ? `<div class="muted" style="font-size:13px">Healthy range for ${b.height} cm: ${(18.5 * (b.height / 100) ** 2).toFixed(0)}–${(24.9 * (b.height / 100) ** 2).toFixed(0)} kg</div>` : ''}</div>
      <div class="tiles" style="grid-template-columns:repeat(2,1fr)">
        <div><span class="eyebrow">BMR (rest)</span><span class="big" style="font-size:20px">${b.bmr ? b.bmr + ' kcal' : '—'}</span><small class="muted">${b.bmr ? 'per day, Mifflin-St Jeor' : 'needs age and sex'}</small></div>
        <div><span class="eyebrow">Calories use</span><span class="big" style="font-size:20px">${b.mass} kg</span><small class="muted">${b.weight ? 'your body mass' : 'default until you set it'}</small></div>
      </div>`;
  }

  // ── Exercise picker sheet ──
  function pickFiltered(ctx) {
    let list = P.exercises(ctx.S);
    if (ctx.pick.type !== 'all') list = list.filter(x => x.type === ctx.pick.type);
    const q = ctx.pick.query.toLowerCase();
    if (q) list = list.filter(x => x.name.toLowerCase().includes(q) || Object.keys(x.muscles).some(k => P.part(k).name.toLowerCase().includes(q)));
    const part = ctx.pick.part;      // set when opened from a muscle: only exercises that work it, best first
    if (part) list = list.filter(x => x.muscles[part] > 0).sort((a, b) => b.muscles[part] - a.muscles[part]);
    return ctx.sort === 'kcal' ? byKcal(ctx.S, list) : list;
  }
  function renderPickList(ctx) {
    const box = $('pick-list');
    if (!box) return;
    const part = ctx.pick.part, inToday = new Set(ctx.pick.target === 'run' ? ctx.S.activeRun.items.map(it => it.exerciseId) : []);
    box.innerHTML = pickFiltered(ctx).map(x => {
      const on = ctx.pick.sel.has(x.id);
      const info = kcalTxt(ctx.S, x) + ' · ' + (part ? `${Math.round(x.muscles[part] * 100)}% ${P.part(part).name.toLowerCase()}` : P.musclesSorted(x).slice(0, 3).map(([k]) => P.part(k).name).join(' · '));
      return `<div class="lrow ${on ? 'on' : ''}">${pic(x)}<div style="min-width:0"><b>${e(x.name)}</b><small>${info}${inToday.has(x.id) ? ' · <span style="color:var(--good)">in today</span>' : ''}</small></div>
        <button class="round" data-action="pick-toggle" data-id="${x.id}" aria-pressed="${on}" aria-label="Select ${e(x.name)}">${on ? '✓' : '+'}</button></div>`;
    }).join('') || '<span class="muted">Nothing matches.</span>';
    const n = ctx.pick.sel.size;
    $('pick-add').textContent = n ? `Add ${n} exercise${n === 1 ? '' : 's'}` : 'Select exercises';
    $('pick-add').disabled = !n;
  }

  // ── Library tab ──
  function library(ctx) {
    const S = ctx.S, w = ctx.ce.weights, total = [...w.values()].reduce((a, b) => a + b, 0) || 1;
    return `
      <section class="sec" style="margin-top:12px">
        <h1>Library</h1>
        <input id="search" class="field" type="search" placeholder="Search ${P.exercises(S).length} exercises" value="${e(ctx.query)}">
        <div class="seg">${[['all', 'All'], ['bodyweight', 'Bodyweight'], ['cardio', 'Cardio'], ['weights', 'Weights']].map(([k, l]) => `<button data-action="ftype" data-type="${k}" ${pressed(ctx.ftype === k)}>${l}</button>`).join('')}</div>
        <div class="seg">${[['all', 'Any muscle'], ...DATA.BODY_PARTS.map(p => [p.id, p.name])].map(([k, l]) => `<button data-action="fmuscle" data-muscle="${k}" ${pressed(ctx.fmuscle === k)}>${l}</button>`).join('')}</div>
        ${sortSeg(ctx, ctx.fmuscle !== 'all' && ctx.fmuscle)}
        <div class="list" id="lib"></div>
      </section>
      <section class="sec">
        <div class="spread"><h2>Your own exercises</h2><button class="btn btn--sm ${ctx.ce.open ? 'btn--line' : ''}" data-action="ce-open">${ctx.ce.open ? 'Close' : '+ New'}</button></div>
        ${ctx.ce.open ? `<div class="panel form">
          <label>Name<input id="ce-name" class="field" maxlength="30" placeholder="e.g. Kettlebell swing"></label>
          <div class="three">
            <label>Type<select id="ce-type" class="field"><option value="bodyweight">Bodyweight</option><option value="cardio">Cardio</option><option value="weights">Weights</option></select></label>
            <label>Unit<select id="ce-unit" class="field"><option value="reps">Reps</option><option value="min">Minutes</option><option value="km">Km</option></select></label>
            <label>kcal / unit (${DATA.REF_WEIGHT} kg)<input id="ce-cal" class="field" type="number" step="0.1" min="0" value="0.5"></label>
          </div>
          <label>Muscles worked</label>
          <div class="row">${DATA.BODY_PARTS.filter(p => !p.heart).map(p => `<button class="btn btn--sm ${w.has(p.id) ? 'btn--plum' : 'btn--line'}" data-action="ce-muscle" data-id="${p.id}" ${pressed(w.has(p.id))}>${p.name}</button>`).join('')}</div>
          ${w.size ? `<div class="spread"><span class="muted" style="font-size:13px">XP split, normalised on save</span><button class="btn btn--soft btn--sm" data-action="ce-even">Even</button></div>
            ${[...w.entries()].map(([id, v]) => `<div class="wrow"><span>${P.part(id).name}</span><input type="range" id="w-${id}" min="0" max="100" value="${v}" data-weight="${id}"><span class="mono" data-weight-pct="${id}">${Math.round(v / total * 100)}%</span></div>`).join('')}` : ''}
          <div class="row"><button class="btn btn--plum" data-action="ce-save">Save exercise</button><button class="btn btn--line" data-action="ce-cancel">Cancel</button></div>
        </div>` : ''}
        <div class="list">${S.customExercises.map(x => `<div class="lrow"><span class="ph">${e(x.name[0])}</span><div><b>${e(x.name)}</b><small>${x.type} · ${x.calPerUnit} kcal/${x.unit} · ${P.musclesSorted(x).map(([k, v]) => `${P.part(k).name} ${Math.round(v * 100)}%`).join(', ')}</small></div><button class="x" data-action="ce-del" data-id="${x.id}" aria-label="Delete ${e(x.name)}">×</button></div>`).join('') || '<span class="muted">None yet.</span>'}</div>
      </section>`;
  }
  function libList(ctx) {
    const box = $('lib');
    if (!box) return;
    box.innerHTML = App.filtered().map(x => {
      return `<div class="lrow">
        <button class="thumbbtn" data-action="info" data-id="${x.id}" aria-label="How to do ${e(x.name)}">${pic(x)}</button>
        <div style="min-width:0"><b>${e(x.name)}</b><small>${kcalTxt(ctx.S, x)} · ${P.musclesSorted(x).sort(([a], [b]) => (b === ctx.fmuscle) - (a === ctx.fmuscle)).map(([k, v]) => `${P.part(k).name} ${Math.round(v * 100)}%`).join(' · ')}</small></div>
        <button class="round" data-action="to-prog-open" data-id="${x.id}" aria-label="Add ${e(x.name)} to today or a program">+</button>
      </div>`;
    }).join('') || '<span class="muted">Nothing matches.</span>';
  }

  // ── Goals tab ──
  function goals(ctx) {
    const list = P.achievements(ctx.S);
    const ring = pct => { const r = 22, C = 2 * Math.PI * r; return `<svg class="ring" viewBox="0 0 56 56" width="56" height="56"><circle cx="28" cy="28" r="${r}" fill="none" stroke="var(--line)" stroke-width="6"/><circle cx="28" cy="28" r="${r}" fill="none" stroke="var(--plum)" stroke-width="6" stroke-linecap="round" stroke-dasharray="${C * pct / 100} ${C}" transform="rotate(-90 28 28)"/><text x="28" y="32" text-anchor="middle">${Math.round(pct)}%</text></svg>`; };
    const award = a => `<div class="award ${a.unlocked ? 'got' : ''}"><span class="ico">${a.icon}</span><b>${e(a.name)}</b><small>${e(a.desc)}</small>
      ${a.unlocked ? '<small style="color:var(--good)">Unlocked</small>' : `<div class="meter" style="height:5px"><i style="width:${a.pct}%;background:var(--plum)"></i></div><small class="mono">${a.cur} / ${a.target}</small>`}</div>`;
    const next = list.filter(a => !a.unlocked).sort((a, b) => b.pct - a.pct).slice(0, 6);
    const cats = [...new Set(list.map(a => a.cat))];
    const wk = P.weekly(ctx.S);
    return `
      <section class="sec" style="margin-top:12px">
        <div class="spread"><h1>Today's quests</h1><span class="eyebrow">${ctx.S.questsCompleted || 0} done</span></div>
        <span class="muted" style="font-size:13px">Picked each day for your three weakest muscles. Tap one to see what trains it.</span>
        ${P.quests(ctx.S).map(q => `<button class="panel quest" data-action="goto-part" data-part="${q.bodyPartId}">${ring(q.pct)}<div><b>${e(q.name)}</b><div class="muted" style="font-size:13px">${e(q.desc)} · <span class="mono">${q.progress}/${q.targetXp}</span></div></div><span class="mono" style="color:${q.completed ? 'var(--good)' : 'var(--plum)'}">${q.completed ? 'Done' : '+' + q.xpReward}</span></button>`).join('') || '<span class="muted">No quests for today.</span>'}
      </section>
      <section class="sec">
        <div class="spread"><h2>This week</h2><span class="eyebrow">${wk.daysLeft} day${wk.daysLeft === 1 ? '' : 's'} left</span></div>
        <span class="muted" style="font-size:13px">Bigger goals, Monday to Sunday. Every logged set counts towards them.</span>
        ${wk.items.map(q => `<div class="panel quest weekq">${ring(q.pct)}<div style="min-width:0"><b>${e(q.name)}</b><div class="muted" style="font-size:13px">${e(q.desc)}</div>
          <div class="weekbars" title="Progress per day">${q.perDay.map(d => `<i class="${d.future ? 'fut' : ''} ${d.today ? 'now' : ''}" style="--h:${d.share}"><span>${d.label}</span></i>`).join('')}</div>
          <span class="mono">${q.progressLabel} / ${q.targetLabel}</span></div>
          <span class="mono" style="color:${q.completed ? 'var(--good)' : 'var(--plum)'}">${q.completed ? 'Done' : '+' + q.xpReward}</span></div>`).join('')}
      </section>
      <section class="sec">
        <div class="spread"><h2>Achievements</h2><span class="eyebrow">${list.filter(a => a.unlocked).length} of ${list.length}</span></div>
        <span class="eyebrow">Closest to unlocking</span>
        <div class="awards">${next.map(award).join('')}</div>
        ${cats.map(c => { const xs = list.filter(a => a.cat === c), got = xs.filter(a => a.unlocked).length; return `<details class="panel achcat"><summary><b>${c}</b><span class="mono muted">${got} / ${xs.length}</span></summary><div class="awards">${xs.map(award).join('')}</div></details>`; }).join('')}
      </section>`;
  }

  // History entries grouped into one card per day (newest first)
  function historyDays(list) {
    const days = [];
    list.forEach(({ w, i }) => {
      let d = days.find(x => x.date === w.date);
      if (!d) days.push(d = { date: w.date, kcal: 0, rows: [] });
      d.kcal += w.totalCalories || 0;
      w.exercises.forEach((x, xi) => d.rows.push({ x, i, xi }));
    });
    return days.sort((a, b) => b.date.localeCompare(a.date));
  }

  // ── Journal tab ──
  function journal(ctx) {
    const st = P.period(ctx.S, ctx.period);
    const rec = Object.values(P.records(ctx.S)).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
    return `
      <section class="sec" style="margin-top:12px">
        <h1>Journal</h1>
        <div class="seg">${[['day', 'Today'], ['week', 'Week'], ['month', 'Month'], ['year', 'Year']].map(([k, l]) => `<button data-action="period" data-period="${k}" ${pressed(ctx.period === k)}>${l}</button>`).join('')}</div>
        <div class="tiles">
          <div><span class="eyebrow">Workouts</span><span class="big">${st.workouts}</span></div>
          <div><span class="eyebrow">kcal</span><span class="big">${st.calories}</span></div>
          <div><span class="eyebrow">Avg kcal</span><span class="big">${st.avg}</span></div>
          <div><span class="eyebrow">Quests</span><span class="big">${st.quests}</span></div>
        </div>
      </section>
      <section class="sec"><div class="spread"><h2>Consistency</h2><span class="eyebrow">16 weeks</span></div>
        <div class="panel"><div class="heat">${P.heatmap(ctx.S).map(d => `<i data-t="${d.tier}" class="${d.future ? 'fut' : ''}" title="${d.date}: ${d.cal} kcal"></i>`).join('')}</div></div></section>
      <section class="sec"><h2>Balance</h2><div class="panel">${P.radarSVG(ctx.S, { size: 340, pad: 48, shape: 'circle' })}</div></section>
      <section class="sec"><h2>XP by muscle</h2>
        <div class="panel">${st.bodyParts.map(p => `<div class="brow"><span>${p.name}</span><div class="meter"><i style="width:${p.xp / st.maxBpXp * 100}%;background:var(--hot)"></i></div><span class="mono">${p.xp}</span></div>`).join('')}</div></section>
      <section class="sec"><h2>Exercises</h2>
        <div class="panel">${st.exercises.map(x => `<div class="trow"><span>${e(x.name)}</span><span class="mono muted">${x.amount} ${x.unit}</span><span class="mono">${Math.round(x.cal)} kcal</span></div>`).join('') || '<span class="muted">No data for this period.</span>'}</div></section>
      <section class="sec"><h2>Personal bests</h2>
        <div class="panel">${rec.map(r => `<div class="trow"><span>${e(r.name)}</span><span class="muted">${P.fmtDate(r.date)}</span><span class="mono" style="color:var(--plum)">${r.amount} ${r.unit}</span></div>`).join('') || '<span class="muted">Log workouts to set records.</span>'}</div></section>
      <section class="sec"><div class="spread"><h2>Daily burn</h2><span class="eyebrow">Tap a day to add watch data</span></div>
        <div class="panel">${Array.from({ length: 7 }, (_, i) => P.dayEnergy(ctx.S, P.addDays(Store.today(), -i))).map(g => {
          const pa = g.total ? Math.min(100, g.active / g.total * 100) : 0;
          return `<button class="watchday trow" data-action="watch-open" data-date="${g.date}"><span>${g.isToday ? 'Today' : P.fmtDate(g.date)}</span>
            <span class="meter energy-bar">${g.total ? `<i style="width:${pa}%;background:var(--plum)"></i><i style="width:${100 - pa}%;background:var(--line)"></i>` : ''}</span>
            <span class="mono">${g.total ?? '—'}${g.watch ? '<small style="color:var(--plum)"> ⌚</small>' : ''}<br><small class="muted">${g.active} act.${g.steps ? ` · ${g.steps.toLocaleString('en-GB')} st.` : ''}</small></span></button>`;
        }).join('')}</div></section>
      <section class="sec"><div class="spread"><h2>History</h2><span class="eyebrow">× deletes, XP goes back</span></div>
        ${historyDays(st.history).map(d => `<div class="day"><div class="spread"><b>${P.fmtDate(d.date)}</b><span class="row" style="gap:8px"><span class="mono muted">${d.kcal} kcal</span><button class="btn btn--line btn--sm daydel" data-action="day-del" data-date="${d.date}">Delete day</button></span></div>
          <ul>${d.rows.map(({ x, i, xi }) => { const recs = P.logSetsOf(x); return `<li><span>${e(x.name)}</span><span class="mono muted">${x.amount} ${x.unit}${x.km ? ` · ${x.km} km` : ''}</span><button class="x" data-action="rollback" data-w="${i}" data-e="${xi}" aria-label="Delete all ${e(x.name)} sets">×</button>
            ${recs.length > 1 ? `<span class="logsets">${recs.map((r, si) => `<button class="chip logset" data-action="set-del-log" data-w="${i}" data-e="${xi}" data-s="${si}" aria-label="Delete set ${si + 1}">${r.amount}${r.km ? ` · ${r.km} km` : ''} <b>×</b></button>`).join('')}</span>` : ''}</li>`; }).join('')}</ul></div>`).join('') || '<span class="muted">No workouts recorded for this period.</span>'}
      </section>`;
  }

  // Sheet sections shared by the exercise detail and the "add" sheet
  function addTo(ctx, x) {
    return `<div class="panel" style="display:grid;gap:8px"><span class="eyebrow">Or save it in a program</span>
      ${ctx.S.programs.map(p => `<button class="btn btn--line" style="text-align:left;display:flex;justify-content:space-between" data-action="to-prog" data-id="${x.id}" data-prog="${p.id}"><span>${e(p.name)}</span><span class="muted mono">${p.items.length}</span></button>`).join('')}
      <button class="btn btn--soft" data-action="to-prog" data-id="${x.id}" data-prog="new">+ New program</button></div>`;
  }
  function todayPanel(ctx, x) {
    const reps = x.unit === 'reps';
    const d = P.defaultSets(x);
    const run = ctx.S.activeRun, it = run && run.items.find(i => i.exerciseId === x.id);
    return `<div class="panel" style="display:grid;gap:10px"><span class="eyebrow">Today's workout</span>
      <div class="row">${reps ? `<input id="ql-sets" class="field setin" style="width:64px" inputmode="numeric" value="${d.length}" aria-label="Sets"><span class="muted">sets ×</span>` : '<input id="ql-sets" type="hidden" value="1">'}
      <input id="ql-per" class="field setin" style="width:72px" inputmode="decimal" value="${d[0]}" aria-label="${x.unit}"><span class="muted">${x.unit}</span></div>
      <div class="row"><button class="btn btn--soft" style="flex:1" data-action="today-add" data-id="${x.id}">Add to today</button><button class="btn btn--plum" style="flex:1" data-action="today-log" data-id="${x.id}">Did it now ✓</button></div>
      ${it ? `<small class="muted">Already in today: ${it.sets.filter(s => s.done).length}/${it.sets.length} sets done</small>` : '<small class="muted">“Add to today” plans the sets; “Did it now” also ticks them and gives the XP.</small>'}</div>`;
  }

  const TABS = { body, today, library, goals, journal };

  document.addEventListener('click', ev => {
    if (ev.target.closest('#avatar')) { acctOpen = !acctOpen; top(App.ctx); return; }
    if (acctOpen && (!ev.target.closest('.acct') || ev.target.closest('[data-action]'))) { acctOpen = false; top(App.ctx); }
  });

  const View = {
    screen(name) {
      $('screen-login').hidden = name !== 'login';
      $('screen-onboard').hidden = name !== 'onboard';
      $('screen-app').hidden = name !== 'app';
      $('screen-loading').hidden = name !== 'loading';
      $('tabbar').hidden = name !== 'app';
      if (name === 'login') $('login-figure').innerHTML = `<g transform="scale(.36)">${figure(FRONT, 75, (id, i) => [`style="fill:color-mix(in srgb, var(--hot) ${(i * 13) % 100}%, var(--cool))"`])}${figure(BACK, 225, (id, i) => [`style="fill:color-mix(in srgb, var(--hot) ${(i * 29) % 100}%, var(--cool))"`])}</g>`;
    },
    render(ctx) {
      top(ctx);
      $('view').innerHTML = TABS[ctx.tab](ctx);
      plan(ctx); libList(ctx);
      document.querySelectorAll('#tabbar [data-tab]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === ctx.tab));
    },
    renderPlan: (ctx, o) => plan(ctx, o),
    renderList: ctx => libList(ctx),
    tab() { this.render(App.ctx); scrollTo({ top: 0 }); },
    openExercise(ctx, id) {
      const x = P.ex(ctx.S, id), m = P.media(id), pr = P.records(ctx.S)[id];
      $('sheet-body').innerHTML = `<div class="grab"></div>
        <div class="spread"><h2>${e(x.name)}</h2><button class="x" data-close aria-label="Close">×</button></div>
        ${m ? `<img class="gif" src="${m.gif}" alt="${e(x.name)} demonstration">` : '<p class="muted">No demonstration for this exercise.</p>'}
        <div class="tiles" style="grid-template-columns:repeat(3,1fr)"><div><span class="eyebrow">Type</span><b>${x.type}</b></div><div><span class="eyebrow">kcal/${unitShort(x.unit).replace(/s$/, '')}</span><span class="big" style="font-size:20px">${fmtKcal(P.kcal(ctx.S, x))}</span></div><div><span class="eyebrow">Best</span><span class="big" style="font-size:20px">${pr ? pr.amount : '—'}</span></div></div>
        <p class="muted" style="margin:0;font-size:13px">${x.dist ? `≈ ${Math.round(P.kcalMin(ctx.S, x))} kcal per minute at ${x.dist} km/h and ${P.body(ctx.S).mass} kg. In today's workout you can enter km, minutes or both: the speed sets the MET (ACSM walking/running equations, flat ground) and a missing value uses ${x.dist} km/h.` : x.met ? `≈ ${Math.round(P.kcalMin(ctx.S, x))} kcal per minute of work at ${P.body(ctx.S).mass} kg${x.unit === 'reps' ? ` (~${x.sec}s per rep)` : ''}. MET ${x.met}: ${e(x.metLabel)} — Compendium of Physical Activities 2024, code ${x.metCode}.` : `Your own estimate, scaled to ${P.body(ctx.S).mass} kg.`}</p>
        <div class="panel">${P.musclesSorted(x).map(([k, v]) => `<div class="brow"><span>${P.part(k).name}</span><div class="meter"><i style="width:${v * 100}%;background:var(--plum)"></i></div><span class="mono">${Math.round(v * 100)}%</span></div>`).join('')}</div>
        ${m ? `<h3>How to do it</h3><ol class="steps">${m.steps.map(s => `<li>${e(s)}</li>`).join('')}</ol><p class="credit">Animation © <a href="https://gymvisual.com/" target="_blank" rel="noopener">Gym visual</a></p>` : ''}
        ${todayPanel(ctx, x)}
        ${addTo(ctx, x)}`;
      $('sheet').hidden = false;
    },
    // Music sheet: every loop with ▶ to listen; "Use" sets it for the program it was opened from (or the default)
    openMusic(ctx) {
      const S = ctx.S, p = ctx.music && P.program(S, ctx.music), cur = P.musicFor(S, ctx.music);
      const row = (id, name, sub) => `<div class="lrow mrow ${cur === id ? 'on' : ''}">
          ${id === 'off' ? '<span class="round" aria-hidden="true">–</span>' : `<button class="round" data-action="music-play" data-track="${id}" aria-pressed="${Music.playing === id}" aria-label="${Music.playing === id ? 'Stop' : 'Listen to'} ${e(name)}">${Music.playing === id ? '■' : '▶'}</button>`}
          <div style="min-width:0"><b>${e(name)}</b><small>${sub}</small></div>
          <button class="btn btn--sm ${cur === id ? 'btn--plum' : 'btn--line'}" data-action="music-use" data-track="${id}">${cur === id ? 'In use ✓' : 'Use'}</button></div>`;
      $('sheet-body').innerHTML = `<div class="grab"></div>
        <div class="spread"><h2>Music</h2><button class="x" data-close aria-label="Close">×</button></div>
        <span class="muted" style="font-size:13px">${p ? `For <b>${e(p.name)}</b>. Plays in the guided workout, quieter while the voice speaks.` : 'Default for guided workouts whose program has no music of its own. Tap ♪ on a program card to choose per program.'}</span>
        <div class="list">${Music.TRACKS.map(t => row(t.id, t.name, `${e(t.mood)} · ${t.bpm} bpm`)).join('')}${row('off', 'Off', 'No music, just beeps and voice')}</div>`;
      $('sheet').hidden = false;
    },
    openAddTo(ctx, id) {
      const x = P.ex(ctx.S, id);
      $('sheet-body').innerHTML = `<div class="grab"></div>
        <div class="spread"><h2>${e(x.name)}</h2><button class="x" data-close aria-label="Close">×</button></div>
        ${todayPanel(ctx, x)}${addTo(ctx, x)}`;
      $('sheet').hidden = false;
    },
    openPicker(ctx) {
      const target = ctx.pick.target === 'run' ? "today's workout" : (ctx.S.programs.find(p => p.id === ctx.prog.id)?.name || 'program');
      $('sheet-body').innerHTML = `<div class="grab"></div>
        <div class="spread"><h2>Add to ${e(target)}</h2><button class="x" data-close aria-label="Close">×</button></div>
        ${ctx.pick.part ? `<div class="chips"><button class="chip" data-action="pick-part-clear" aria-label="Show all muscles">${P.part(ctx.pick.part).name} ×</button></div>` : ''}
        <input id="pick-search" class="field" type="search" placeholder="Search by name or muscle" value="${e(ctx.pick.query)}">
        <div class="seg">${[['all', 'All'], ['bodyweight', 'No equipment'], ['weights', 'Dumbbells'], ['cardio', 'Cardio']].map(([k, l]) => `<button data-action="pick-type" data-type="${k}" ${pressed(ctx.pick.type === k)}>${l}</button>`).join('')}</div>
        ${sortSeg(ctx, ctx.pick.part)}
        <div class="list" id="pick-list"></div>
        <div class="pick-foot"><button class="btn btn--plum" id="pick-add" data-action="pick-add" style="width:100%;padding:14px">Select exercises</button></div>`;
      $('sheet').hidden = false;
      renderPickList(ctx);
    },
    renderPickList: ctx => renderPickList(ctx),
    openProfile(ctx) {
      const p = ctx.S.profile || {};
      const num = (id, label, v, min, max, step) => `<label>${label}<input id="${id}" class="field" type="number" inputmode="decimal" min="${min}" max="${max}" step="${step}" value="${v ?? ''}"></label>`;
      $('sheet-body').innerHTML = `<div class="grab"></div>
        <div class="spread"><h2>Profile &amp; body</h2><button class="x" data-close aria-label="Close">×</button></div>
        <div class="panel form">
          <label>Name<input id="prof-name" class="field" maxlength="30" value="${e(p.name || '')}"></label>
          <div class="three">${num('prof-weight', 'Weight (kg)', p.weight, 30, 250, 0.1)}${num('prof-height', 'Height (cm)', p.height, 120, 230, 1)}${num('prof-age', 'Age', p.age, 12, 100, 1)}</div>
          <label>Sex (for BMR)<select id="prof-sex" class="field"><option value="">—</option><option value="m" ${p.sex === 'm' ? 'selected' : ''}>Male</option><option value="f" ${p.sex === 'f' ? 'selected' : ''}>Female</option></select></label>
        </div>
        <div id="prof-stats">${profileStats(ctx.S)}</div>
        <p class="muted" style="font-size:13px;margin:0">Exercise calories use your body mass: kcal/min = MET × 3.5 × kg ÷ 200 (Compendium of Physical Activities 2024). Height, age and sex feed BMI and resting metabolism (BMR). XP does not depend on body mass.</p>
        <button class="btn btn--plum" data-action="profile-save" style="width:100%;padding:14px">Save</button>`;
      $('sheet').hidden = false;
    },
    openWatch(ctx, date) {
      const S = ctx.S, t = Store.today(), d = date || t, w = (S.daily || {})[d] || {};
      const chips = Array.from({ length: 7 }, (_, i) => P.addDays(t, -i));
      ctx.watchDate = d;
      $('sheet-body').innerHTML = `<div class="grab"></div>
        <div class="spread"><h2>Watch data</h2><button class="x" data-close aria-label="Close">×</button></div>
        <div class="chips">${chips.map((c, i) => `<button class="chip" data-action="watch-day" data-date="${c}" ${pressed(c === d)}>${i === 0 ? 'Today' : i === 1 ? 'Yesterday' : P.fmtDate(c).split(' ')[0]}</button>`).join('')}</div>
        <div class="panel form">
          <label>Day<input id="watch-date" class="field" type="date" max="${t}" value="${d}"></label>
          <div class="two">
            <label>Steps<input id="watch-steps" class="field" type="number" inputmode="numeric" min="0" max="100000" step="1" value="${w.steps || ''}"></label>
            <label>Total kcal (watch)<input id="watch-total" class="field" type="number" inputmode="numeric" min="0" max="10000" step="1" value="${w.total || ''}"></label>
          </div>
          <label>Intensity minutes (watch)<input id="watch-im" class="field" type="number" inputmode="numeric" min="0" max="1440" step="1" value="${w.im || ''}" placeholder="optional · replaces the app's cardio minutes"></label>
        </div>
        <div class="panel energy" id="watch-preview">${energyCard(P.dayEnergy(S, d))}</div>
        <p class="muted" style="font-size:13px;margin:0">Watch values have priority. Active = steps (walking above rest, ${DATA.MET.walk[0]} MET at 100 steps/min) + exercises logged here. Resting = watch total − active.</p>
        <div class="watch-btns">${w.steps || w.total || w.im ? '<button class="btn" data-action="watch-clear">Clear day</button>' : ''}<button class="btn btn--plum" data-action="watch-save">Save</button></div>`;
      $('sheet').hidden = false;
    },
    renderWatchPreview(ctx, draft) { const b = $('watch-preview'); if (b) b.innerHTML = energyCard(P.dayEnergy(ctx.S, ctx.watchDate, draft)); },
    renderProfileStats(ctx) { const b = $('prof-stats'); if (b) b.innerHTML = profileStats(ctx.S); },
    decay(r) {
      $('decay-body').innerHTML = `
        <span class="eyebrow" style="color:var(--decay)">While you were away</span>
        <h2>${r.perPart.length} muscles faded</h2>
        <p class="muted" style="margin:0">Untrained muscles lose ${Math.round(DATA.DECAY_RATE * 100)}% of their XP each day after a ${DATA.DECAY_GRACE_DAYS}-day grace period.</p>
        <div class="sum"><div><span class="eyebrow">XP lost</span><div class="big" style="color:var(--decay)">−${r.totalLost}</div></div><div><span class="eyebrow">Levels lost</span><div class="big">${r.totalLevelsLost}</div></div></div>
        <div>${r.perPart.map(p => `<div class="trow"><span>${p.name}</span><span class="muted mono">${p.levelBefore !== p.levelAfter ? `Lv ${p.levelBefore}→${p.levelAfter}` : ''}</span><span class="mono" style="color:var(--decay)">−${p.lost}</span></div>`).join('')}</div>
        <button class="btn btn--plum" data-close>Got it, time to train</button>`;
      $('decay').hidden = false;
    },
    celebrate(r) {
      P.toast(`+${r.totalXp} XP · ${r.result.totalCalories} kcal`, 'gold');
      r.levelUps.forEach(l => P.toast(`${l.part.name} reached level ${l.to}`, 'gold'));
      if (r.overallUp) P.toast(`You're now level ${r.overallUp}`, 'gold');
      r.quests.forEach(q => P.toast(`Quest done: ${q.name} (+${q.xpReward} XP)`, 'gold'));
      r.achievements.forEach(a => P.toast(`${a.icon} ${a.name} unlocked`, 'gold'));
      r.newRecords.forEach(x => P.toast(`Personal best: ${x.name} ${x.amount} ${x.unit}`));
    },
    timer(left) { $('rest').hidden = !left; $('rest-left').textContent = P.mmss(left); },
  };

  App.mount(View);
})();
