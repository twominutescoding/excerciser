// ── helpers.js ── View-model helpers: derived numbers for rendering, workout/program actions ──
// Wraps Engine + Store so the UI never touches state rules directly.

const P = (() => {
  const DAY = 86400000;
  const addDays = (iso, n) => { const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const daysBetween = (a, b) => Math.floor((new Date(b) - new Date(a)) / DAY);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ── Lookups ──
  const exercises = s => [...DATA.EXERCISES, ...(s.customExercises || [])];
  const ex = (s, id) => exercises(s).find(e => e.id === id);
  const part = id => DATA.BODY_PARTS.find(p => p.id === id);
  const media = id => (typeof MEDIA !== 'undefined' && MEDIA[id]) || null;
  const musclesSorted = e => Object.entries(e.muscles).sort((a, b) => b[1] - a[1]);

  // ── Body parts with decay info (same rules as Charts.renderXpBar) ──
  function parts(s) {
    const today = Store.today();
    return DATA.BODY_PARTS.map(bp => {
      const st = s.bodyParts[bp.id] || { xp: 0, lastWorkout: null };
      const pr = Engine.xpProgress(st.xp);
      const daysSince = st.lastWorkout ? daysBetween(st.lastWorkout, today) : null;
      const willDecay = st.xp > 0 && (daysSince === null || daysSince >= DATA.DECAY_GRACE_DAYS);
      const minXp = Math.ceil(st.xp * DATA.DECAY_RATE);
      const decayPct = willDecay ? Math.max(0, Math.min(pr.percent, pr.xpNeeded ? (minXp / pr.xpNeeded) * 100 : 0)) : 0;
      return {
        ...bp, xp: st.xp, level: pr.level, pct: pr.percent,
        into: Math.round(pr.xpIntoLevel), needed: pr.xpNeeded,
        lastWorkout: st.lastWorkout, daysSince, willDecay, minXp,
        decayPct, decayLeft: Math.max(0, pr.percent - decayPct),
        value: pr.level + pr.percent / 100,
      };
    });
  }

  // ── Header numbers ──
  function header(s) {
    return {
      name: s.profile.name,
      level: Engine.overallLevel(s),
      hp: Math.round(s.health),
      form: Engine.computeForm(s),
      streak: streak(s),
      todayCal: todayCalories(s),
    };
  }

  function todayCalories(s) {
    const t = Store.today();
    return Math.round(s.workoutLog.filter(w => w.date === t).reduce((a, w) => a + (w.totalCalories || 0), 0));
  }

  function streak(s) {
    const dates = [...new Set(s.workoutLog.map(w => w.date))].sort().reverse();
    if (!dates.length) return 0;
    const t = Store.today();
    if (dates[0] !== t && dates[0] !== addDays(t, -1)) return 0;
    let n = 1;
    for (let i = 1; i < dates.length && dates[i] === addDays(dates[i - 1], -1); i++) n++;
    return n;
  }

  // ── Achievements with progress, grouped by category ──
  function achievements(s) {
    const st = Engine.achievementStats(s);
    return DATA.ACHIEVEMENTS.map(a => {
      const unlocked = s.achievements.includes(a.id);
      const cur = Math.min(a.target, Math.floor(st[a.stat] || 0));
      return { ...a, unlocked, cur: unlocked ? a.target : cur, pct: unlocked ? 100 : Math.round((cur / a.target) * 100) };
    });
  }

  function quests(s) {
    return (s.quests.items || []).map(q => {
      const t = DATA.QUEST_TEMPLATES.find(x => x.id === q.templateId);
      if (!t) return null;
      const progress = Math.min(Math.round(q.progress), t.targetXp);
      return { ...t, progress, completed: q.completed, pct: Math.min(100, (progress / t.targetXp) * 100), part: part(t.bodyPartId) };
    }).filter(Boolean);
  }

  // ── Stats per period (same windows as app.js) ──
  function period(s, p) {
    const days = { day: 0, week: 6, month: 29, year: 364 }[p] ?? 6;
    const cutoff = addDays(Store.today(), -days);
    const logs = s.workoutLog.filter(w => w.date >= cutoff);
    const calories = Math.round(logs.reduce((a, w) => a + (w.totalCalories || 0), 0));
    const bpXp = Object.fromEntries(DATA.MUSCLE_IDS.map(id => [id, 0]));
    const exMap = {};
    logs.forEach(w => w.exercises.forEach(e => {
      Object.entries(e.xpGained || {}).forEach(([k, v]) => { if (k in bpXp) bpXp[k] += v; });
      const m = exMap[e.id] || (exMap[e.id] = { id: e.id, name: e.name, unit: e.unit, amount: 0, cal: 0 });
      m.amount += e.amount; m.cal += e.calories || 0;
    }));
    const history = s.workoutLog.map((w, i) => ({ w, i })).filter(({ w }) => w.date >= cutoff).reverse().slice(0, 20);
    return {
      workouts: logs.length, calories, avg: logs.length ? Math.round(calories / logs.length) : 0,
      quests: s.questsCompleted || 0,
      bodyParts: DATA.BODY_PARTS.filter(bp => !bp.heart).map(bp => ({ ...bp, xp: bpXp[bp.id] })),
      maxBpXp: Math.max(1, ...Object.values(bpXp)),
      exercises: Object.values(exMap).sort((a, b) => b.cal - a.cal),
      history,
    };
  }

  // ── Calendar heatmap (new) ──
  function heatmap(s, weeks = 16) {
    const t = Store.today();
    const byDate = {};
    s.workoutLog.forEach(w => { byDate[w.date] = (byDate[w.date] || 0) + (w.totalCalories || 0); });
    const dow = (new Date(t + 'T00:00:00Z').getUTCDay() + 6) % 7; // Monday = 0
    const start = addDays(t, -(weeks * 7 - 1) + (6 - dow));
    const out = [];
    for (let i = 0; i < weeks * 7; i++) {
      const d = addDays(start, i);
      const cal = Math.round(byDate[d] || 0);
      out.push({ date: d, cal, future: d > t, tier: cal === 0 ? 0 : cal < 150 ? 1 : cal < 300 ? 2 : cal < 450 ? 3 : 4 });
    }
    return out;
  }

  // ── Personal records (new) ──
  function records(s) {
    const r = {};
    s.workoutLog.forEach(w => w.exercises.forEach(e => {
      if (!r[e.id] || e.amount > r[e.id].amount) r[e.id] = { id: e.id, name: e.name, unit: e.unit, amount: e.amount, date: w.date };
    }));
    return r;
  }

  // ── "Train next" suggestions from decay risk (new) ──
  function suggestions(s, n = 3) {
    const ps = parts(s).filter(p => p.xp > 0).sort((a, b) => (b.willDecay - a.willDecay) || (b.minXp - a.minXp));
    const pool = ps.length ? ps : parts(s).sort((a, b) => a.xp - b.xp);
    return pool.slice(0, n).map(p => ({
      part: p,
      exercises: exercises(s).filter(e => (e.muscles[p.id] || 0) >= 0.25).sort((a, b) => b.muscles[p.id] - a.muscles[p.id]).slice(0, 3),
    }));
  }

  // ── Live preview of XP/kcal for pending entries (new) ──
  function preview(s, entries) {
    const mult = s.health / DATA.HEALTH_MAX;
    const xp = {};
    let cal = 0;
    entries.forEach(({ exerciseId, amount }) => {
      const e = ex(s, exerciseId);
      if (!e || !(amount > 0)) return;
      const c = amount * e.calPerUnit;                         // XP weight
      cal += amount * Engine.kcalPerUnit(s, e);                 // real kcal for this body mass
      Object.entries(e.muscles).forEach(([k, pct]) => { xp[k] = (xp[k] || 0) + Math.round(c * pct * DATA.XP_MULTIPLIER * mult); });
    });
    return { cal: Math.round(cal), xp, total: Object.values(xp).reduce((a, b) => a + b, 0) };
  }

  // ── Actions (mirror app.js handlers) ──
  function logWorkout(s, entries) {
    entries = entries.filter(e => e.amount > 0);
    if (!entries.length) return { ok: false, msg: 'Enter an amount for at least one exercise!' };
    const before = Object.fromEntries(DATA.BODY_PART_IDS.map(id => [id, Engine.levelFromXp(s.bodyParts[id].xp)]));
    const overallBefore = Engine.overallLevel(s);
    const prevRecords = records(s);

    const result = Engine.processWorkout(s, entries);
    const completed = Engine.updateQuestProgress(s, result);
    completed.forEach(q => {
      const bonus = Math.round(q.xpReward / DATA.MUSCLE_IDS.length);
      DATA.MUSCLE_IDS.forEach(id => { s.bodyParts[id].xp += bonus; });
    });
    completed.push(...Engine.updateWeeklyQuests(s).completed);
    const unlocked = Engine.checkAchievements(s);
    Store.save(s);

    const levelUps = DATA.BODY_PART_IDS
      .map(id => ({ part: part(id), from: before[id], to: Engine.levelFromXp(s.bodyParts[id].xp) }))
      .filter(l => l.to > l.from);
    const newRecords = result.exercises.filter(e => prevRecords[e.id] && e.amount > prevRecords[e.id].amount);
    const totalXp = result.exercises.reduce((a, e) => a + Object.values(e.xpGained).reduce((x, y) => x + y, 0), 0);
    return {
      ok: true, result, totalXp, quests: completed, achievements: unlocked, levelUps, newRecords,
      overallUp: Engine.overallLevel(s) > overallBefore ? Engine.overallLevel(s) : 0,
    };
  }

  function lifestyle(s, type) {
    if (Engine.hasLifestyleToday(s, type)) return { ok: false, msg: 'Already logged for today!' };
    Store.addLifestyleEvent(s, type);
    Engine.applyLifestylePenalty(s, type);
    Engine.checkAchievements(s);
    Store.save(s);
    const hp = type === 'alcohol' ? DATA.HEALTH_ALCOHOL_PENALTY : DATA.HEALTH_SWEETS_PENALTY;
    return { ok: true, msg: `${type === 'alcohol' ? 'Alcohol' : 'Sweets'}! -${hp} HP` };
  }

  function addCustom(s, { name, type, unit, calPerUnit, weights }) {
    name = (name || '').trim();
    if (!name) return { ok: false, msg: 'Enter exercise name' };
    if (!weights.size) return { ok: false, msg: 'Select at least one muscle group' };
    const total = [...weights.values()].reduce((a, b) => a + b, 0);
    if (total <= 0) return { ok: false, msg: 'Set a weight > 0 for at least one muscle' };
    const muscles = {};
    weights.forEach((w, id) => { muscles[id] = Math.round((w / total) * 100) / 100; });
    if (type === 'cardio') muscles.cardio = 0.4;   // custom cardio trains the heart like the built-in ones
    Store.addCustomExercise(s, { id: 'custom_' + Date.now(), name, type, unit, calPerUnit: parseFloat(calPerUnit) || 0.5, muscles, custom: true });
    return { ok: true, msg: `Exercise "${name}" added!` };
  }

  function lastEntries(s) {
    const w = s.workoutLog[s.workoutLog.length - 1];
    return w ? w.exercises.map(e => ({ exerciseId: e.id, amount: e.amount })) : [];
  }

  function saveRoutine(s, name, entries) {
    s.routines = s.routines || [];
    s.routines.push({ id: 'r_' + Date.now(), name, entries: entries.map(e => ({ ...e })) });
    Store.save(s);
  }
  function deleteRoutine(s, id) { s.routines = (s.routines || []).filter(r => r.id !== id); Store.save(s); }

  // ── Programs (named templates with pre-planned sets) ──
  // program: { id, name, items: [{ exerciseId, sets: [n, n, n] }], lastDone }
  // activeRun: { programId, items: [{ exerciseId, sets: [{ v, done }] }] }
  function defaultSets(e) {
    if (e.unit === 'reps') return [10, 10, 10];
    return [e.unit === 'km' ? 3 : e.type === 'cardio' ? 20 : 1];
  }
  function splitAmount(e, amount) {
    if (e.unit !== 'reps') return [amount];
    const n = [3, 4, 2, 5].find(k => amount % k === 0 && amount / k <= 40) || 1;
    return Array(n).fill(amount / n);
  }
  const sumSets = sets => sets.reduce((a, b) => a + (typeof b === 'number' ? b : b.done ? b.v : 0), 0);

  // ── Duration: the guided workout's model (Coach), work per set at the exercise's pace + the user's rests ──
  // sets are plain numbers (programs) or { v, km, done } (today); open = only the unticked ones
  const COACH_DEF = { restSet: 45, restEx: 75, prep: 5, tempo: true, voice: true, sound: true, music: 'sunrise', musicVol: 0.35 };
  const coachCfg = s => ({ ...COACH_DEF, ...(s.coach || {}), musicFor: { ...((s.coach || {}).musicFor || {}) } });
  // Background music per program: own programs keep it on the program (copies take it along),
  // ready-made ones in coach.musicFor; anything else uses the default track. 'off' = silence.
  function musicFor(s, pid) {
    const p = pid && program(s, pid), c = coachCfg(s);
    return (p && !p.ready && p.music) || (pid && c.musicFor[pid]) || c.music;
  }
  function setMusicFor(s, pid, v) {
    const p = pid && program(s, pid);
    s.coach = coachCfg(s);
    if (p && !p.ready) p.music = v;
    else if (pid) s.coach.musicFor[pid] = v;
    else s.coach.music = v;
  }
  const repSec = (s, x) => (coachCfg(s).pace || {})[x.id] || x.sec || 3;
  function durationSec(s, items, open) {
    const c = coachCfg(s), q = [];
    items.forEach((it, i) => {
      const x = ex(s, it.exerciseId);
      if (x) it.sets.forEach(st => {
        const o = typeof st === 'number' ? { v: st } : st;
        if (!(open && o.done) && (o.v > 0 || o.km > 0)) q.push({ i, x, o });
      });
    });
    return q.reduce((a, { i, x, o }, n) => {
      const work = x.unit === 'min' ? (o.v || o.km / (x.dist || 9) * 60) * 60 : o.v * repSec(s, x);
      const next = q[n + 1];
      return a + work + (next ? (next.i !== i ? c.restEx : c.restSet) : 0);
    }, q.length ? c.prep : 0);
  }
  const durationMin = (s, items, open) => Math.max(1, Math.round(durationSec(s, items, open) / 60));

  function programStats(s, p) {
    const entries = p.items.map(it => ({ exerciseId: it.exerciseId, amount: sumSets(it.sets) }));
    const pv = preview(s, entries);
    const fading = new Set(parts(s).filter(x => x.willDecay).map(x => x.id));
    const hits = new Set();
    p.items.forEach(it => {
      const e = ex(s, it.exerciseId);
      if (e) Object.entries(e.muscles).forEach(([k, v]) => { if (v >= 0.25) hits.add(k); });
    });
    const trains = DATA.BODY_PART_IDS.filter(k => hits.has(k)).map(k => ({ ...part(k), fading: fading.has(k) }));
    return { xp: pv.total, cal: pv.cal, min: p.items.length ? durationMin(s, p.items) : 0, sets: p.items.reduce((a, it) => a + it.sets.length, 0), trains, fading: trains.filter(t => t.fading) };
  }

  // ── Today's workout: one per day, every ticked set is logged at once ──
  // activeRun: { id, date, programIds, items: [{ exerciseId, sets: [{ v, done, amt, xp, cal }] }] }
  // Ticked sets merge into one workoutLog entry tagged live = run.id (one exercise row per exercise).
  function ensureToday(s) {
    const t = Store.today(), r = s.activeRun;
    if (r && r.date === t) return r;
    if (r && !r.date) {
      // Older run format: ticks there were never logged, so they start unticked
      r.id = 'w_' + Date.now(); r.date = t;
      r.programIds = r.programId ? [r.programId] : [];
      delete r.programId;
      r.items.forEach(it => it.sets.forEach(st => { st.done = false; }));
      return r;
    }
    return (s.activeRun = { id: 'w_' + Date.now(), date: t, programIds: [], items: [] });
  }

  // Appends sets to the exercise's row (or a new row); returns refs [[i, k], …] of the new sets
  function addToToday(s, exerciseId, sets) {
    const run = ensureToday(s);
    let i = run.items.findIndex(it => it.exerciseId === exerciseId);
    if (i < 0) { run.items.push({ exerciseId, sets: [] }); i = run.items.length - 1; }
    const it = run.items[i], k0 = it.sets.length;
    sets.forEach(v => it.sets.push({ v, done: false }));
    return sets.map((_, n) => [i, k0 + n]);
  }

  function addProgramToToday(s, p) {
    const run = ensureToday(s);
    p.items.forEach(it => { if (ex(s, it.exerciseId)) addToToday(s, it.exerciseId, it.sets); });
    if (!run.programIds.includes(p.id)) run.programIds.push(p.id);
  }

  function logSets(s, refs) {
    const run = ensureToday(s);
    const before = Object.fromEntries(DATA.BODY_PART_IDS.map(id => [id, Engine.levelFromXp(s.bodyParts[id].xp)]));
    const overallBefore = Engine.overallLevel(s);
    const prevRecords = records(s);
    const gained = [];
    refs.forEach(([i, k]) => {
      const it = run.items[i], st = it && it.sets[k];
      if (!st || st.done || !(st.v > 0 || st.km > 0)) return;
      const w = Engine.processWorkout(s, [{ exerciseId: it.exerciseId, amount: st.v, km: st.km }]);
      s.workoutLog.pop();                       // merged into the live entry below
      const x = w.exercises[0];
      if (!x) return;
      const stp = Math.round(workoutSteps(s, x));            // per set, so mixed km / no-km sets keep their own speed
      if (stp) x.steps = stp;
      Object.assign(st, { done: true, v: x.amount, amt: x.amount, xp: { ...x.xpGained }, cal: x.calories, steps: stp || undefined });
      st.sid = st.sid || 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const rec = { sid: st.sid, amount: x.amount, calories: x.calories, xp: { ...x.xpGained }, ...(x.km ? { km: x.km } : {}), ...(stp ? { steps: stp } : {}), ...(st.time ? { time: st.time } : {}) };
      let live = s.workoutLog.find(l => l.live === run.id);
      if (!live) { live = { date: w.date, live: run.id, exercises: [], totalCalories: 0 }; s.workoutLog.push(live); }
      const m = live.exercises.find(e => e.id === x.id);
      if (m) {
        m.amount = Math.round((m.amount + x.amount) * 100) / 100;
        m.calories = Math.round((m.calories + x.calories) * 10) / 10;
        if (x.km) m.km = Math.round(((m.km || 0) + x.km) * 100) / 100;
        if (x.steps) m.steps = (m.steps || 0) + x.steps;
        Object.entries(x.xpGained).forEach(([bp, v]) => { m.xpGained[bp] = (m.xpGained[bp] || 0) + v; });
        (m.sets = m.sets || []).push(rec);
      } else live.exercises.push({ ...x, xpGained: { ...x.xpGained }, sets: [rec] });
      live.totalCalories = Math.round(live.exercises.reduce((a, e) => a + (e.calories || 0), 0));
      gained.push(x);
    });
    if (!gained.length) return { ok: false, msg: 'Enter an amount first' };

    const completed = Engine.updateQuestProgress(s, { exercises: gained });
    completed.forEach(q => {
      const bonus = Math.round(q.xpReward / DATA.MUSCLE_IDS.length);
      DATA.MUSCLE_IDS.forEach(id => { s.bodyParts[id].xp += bonus; });
    });
    completed.push(...Engine.updateWeeklyQuests(s).completed);
    run.programIds.forEach(pid => { const p = (s.programs || []).find(x => x.id === pid); if (p) p.lastDone = run.date; });
    const unlocked = Engine.checkAchievements(s);
    Store.save(s);

    const live = s.workoutLog.find(l => l.live === run.id);
    const ids = [...new Set(gained.map(x => x.id))];
    const newRecords = ids.map(id => live.exercises.find(e => e.id === id))
      .filter(e => e && prevRecords[e.id] && prevRecords[e.id].date !== run.date && e.amount > prevRecords[e.id].amount);
    return {
      ok: true,
      result: { totalCalories: Math.round(gained.reduce((a, x) => a + x.calories, 0)), exercises: gained },
      totalXp: gained.reduce((a, x) => a + Object.values(x.xpGained).reduce((p, q) => p + q, 0), 0),
      quests: completed, achievements: unlocked, newRecords,
      levelUps: DATA.BODY_PART_IDS.map(id => ({ part: part(id), from: before[id], to: Engine.levelFromXp(s.bodyParts[id].xp) })).filter(l => l.to > l.from),
      overallUp: Engine.overallLevel(s) > overallBefore ? Engine.overallLevel(s) : 0,
    };
  }

  // Untick: take exactly that set's XP / kcal / amount back out of the live entry
  function unlogSets(s, refs) {
    const run = ensureToday(s);
    const out = { revertedQuests: [], removedAchievements: [] };
    refs.forEach(([i, k]) => {
      const it = run.items[i], st = it && it.sets[k];
      if (!st || !st.done) return;
      const wi = s.workoutLog.findIndex(l => l.live === run.id);
      const ei = wi < 0 ? -1 : s.workoutLog[wi].exercises.findIndex(e => e.id === it.exerciseId);
      if (ei >= 0 && st.xp) {
        const entry = s.workoutLog[wi].exercises[ei];
        const r = Engine.rollbackExercise(s, wi, ei, { amount: st.amt ?? st.v, calories: st.cal || 0, xpGained: st.xp });
        if (st.km && entry.km) entry.km = Math.max(0, Math.round((entry.km - st.km) * 100) / 100) || undefined;
        if (st.steps && entry.steps) entry.steps = Math.max(0, entry.steps - st.steps) || undefined;
        if (entry.sets) entry.sets = entry.sets.filter(r => r.sid !== st.sid);
        if (r) { out.revertedQuests.push(...r.revertedQuests); out.removedAchievements.push(...r.removedAchievements); }
      }
      st.done = false; delete st.amt; delete st.xp; delete st.cal; delete st.steps; delete st.time;
    });
    out.revertedQuests.push(...Engine.updateWeeklyQuests(s).reverted);
    Store.save(s);
    return out;
  }

  // After a journal rollback of a live entry: its sets are no longer logged
  function forgetLogged(s, exerciseId) {
    const run = s.activeRun;
    if (!run) return;
    run.items.filter(it => it.exerciseId === exerciseId).forEach(it => it.sets.forEach(st => {
      if (st.done) { st.done = false; delete st.amt; delete st.xp; delete st.cal; delete st.steps; delete st.time; }
    }));
  }

  function rollback(s, wi, ei) { const r = Engine.rollbackExercise(s, wi, ei); if (r) r.revertedQuests.push(...Engine.updateWeeklyQuests(s).reverted); return r; }

  // ── Delete one logged set from the journal (any day) ──
  // Sets of today's live run are unticked there; older entries shrink by that set's own record.
  // Entries logged before per-set records existed count as one set.
  function logSetsOf(e) { return e.sets && e.sets.length ? e.sets : [{ amount: e.amount, calories: e.calories, xp: e.xpGained, km: e.km, steps: e.steps }]; }
  function deleteLogSet(s, wi, ei, si) {
    const w = s.workoutLog[wi], e = w && w.exercises[ei], recs = e && logSetsOf(e), rec = recs && recs[si];
    if (!rec) return null;
    const run = s.activeRun;
    if (rec.sid && run && w.live === run.id) {
      for (let i = 0; i < run.items.length; i++) {
        const k = run.items[i].sets.findIndex(st => st.sid === rec.sid && st.done);
        if (k >= 0) return { ...unlogSets(s, [[i, k]]), exercise: e };
      }
    }
    if (recs.length < 2) { const r = rollback(s, wi, ei); if (r && w.live && run && w.live === run.id) forgetLogged(s, e.id); return r; }
    const r = Engine.rollbackExercise(s, wi, ei, { amount: rec.amount, calories: rec.calories || 0, xpGained: rec.xp });
    if (!r) return null;
    if (rec.km && e.km) e.km = Math.max(0, Math.round((e.km - rec.km) * 100) / 100) || undefined;
    if (rec.steps && e.steps) e.steps = Math.max(0, e.steps - rec.steps) || undefined;
    e.sets = e.sets.filter((_, n) => n !== si);
    r.revertedQuests.push(...Engine.updateWeeklyQuests(s).reverted);
    Store.save(s);
    return r;
  }
  // ── Delete every workout logged on a date (watch data stays) ──
  function deleteDay(s, date) {
    const out = { revertedQuests: [], removedAchievements: [], count: 0 };
    const run = s.activeRun;
    for (let wi = s.workoutLog.length - 1; wi >= 0; wi--) {
      const w = s.workoutLog[wi];
      if (w.date !== date) continue;
      for (let ei = w.exercises.length - 1; ei >= 0; ei--) {
        const id = w.exercises[ei].id, live = run && w.live === run.id;
        const r = Engine.rollbackExercise(s, wi, ei);
        if (!r) continue;
        out.count++; out.revertedQuests.push(...r.revertedQuests); out.removedAchievements.push(...r.removedAchievements);
        if (live) forgetLogged(s, id);
        if (r.workoutDeleted) break;
      }
    }
    out.revertedQuests.push(...Engine.updateWeeklyQuests(s).reverted);
    Store.save(s);
    return out;
  }

  function todayStats(s) {
    const run = s.activeRun && s.activeRun.date === Store.today() ? s.activeRun : { items: [] };
    let all = 0, done = 0, xp = 0, cal = 0;
    const muscles = {};
    run.items.forEach(it => it.sets.forEach(st => {
      all++;
      if (!st.done) return;
      done++; cal += st.cal || 0;
      Object.entries(st.xp || {}).forEach(([k, v]) => { muscles[k] = (muscles[k] || 0) + v; xp += v; });
    }));
    const pv = preview(s, run.items.map(it => ({ exerciseId: it.exerciseId, amount: it.sets.reduce((a, st) => a + (st.done ? 0 : st.v), 0) })));
    return { all, done, xp, cal: Math.round(cal), muscles, left: pv.total, calLeft: pv.cal, minLeft: all > done ? durationMin(s, run.items, true) : 0 };
  }

  // Two ready-made programs so a new user has something to start from
  function starterPrograms() {
    const p = (id, name, items) => ({ id, name, lastDone: null, items: items.map(([exerciseId, ...sets]) => ({ exerciseId, sets })) });
    return [
      p('p_starter_db', 'Upper body · Dumbbells', [['pushups', 12, 12, 10], ['db_bench_press', 12, 10, 10], ['db_one_arm_row', 12, 12, 12], ['db_arnold_press', 10, 10, 8], ['db_bicep_curl', 12, 10, 10], ['db_overhead_tricep_ext', 12, 12, 10], ['plank', 1, 1]]),
      p('p_starter_bw', 'Full body · No equipment', [['jumping_jacks', 50], ['squats', 20, 20, 15], ['wide_pushups', 12, 12, 10], ['reverse_pushups', 12, 12], ['walking_lunges', 20, 20], ['glute_bridge', 20, 20], ['bicycle_crunch', 30, 30], ['burpees', 10, 10]]),
    ];
  }

  // Ready-made programs (DATA.READY_PROGRAMS) in program shape, flagged ready: read-only, never in s.programs.
  // Programs with a kcal target scale their sets to the user's body mass so they burn about that much.
  const READY = DATA.READY_PROGRAMS.map(r => ({ ...r, ready: true, lastDone: null, items: r.items.map(([exerciseId, ...sets]) => ({ exerciseId, sets })) }));
  function ready(s) {
    return READY.map(r => {
      if (!r.kcal) return r;
      const f = r.kcal / preview(s, r.items.map(it => ({ exerciseId: it.exerciseId, amount: sumSets(it.sets) }))).cal;
      const scale = (x, v) => (x.unit === 'min' ? Math.max(0.5, Math.round(v * f * 2) / 2) : Math.max(1, Math.round(v * f)));
      return { ...r, items: r.items.map(it => ({ exerciseId: it.exerciseId, sets: it.sets.map(v => scale(ex(s, it.exerciseId), v)) })) };
    });
  }
  const program = (s, id) => (s.programs || []).find(p => p.id === id) || ready(s).find(p => p.id === id);

  // ── Daily energy. Watch entries (steps, total kcal) have priority over estimates.
  // Active = steps (net walking cost above rest) + exercises logged here;
  // resting = watch total − active, or BMR (so far, for today) when there is no watch total.
  const STEPS_PER_MIN = 100;
  const kcalPerStep = s => (DATA.MET.walk[0] - 1) * 3.5 * Engine.bodyMass(s) / 200 / STEPS_PER_MIN;
  function workoutSteps(s, x) {
    const d = ex(s, x.id);
    if (!d || !(x.amount > 0)) return 0;
    if (d.dist) return x.amount * DATA.cadence(x.km ? x.km / (x.amount / 60) : d.dist);
    return d.cadence ? x.amount * d.cadence : 0;
  }
  function dayEnergy(s, date = Store.today(), draft = null, now = new Date()) {
    const w = draft || (s.daily && s.daily[date]) || {};
    const steps = +w.steps || 0, watch = +w.total || 0, bmr = body(s).bmr;
    const logs = s.workoutLog.filter(x => x.date === date);
    const exercise = Math.round(logs.reduce((a, x) => a + (x.totalCalories || 0), 0));
    // The watch also counted the steps of runs and walks logged here: only the rest count as steps
    const inWorkouts = steps ? Math.min(steps, Math.round(logs.reduce((a, l) => a + l.exercises.reduce((b, x) => b + (x.steps ?? workoutSteps(s, x)), 0), 0))) : 0;
    const stepsKcal = Math.round((steps - inWorkouts) * kcalPerStep(s)), active = exercise + stepsKcal;
    const isToday = date === Store.today();
    let total = null, resting = null;
    if (watch) { total = Math.max(watch, active); resting = total - active; }
    else if (bmr) { resting = Math.round(bmr * (isToday ? (now.getHours() * 60 + now.getMinutes()) / 1440 : 1)); total = resting + active; }
    return { date, isToday, steps, inWorkouts, exercise, stepsKcal, active, resting, total, bmr, watch: !!watch };
  }
  // Watch steps (minus those already in logged runs and walks) train the heart like walking at half weight
  function stepsCardioXp(s, date, steps) {
    const walk = ex(s, 'walking'), net = Math.max(0, steps - dayEnergy(s, date, { steps }).inWorkouts);
    return Math.round(net / STEPS_PER_MIN * walk.calPerUnit * DATA.STEP_CARDIO * DATA.XP_MULTIPLIER);
  }
  // Saves a day's watch data; returns the change in cardio XP
  function setDaily(s, date, steps, total, im) {
    s.daily = s.daily || {};
    const prev = (s.daily[date] && s.daily[date].cardioXp) || 0;
    const v = { steps: Math.max(0, Math.round(+steps || 0)), total: Math.max(0, Math.round(+total || 0)) };
    if (+im > 0) v.im = Math.round(+im);
    const xp = v.steps ? stepsCardioXp(s, date, v.steps) : 0;
    if (xp) v.cardioXp = xp;
    if (v.steps || v.total || v.im) s.daily[date] = v; else delete s.daily[date];
    const bp = s.bodyParts.cardio;
    if (bp) {
      bp.xp = Math.max(0, bp.xp + xp - prev);
      if (xp && (!bp.lastWorkout || date > bp.lastWorkout)) { bp.lastWorkout = date; bp.lastDecayApplied = null; }
    }
    return xp - prev;
  }
  // One-time: give the heart its XP for cardio already logged (entries, per-set records, today's ticks)
  function migrateCardio(s) {
    if (s.cardioV1) return;
    const bp = s.bodyParts.cardio, cx = (id, amount) => { const x = ex(s, id), f = x && x.muscles.cardio; return f ? Math.round(amount * x.calPerUnit * f * DATA.XP_MULTIPLIER) : 0; };
    let last = null;
    s.workoutLog.forEach(w => w.exercises.forEach(e => {
      const xp = cx(e.id, e.amount);
      if (!xp || (e.xpGained && e.xpGained.cardio)) return;
      e.xpGained = { ...(e.xpGained || {}), cardio: xp }; bp.xp += xp;
      (e.sets || []).forEach(r => { const v = cx(e.id, r.amount); if (v) r.xp = { ...(r.xp || {}), cardio: v }; });
      if (!last || w.date > last) last = w.date;
    }));
    (s.activeRun ? s.activeRun.items : []).forEach(it => it.sets.forEach(st => { if (st.done && st.xp && !st.xp.cardio) { const v = cx(it.exerciseId, st.amt ?? st.v); if (v) st.xp.cardio = v; } }));
    if (last) { bp.lastWorkout = last; bp.lastDecayApplied = Store.today(); }   // no retroactive decay
    s.cardioV1 = true;
    Store.save(s);
  }
  const dailyDates = s => Object.keys(s.daily || {}).sort().reverse();

  // ── Profile: body mass for kcal, BMI, BMR (Mifflin-St Jeor) ──
  function body(s) {
    const p = s.profile || {}, w = +p.weight, h = +p.height, a = +p.age;
    const bmi = w && h ? w / (h / 100) ** 2 : null;
    const cls = bmi == null ? null : bmi < 18.5 ? ['Underweight', '#3b82c4'] : bmi < 25 ? ['Healthy weight', 'var(--good)'] : bmi < 30 ? ['Overweight', 'var(--decay)'] : ['Obesity', 'var(--bad)'];
    const bmr = w && h && a && p.sex ? Math.round(10 * w + 6.25 * h - 5 * a + (p.sex === 'f' ? -161 : 5)) : null;
    return { weight: w || null, height: h || null, age: a || null, sex: p.sex || '', bmi, bmiClass: cls, bmr, mass: Engine.bodyMass(s) };
  }

  function migratePrograms(s) {
    if (s.programs) return;
    if (!(s.routines || []).length) { s.programs = starterPrograms(); return; }
    s.programs = (s.routines || []).map(r => ({
      id: r.id, name: r.name, lastDone: null,
      items: r.entries.filter(e => ex(s, e.exerciseId)).map(e => ({ exerciseId: e.exerciseId, sets: splitAmount(ex(s, e.exerciseId), e.amount) })),
    }));
  }

  // ── Radar chart as SVG string, styled by CSS classes ──
  function radarSVG(s, { size = 320, pad = 46, maxLevel = 10, rings = [0.2, 0.5, 0.8, 1], shape = 'polygon' } = {}) {
    const ps = parts(s).filter(p => !p.heart);
    const n = ps.length, c = size / 2, R = c - pad, a0 = -Math.PI / 2, step = (2 * Math.PI) / n;
    const pt = (i, r) => [c + r * Math.cos(a0 + i * step), c + r * Math.sin(a0 + i * step)].map(v => v.toFixed(1)).join(',');
    let g = '';
    rings.forEach(f => {
      g += shape === 'circle'
        ? `<circle class="radar-grid" cx="${c}" cy="${c}" r="${(R * f).toFixed(1)}" fill="none"/>`
        : `<polygon class="radar-grid" fill="none" points="${ps.map((_, i) => pt(i, R * f)).join(' ')}"/>`;
    });
    ps.forEach((p, i) => {
      const [x, y] = pt(i, R).split(',');
      g += `<line class="radar-axis" x1="${c}" y1="${c}" x2="${x}" y2="${y}"/>`;
      const [lx, ly] = pt(i, R + 22).split(',');
      g += `<text class="radar-label" x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="middle">${p.name}<tspan class="radar-lvl" x="${lx}" dy="1.15em">${p.level}</tspan></text>`;
    });
    const pts = ps.map((p, i) => pt(i, Math.max(R * 0.03, R * Math.min(1, p.value / maxLevel))));
    g += `<polygon class="radar-area" points="${pts.join(' ')}"/>`;
    pts.forEach(p => { const [x, y] = p.split(','); g += `<circle class="radar-dot" cx="${x}" cy="${y}" r="3"/>`; });
    return `<svg class="radar" viewBox="0 0 ${size} ${size}" role="img" aria-label="Body part levels">${g}</svg>`;
  }

  // ── Toast ──
  function toast(msg, kind = '') {
    const box = document.getElementById('toasts');
    if (!box) return;
    const t = document.createElement('div');
    t.className = `toast ${kind ? 'toast--' + kind : ''}`;
    t.textContent = msg;
    box.appendChild(t);
    while (box.children.length > 4) box.firstChild.remove();   // keep bursts (level-ups, quests…) readable
    setTimeout(() => t.classList.add('toast--out'), 2800);
    setTimeout(() => t.remove(), 3200);
  }

  // ── In-page confirm (window.confirm is unavailable in artifacts) ──
  function confirmDialog(html, onYes) {
    const dlg = document.getElementById('confirm');
    dlg.querySelector('[data-confirm-body]').innerHTML = html;
    dlg.hidden = false;
    const done = yes => { dlg.hidden = true; dlg.onclick = null; if (yes) onYes(); };
    dlg.onclick = e => {
      const b = e.target.closest('[data-confirm]');
      if (b) done(b.dataset.confirm === 'yes');
      else if (e.target === dlg) done(false);
    };
  }

  // ── Rest timer (new) ──
  const timer = (() => {
    let left = 0, total = 0, id = null, cb = () => {};
    const tick = () => { left = Math.max(0, left - 1); cb(left, total); if (!left) { clearInterval(id); id = null; try { navigator.vibrate && navigator.vibrate(300); } catch (e) {} } };
    return {
      start(sec) { clearInterval(id); left = total = sec; cb(left, total); id = setInterval(tick, 1000); },
      add(sec) { left += sec; total = Math.max(total, left); cb(left, total); if (!id) id = setInterval(tick, 1000); },
      stop() { clearInterval(id); id = null; left = 0; cb(0, total); },
      onChange(f) { cb = f; },
      get running() { return !!id; },
    };
  })();
  const mmss = sec => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

  const fmtDate = iso => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
  const unitLabel = u => ({ reps: 'reps', min: 'min', km: 'km' }[u] || u);

  return {
    esc, addDays, exercises, ex, part, media, musclesSorted,
    parts, header, todayCalories, streak, achievements, quests, period, heatmap, records, suggestions, preview,
    logWorkout, lifestyle, addCustom, lastEntries, saveRoutine, deleteRoutine,
    rollback, deleteLogSet, deleteDay, logSetsOf,
    weekly: s => Engine.weeklyQuests(s),
    deleteCustom: (s, id) => Store.deleteCustomExercise(s, id),
    defaultSets, splitAmount, sumSets, programStats, COACH_DEF, coachCfg, musicFor, setMusicFor, repSec, durationSec, durationMin, migratePrograms, program, ready, body, dayEnergy, setDaily, dailyDates, migrateCardio,
    kcal: (s, x) => Engine.kcalPerUnit(s, x), cardioWeek: s => Engine.cardioWeek(s), kcalMin: (s, x) => Engine.kcalPerMin(s, x),
    ensureToday, addToToday, addProgramToToday, logSets, unlogSets, forgetLogged, todayStats,
    radarSVG, toast, confirmDialog, timer, mmss, fmtDate, unitLabel, starterPrograms,
  };
})();
