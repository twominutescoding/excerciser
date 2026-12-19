// ── app.js ── Controller: sign-in flow, UI state and every data-action ──
// The view (view.js) only renders; it supplies:
//   View.screen(name)          'login' | 'loading' | 'onboard' | 'app'
//   View.render(ctx)           full render of the current tab
//   View.renderPlan(ctx, o)    workout tab only (o.keepInputs: refresh totals, keep inputs)
//   View.renderList(ctx)       library list only
//   View.openExercise / openAddTo / openPicker / renderPickList
//   View.decay(report), View.celebrate(result), View.timer(left, total)

const App = (() => {
  const ctx = {
    S: null,
    user: null,               // { email, name, picture }
    tab: 'body',
    ftype: 'all',
    fmuscle: 'all',
    sort: 'default',          // library + picker: 'default' | 'kcal' (most kcal per minute first)
    query: '',
    period: 'week',
    focusPart: null,
    ce: { open: false, weights: new Map() },
    prog: { mode: 'list', id: null },                                   // 'list' (today + programs) | 'edit' (a program)
    pick: { target: null, sel: new Set(), query: '', type: 'all' },     // exercise picker: 'edit' | 'run' (today)
  };
  let V = null;

  function filtered() {
    let list = P.exercises(ctx.S);
    if (ctx.ftype !== 'all') list = list.filter(e => e.type === ctx.ftype);
    if (ctx.fmuscle !== 'all') list = list.filter(e => e.muscles && e.muscles[ctx.fmuscle]);
    if (ctx.query) list = list.filter(e => e.name.toLowerCase().includes(ctx.query.toLowerCase()));
    if (ctx.sort === 'kcal') list = [...list].sort((a, b) => (P.kcalMin(ctx.S, b) || 0) - (P.kcalMin(ctx.S, a) || 0));
    if (ctx.sort === 'muscle' && ctx.fmuscle !== 'all') list = [...list].sort((a, b) => b.muscles[ctx.fmuscle] - a.muscles[ctx.fmuscle]);
    return list;
  }

  // ── Sign-in & boot ──

  function mount(view) {
    V = view;
    _bind();
    const user = Auth.check();
    user ? _onLogin(user) : _showLogin();
  }

  function _showLogin() {
    V.screen('login');
    const wait = setInterval(() => {
      if (typeof google === 'undefined' || !google.accounts) return;
      clearInterval(wait);
      Auth.initGoogleButton('google-signin-btn', async response => {
        const user = await Auth.handleCredential(response);
        if (user) _onLogin(user);
      });
    }, 100);
  }

  async function _onLogin(user) {
    ctx.user = user;
    V.screen('loading');
    Store.initFirestore(user.email);
    await Auth.restoreFirebaseAuth();
    // Cloud first; the local cache covers offline starts
    ctx.S = (await Store.loadFromCloud()) || Store.load();
    if (!ctx.S.profile.name) {
      V.screen('onboard');
      const input = document.getElementById('hero-name');
      if (input && !input.value && user.name) input.value = user.name.split(' ')[0];
      return;
    }
    _boot();
  }

  function _boot() {
    const S = ctx.S;
    P.migratePrograms(S);
    P.migrateCardio(S);
    P.ensureToday(S);
    const decay = Engine.applyDecay(S);
    Engine.computeHealth(S);
    Engine.generateDailyQuests(S);
    Engine.generateWeeklyQuests(S);
    Engine.updateWeeklyQuests(S);
    Engine.checkAchievements(S);              // silent catch-up, e.g. when new achievements ship
    const today = Store.today();
    const showDecay = decay.totalLost > 0 && S.lastDecayReportDate !== today;
    if (showDecay) S.lastDecayReportDate = today;
    Store.save(S);
    const ts = P.todayStats(S);
    if (ts.done < ts.all) ctx.tab = 'today';
    V.screen('app');
    rerender();
    if (showDecay) V.decay(decay);
  }

  function rerender() { V.render(ctx); }

  const _prog = id => P.program(ctx.S, id);                             // own or ready-made
  const _editing = () => ctx.prog.mode === 'edit' && !!_prog(ctx.prog.id) && !_prog(ctx.prog.id).ready;
  // What set/item actions edit: the program being edited, otherwise today's workout
  const _target = () => (_editing() ? _prog(ctx.prog.id) : ctx.S.activeRun);
  const _runItems = () => ctx.S.activeRun.items.map(it => ({ exerciseId: it.exerciseId, sets: it.sets.map(x => x.v) }));
  function _go(tab) { ctx.tab = tab; if (tab === 'today') ctx.prog = { mode: 'list', id: null }; rerender(); scrollTo({ top: 0 }); }
  function _reverted(r) {
    r.revertedQuests.forEach(q => P.toast(`Quest "${q.name}" back in progress`, 'bad'));
    r.removedAchievements.forEach(a => P.toast(`Achievement removed: ${a.icon} ${a.name}`, 'bad'));
  }
  // A done set changed (e.g. 8 reps instead of 10): log it again with the new amount, keeping its guided-workout time
  function _editDone(i, k, v, km) {
    const it = ctx.S.activeRun.items[i], st = it.sets[k];
    if (v === st.v && km === st.km) return rerender();
    const time = st.time;
    _reverted(P.unlogSets(ctx.S, [[i, k]]));
    st.v = v; if (km) st.km = km; else delete st.km;
    if (time) st.time = time;
    const res = P.logSets(ctx.S, [[i, k]]);
    if (!res.ok) P.toast(res.msg, 'info');
    else P.toast(`${P.ex(ctx.S, it.exerciseId).name}: set ${k + 1} → ${v}`, 'info');
    rerender();
  }
  function _sheetToToday(id, log) {
    const e = P.ex(ctx.S, id);
    const sets = Math.max(1, Math.min(20, +document.getElementById('ql-sets').value || 1));
    const per = Math.max(0, parseFloat(document.getElementById('ql-per').value) || 0);
    if (!per) return P.toast('Enter an amount first', 'info');
    const refs = P.addToToday(ctx.S, id, Array(e.unit === 'reps' ? sets : 1).fill(per));
    _closeSheet();
    if (!log) { Store.save(ctx.S); rerender(); return P.toast(`${e.name} added to today`); }
    const res = P.logSets(ctx.S, refs);
    rerender();
    if (res.ok) V.celebrate(res);
  }
  function _saveRerender() { Store.save(ctx.S); rerender(); }
  const _newProgram = () => ({ id: 'p_' + Date.now(), name: `Program ${ctx.S.programs.length + 1}`, items: [], lastDone: null });
  // Profile fields save as you type; out-of-range numbers are ignored until they make sense
  const PROF = { 'prof-weight': ['weight', 30, 250], 'prof-height': ['height', 120, 230], 'prof-age': ['age', 12, 100] };
  function _profileInput(t) {
    const p = ctx.S.profile;
    if (t.id === 'prof-name') { if (!t.value.trim()) return; p.name = t.value.trim().slice(0, 30); }
    else if (t.id === 'prof-sex') p.sex = t.value;
    else if (PROF[t.id]) {
      const [k, lo, hi] = PROF[t.id], v = parseFloat(t.value);
      if (t.value === '') delete p[k]; else if (v >= lo && v <= hi) p[k] = Math.round(v * 10) / 10; else return;
    }
    Store.save(ctx.S);
    V.renderProfileStats(ctx);
    rerender();
  }
  const _closeSheet = () => { document.getElementById('sheet').hidden = true; };

  // ── Actions ──
  const actions = {
    start() {
      const input = document.getElementById('hero-name');
      const name = input.value.trim();
      if (!name) return input.focus();
      ctx.S.profile.name = name;
      ctx.S.profile.createdAt = Store.today();
      Store.save(ctx.S);
      _boot();
    },
    logout() { Auth.logout(); },

    tab(b) { ctx.tab = b.dataset.tab; rerender(); scrollTo({ top: 0 }); },
    ftype(b) { ctx.ftype = b.dataset.type; rerender(); },
    fmuscle(b) { ctx.fmuscle = b.dataset.muscle; rerender(); },
    part(b) { ctx.focusPart = ctx.focusPart === b.dataset.part ? null : b.dataset.part; rerender(); },
    info(b) { V.openExercise(ctx, b.dataset.id); },
    period(b) { ctx.period = b.dataset.period; rerender(); },

    life(b) {
      const r = P.lifestyle(ctx.S, b.dataset.type);
      P.toast(r.msg, r.ok ? 'bad' : 'info');
      rerender();
    },

    // ── Custom exercises ──
    'ce-open'() { ctx.ce.open = !ctx.ce.open; rerender(); },
    'ce-cancel'() { ctx.ce.open = false; ctx.ce.weights.clear(); rerender(); },
    'ce-muscle'(b) {
      const id = b.dataset.id;
      ctx.ce.weights.has(id) ? ctx.ce.weights.delete(id) : ctx.ce.weights.set(id, 50);
      _keepForm(rerender);
    },
    'ce-even'() {
      const w = Math.round(100 / (ctx.ce.weights.size || 1));
      [...ctx.ce.weights.keys()].forEach(k => ctx.ce.weights.set(k, w));
      _keepForm(rerender);
    },
    'ce-save'() {
      const val = id => document.getElementById(id).value;
      const r = P.addCustom(ctx.S, { name: val('ce-name'), type: val('ce-type'), unit: val('ce-unit'), calPerUnit: val('ce-cal'), weights: ctx.ce.weights });
      P.toast(r.msg, r.ok ? '' : 'info');
      if (!r.ok) return;
      ctx.ce = { open: false, weights: new Map() };
      rerender();
    },
    'ce-del'(b) {
      const e = P.ex(ctx.S, b.dataset.id);
      P.confirmDialog(`<strong>Delete "${P.esc(e.name)}"?</strong><p>Logged history keeps its XP. It is also removed from your programs.</p>`, () => {
        P.deleteCustom(ctx.S, e.id);
        ctx.S.programs.forEach(p => { p.items = p.items.filter(it => it.exerciseId !== e.id); });
        ctx.S.activeRun.items = ctx.S.activeRun.items.filter(it => it.exerciseId !== e.id || it.sets.some(st => st.done));
        _saveRerender();
      });
    },

    'set-del-log'(b) {
      const wi = +b.dataset.w, ei = +b.dataset.e, si = +b.dataset.s, w = ctx.S.workoutLog[wi], x = w && w.exercises[ei], r0 = x && P.logSetsOf(x)[si];
      if (!r0) return;
      P.confirmDialog(`<strong>Delete this set?</strong><p>${P.esc(x.name)}: ${r0.amount} ${x.unit} from ${P.fmtDate(w.date)}. Its XP and calories are removed.</p>`, () => {
        const r = P.deleteLogSet(ctx.S, wi, ei, si);
        if (!r) return;
        _reverted(r);
        P.toast(`Set deleted: ${x.name}`, 'bad');
        rerender();
      });
    },
    'day-del'(b) {
      const date = b.dataset.date;
      P.confirmDialog(`<strong>Delete ${P.fmtDate(date)}?</strong><p>Every workout logged that day is removed and its XP taken back. Watch data (steps, kcal) stays.</p>`, () => {
        const r = P.deleteDay(ctx.S, date);
        _reverted(r);
        P.toast(`${P.fmtDate(date)} deleted (${r.count} exercise${r.count === 1 ? '' : 's'})`, 'bad');
        rerender();
      });
    },

    // ── History rollback ──
    rollback(b) {
      const wi = +b.dataset.w, ei = +b.dataset.e;
      const w = ctx.S.workoutLog[wi];
      const e = w && w.exercises[ei];
      if (!e) return;
      P.confirmDialog(
        `<strong>Roll back ${P.esc(e.name)}?</strong><p>${e.amount} ${e.unit} from ${P.fmtDate(w.date)}. XP will be deducted, and achievements that are no longer met will be removed.</p>`,
        () => {
          const live = w.live && ctx.S.activeRun && w.live === ctx.S.activeRun.id;
          const r = P.rollback(ctx.S, wi, ei);
          if (!r) return;
          if (live) { P.forgetLogged(ctx.S, e.id); Store.save(ctx.S); }
          P.toast(`Rolled back: ${r.exercise.name}`, 'bad');
          r.removedAchievements.forEach(a => P.toast(`Achievement removed: ${a.icon} ${a.name}`, 'bad'));
          r.revertedQuests.forEach(q => P.toast(`Quest "${q.name}" back in progress`, 'bad'));
          rerender();
        });
    },

    // ── Today's workout: every ✓ logs that set at once ──
    'set-done'(b) {
      const [i, k] = b.dataset.set.split(':').map(Number);
      const it = ctx.S.activeRun.items[i], st = it.sets[k];
      if (st.done) { _reverted(P.unlogSets(ctx.S, [[i, k]])); return rerender(); }
      const res = P.logSets(ctx.S, [[i, k]]);
      if (!res.ok) return P.toast(res.msg, 'info');
      rerender();
      V.celebrate(res);
      const e = P.ex(ctx.S, it.exerciseId);
      if (e.unit === 'reps' && it.sets.some(x => !x.done)) P.timer.start(90);
    },
    'ex-done'(b) {
      const i = +b.dataset.idx, it = ctx.S.activeRun.items[i];
      const refs = it.sets.map((_, k) => [i, k]);
      if (it.sets.every(x => x.done)) {                              // untick all: logged sets, so ask first
        return P.confirmDialog(`<strong>Untick all ${it.sets.length} sets of ${P.esc(P.ex(ctx.S, it.exerciseId).name)}?</strong><p>They are already logged. Their XP and kcal are taken back.</p>`, () => {
          _reverted(P.unlogSets(ctx.S, refs));
          rerender();
        });
      }
      const res = P.logSets(ctx.S, refs);
      if (!res.ok) return P.toast(res.msg, 'info');
      rerender();
      V.celebrate(res);
    },
    'item-move'(b) {
      const items = _target().items, i = +b.dataset.idx, j = i + +b.dataset.dir;
      if (j < 0 || j >= items.length) return;
      [items[i], items[j]] = [items[j], items[i]];
      _saveRerender();
    },
    'item-del'(b) {
      const i = +b.dataset.idx, items = _target().items, it = items[i];
      if (_editing()) { items.splice(i, 1); return _saveRerender(); }
      const done = it.sets.map((st, k) => [i, k]).filter(([, k]) => it.sets[k].done);
      if (!done.length) { items.splice(i, 1); return _saveRerender(); }
      P.confirmDialog(`<strong>Remove ${P.esc(P.ex(ctx.S, it.exerciseId).name)}?</strong><p>The XP from its ${done.length} ticked set${done.length === 1 ? '' : 's'} is taken back.</p>`, () => {
        _reverted(P.unlogSets(ctx.S, done));
        ctx.S.activeRun.items.splice(i, 1);
        _saveRerender();
      });
    },
    // − / + next to a set: 1 rep or ½ minute; a done set is logged again with the new amount
    'set-step'(b) {
      const [i, k] = b.dataset.set.split(':').map(Number), d = +b.dataset.d;
      const it = _target().items[i], x = P.ex(ctx.S, it.exerciseId), stp = x.unit === 'reps' ? 1 : 0.5;
      const step = v => Math.max(0, Math.round((v + d * stp) * 10) / 10);
      if (_editing()) { it.sets[k] = step(it.sets[k]); return _saveRerender(); }
      const st = it.sets[k];
      if (!st.done) { st.v = step(st.v); return _saveRerender(); }
      const v = Math.max(stp, step(st.v));
      if (v !== st.v) _editDone(i, k, v, st.km);
    },
    'set-add'(b) {
      const it = _target().items[+b.dataset.idx];
      const last = it.sets[it.sets.length - 1];
      it.sets.push(_editing() ? (last ?? 10) : { v: last ? last.v : 10, done: false });
      _saveRerender();
    },
    'set-del'(b) {
      const i = +b.dataset.idx, it = _target().items[i];
      if (it.sets.length < 2) return;
      const k = it.sets.length - 1;
      if (_editing() || !it.sets[k].done) { it.sets.pop(); return _saveRerender(); }
      P.confirmDialog(`<strong>Delete set ${k + 1} of ${P.esc(P.ex(ctx.S, it.exerciseId).name)}?</strong><p>It is already done and logged. Its XP and kcal are taken back.</p>`, () => {
        _reverted(P.unlogSets(ctx.S, [[i, k]]));
        it.sets.pop();
        _saveRerender();
      });
    },
    'today-save'() {
      const run = ctx.S.activeRun;
      const p = { ..._newProgram(), name: `Workout ${P.fmtDate(run.date)}`, items: _runItems() };
      ctx.S.programs.push(p);
      run.programIds.push(p.id);
      ctx.prog = { mode: 'edit', id: p.id };
      _saveRerender(); scrollTo({ top: 0 });
      P.toast('Saved as a program. Rename it here.');
    },
    'today-update'(b) {
      const p = _prog(b.dataset.id);
      P.confirmDialog(`<strong>Update "${P.esc(p.name)}"?</strong><p>Its exercises and sets are replaced with today's.</p>`, () => {
        p.items = _runItems();
        _saveRerender();
        P.toast(`"${p.name}" updated with today's numbers`);
      });
    },
    'today-clear'() {
      const run = ctx.S.activeRun;
      run.items = run.items.map(it => ({ ...it, sets: it.sets.filter(st => st.done) })).filter(it => it.sets.length);
      _saveRerender();
    },
    // Body map → today: picker pre-filtered to exercises for that muscle
    'train-part'(b) {
      ctx.prog = { mode: 'list', id: null };
      ctx.pick = { target: 'run', sel: new Set(), query: '', type: 'all', part: b.dataset.part };
      V.openPicker(ctx);
    },
    'pick-part-clear'() { ctx.pick.part = null; V.openPicker(ctx); },
    'goto-part'(b) { ctx.focusPart = b.dataset.part; _go('body'); },
    // From the exercise sheet
    'today-add'(b) { _sheetToToday(b.dataset.id, false); },
    'today-log'(b) { _sheetToToday(b.dataset.id, true); },

    // ── Programs (templates) ──
    // ── Music: listen to the loops and pick one per program (data-id) or the default (no id) ──
    'music-open'(b) { ctx.music = b.dataset.id || null; V.openMusic(ctx); },
    'music-play'(b) {
      const id = b.dataset.track;
      Music.playing === id ? Music.stop() : Music.preview(id, P.coachCfg(ctx.S).musicVol);
      V.openMusic(ctx);
    },
    'music-use'(b) {
      P.setMusicFor(ctx.S, ctx.music, b.dataset.track);
      Store.save(ctx.S);
      V.openMusic(ctx);
      rerender();
    },
    'prog-new'() {
      const p = _newProgram();
      ctx.S.programs.push(p);
      Store.save(ctx.S);
      ctx.prog = { mode: 'edit', id: p.id };
      rerender();
      setTimeout(() => { const i = document.getElementById('prog-name'); if (i) { i.focus(); i.select(); } });
    },
    'prog-edit'(b) { ctx.prog = { mode: 'edit', id: b.dataset.id }; rerender(); scrollTo({ top: 0 }); },
    'prog-list'() { ctx.prog = { mode: 'list', id: null }; rerender(); scrollTo({ top: 0 }); },
    'prog-del'(b) {
      const p = _prog(b.dataset.id);
      P.confirmDialog(`<strong>Delete "${P.esc(p.name)}"?</strong><p>Logged workouts keep their XP.</p>`, () => {
        ctx.S.programs = ctx.S.programs.filter(x => x.id !== p.id);
        ctx.prog = { mode: 'list', id: null };
        _saveRerender();
      });
    },
    'prog-dup'(b) {                                                    // also "copy a ready-made program to mine"
      const p = _prog(b.dataset.id);
      const copy = { id: 'p_' + Date.now(), name: (p.name + ' (copy)').slice(0, 40), lastDone: null, items: JSON.parse(JSON.stringify(p.items)) };
      ctx.S.programs.push(copy);
      ctx.prog = { mode: 'edit', id: copy.id };
      _saveRerender();
      scrollTo({ top: 0 });
      P.toast('Copied. Rename it and change what you like.');
      setTimeout(() => { const i = document.getElementById('prog-name'); if (i) { i.focus(); i.select(); } });
    },
    'coach-open'(b) {
      const p = b.dataset.id && _prog(b.dataset.id);
      if (p) {
        if (!p.items.length) return P.toast('Add exercises to this program first', 'info');
        const run = P.ensureToday(ctx.S);
        if (!run.programIds.includes(p.id) || !run.items.some(it => it.sets.some(st => !st.done))) P.addProgramToToday(ctx.S, p);
        ctx.prog = { mode: 'list', id: null };
        Store.save(ctx.S);
        _go('today');
      }
      Coach.open(ctx.S, p && p.id);
    },
    'prog-add'(b) {
      const p = _prog(b.dataset.id);
      if (!p.items.length) return P.toast('Add exercises to this program first', 'info');
      P.addProgramToToday(ctx.S, p);
      ctx.prog = { mode: 'list', id: null };
      Store.save(ctx.S);
      _go('today');
      P.toast(`${p.name} added to today`);
    },

    sort(b) { ctx.sort = b.dataset.sort; b.closest('#sheet') ? V.openPicker(ctx) : rerender(); },
    'profile-open'() { V.openProfile(ctx); },
    'watch-open'(b) { V.openWatch(ctx, b.dataset.date); },
    'watch-day'(b) { V.openWatch(ctx, b.dataset.date); },
    'watch-save'() {
      const v = id => document.getElementById(id).value;
      const dxp = P.setDaily(ctx.S, ctx.watchDate, v('watch-steps'), v('watch-total'), v('watch-im'));
      _closeSheet(); _saveRerender(); P.toast(`Saved ${ctx.watchDate === Store.today() ? 'today' : P.fmtDate(ctx.watchDate)}${dxp ? ` · ${dxp > 0 ? '+' : ''}${dxp} cardio XP from steps` : ''}`);
    },
    'watch-clear'() { P.setDaily(ctx.S, ctx.watchDate, 0, 0); _closeSheet(); _saveRerender(); P.toast('Day cleared', 'info'); },
    'profile-save'() {
      ['prof-name', 'prof-weight', 'prof-height', 'prof-age', 'prof-sex'].forEach(id => { const t = document.getElementById(id); if (t) _profileInput(t); });
      _closeSheet();
      P.toast('Profile saved');
    },

    // Exercise picker (multi-select) for the program editor or today's workout
    'pick-open'(b) { ctx.pick = { target: b.dataset.target, sel: new Set(), query: '', type: 'all' }; V.openPicker(ctx); },
    'pick-toggle'(b) { const s = ctx.pick.sel, id = b.dataset.id; s.has(id) ? s.delete(id) : s.add(id); V.renderPickList(ctx); },
    'pick-type'(b) { ctx.pick.type = b.dataset.type; V.openPicker(ctx); },
    'pick-add'() {
      ctx.pick.sel.forEach(id => {
        const sets = P.defaultSets(P.ex(ctx.S, id));
        _editing() ? _target().items.push({ exerciseId: id, sets }) : P.addToToday(ctx.S, id, sets);
      });
      _closeSheet();
      P.toast(`Added ${ctx.pick.sel.size} exercise${ctx.pick.sel.size === 1 ? '' : 's'}`);
      if (ctx.pick.part) { Store.save(ctx.S); return _go('today'); }     // came from the body map
      _saveRerender();
    },

    // From the library / exercise sheet
    'to-prog-open'(b) { V.openAddTo(ctx, b.dataset.id); },
    'to-prog'(b) {
      const id = b.dataset.id;
      let p = b.dataset.prog === 'new' ? null : _prog(b.dataset.prog);
      if (!p) { p = _newProgram(); ctx.S.programs.push(p); }
      p.items.push({ exerciseId: id, sets: P.defaultSets(P.ex(ctx.S, id)) });
      _closeSheet();
      P.toast(`${P.ex(ctx.S, id).name} → ${p.name}`);
      _saveRerender();
    },

    // ── Rest timer ──
    rest(b) { P.timer.start(+b.dataset.sec); },
    'rest-add'() { P.timer.add(30); },
    'rest-stop'() { P.timer.stop(); },
  };

  // Keep typed custom-exercise fields across a re-render
  function _keepForm(fn) {
    const ids = ['ce-name', 'ce-type', 'ce-unit', 'ce-cal'];
    const vals = ids.map(id => document.getElementById(id)?.value);
    fn();
    ids.forEach((id, i) => { const el = document.getElementById(id); if (el && vals[i] != null) el.value = vals[i]; });
  }

  function _bind() {
    document.addEventListener('click', e => {
      if (e.target.matches('[data-dismiss]') && e.target.id !== 'confirm') { e.target.hidden = true; Music.stopPreview(); return; }
      if (e.target.closest('[data-close]')) { e.target.closest('[data-dismiss]').hidden = true; Music.stopPreview(); }
      const b = e.target.closest('[data-action]');
      if (!b || b.disabled) return;
      if (ctx.S && ctx.S.activeRun && ctx.S.activeRun !== P.ensureToday(ctx.S)) { Store.save(ctx.S); return rerender(); }   // past midnight: a new day, a new workout
      const fn = actions[b.dataset.action];
      if (fn) { e.preventDefault(); fn(b); }
    });
    document.addEventListener('input', e => {
      const t = e.target;
      if (t.dataset.weight) {
        ctx.ce.weights.set(t.dataset.weight, +t.value);
        const total = [...ctx.ce.weights.values()].reduce((a, b) => a + b, 0) || 1;
        document.querySelectorAll('[data-weight-pct]').forEach(el => {
          el.textContent = Math.round(((ctx.ce.weights.get(el.dataset.weightPct) || 0) / total) * 100) + '%';
        });
      }
      if (t.id === 'search') { ctx.query = t.value; V.renderList(ctx); }
      if (t.id && t.id.startsWith('prof-')) _profileInput(t);
      if (t.id === 'watch-steps' || t.id === 'watch-total') V.renderWatchPreview(ctx, { steps: document.getElementById('watch-steps').value, total: document.getElementById('watch-total').value });
      if (t.id === 'watch-date' && t.value && t.value <= Store.today()) V.openWatch(ctx, t.value);
      if (t.id === 'pick-search') { ctx.pick.query = t.value; V.renderPickList(ctx); }
      if (t.id === 'prog-music') { P.setMusicFor(ctx.S, ctx.prog.id, t.value); Store.save(ctx.S); }
      if (t.id === 'prog-name') { const p = _prog(ctx.prog.id); if (p) { p.name = t.value.slice(0, 40) || 'Untitled'; Store.save(ctx.S); } }
      if (t.dataset.runKm) {
        const [i, k] = t.dataset.runKm.split(':').map(Number), st = _target().items[i].sets[k];
        if (st.done) return;
        const km = Math.max(0, parseFloat(t.value.replace(',', '.')) || 0);
        if (km) st.km = Math.round(km * 100) / 100; else delete st.km;
        Store.save(ctx.S);
      }
      if (t.dataset.progSet) {
        const [i, k] = t.dataset.progSet.split(':').map(Number);
        const v = Math.max(0, parseFloat(t.value) || 0);
        const sets = _target().items[i].sets;
        if (!_editing() && sets[k].done) return;                    // ticked sets are logged; untick to change
        _editing() ? (sets[k] = v) : (sets[k].v = v);
        Store.save(ctx.S);
        V.renderPlan(ctx, { keepInputs: true });
      }
    });
    // A done set edited (e.g. 8 reps instead of 10): log it again with the new amount once the field is left
    document.addEventListener('change', e => {
      const t = e.target, ref = t.dataset.progSet || t.dataset.runKm;
      if (!ref || _editing()) return;
      const [i, k] = ref.split(':').map(Number), it = ctx.S.activeRun.items[i], st = it && it.sets[k];
      if (!st || !st.done) return;
      const n = Math.max(0, parseFloat(t.value.replace(',', '.')) || 0);
      const km = t.dataset.runKm ? (n ? Math.round(n * 100) / 100 : undefined) : st.km;
      const v = t.dataset.progSet ? n : st.v;
      if (v === st.v && km === st.km) return;
      if (!v && !km) { t.value = t.dataset.progSet ? st.v : (st.km || ''); return P.toast('Enter an amount, or untick the set', 'info'); }
      _editDone(i, k, v, km);
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Enter' && e.target.id === 'hero-name') actions.start();
      if (e.key === 'Escape') { document.querySelectorAll('[data-dismiss]').forEach(el => { el.hidden = true; }); Music.stopPreview(); }
    });
    let prev = 0;
    P.timer.onChange((left, total) => {
      if (prev === 1 && left === 0) P.toast('Rest over. Next set!', 'info');
      prev = left;
      V.timer(left, total);
    });
  }

  return { mount, ctx, rerender, filtered };
})();
