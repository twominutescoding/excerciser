// ── app.js ── Controller: sign-in flow, UI state and every data-action ──
// The view (view.js) only renders; it supplies:
//   View.screen(name)          'login' | 'loading' | 'onboard' | 'app'
//   View.render(ctx)           full render of the current tab
//   View.renderPlan(ctx, o)    programs tab only (o.keepInputs: refresh totals, keep inputs)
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
    query: '',
    period: 'week',
    focusPart: null,
    ce: { open: false, weights: new Map() },
    prog: { mode: 'list', id: null },                                   // 'list' | 'edit' | 'run'
    pick: { target: null, sel: new Set(), query: '', type: 'all' },     // exercise picker: 'edit' | 'run'
  };
  let V = null;

  function filtered() {
    let list = P.exercises(ctx.S);
    if (ctx.ftype !== 'all') list = list.filter(e => e.type === ctx.ftype);
    if (ctx.fmuscle !== 'all') list = list.filter(e => e.muscles && e.muscles[ctx.fmuscle]);
    if (ctx.query) list = list.filter(e => e.name.toLowerCase().includes(ctx.query.toLowerCase()));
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
    const decay = Engine.applyDecay(S);
    Engine.computeHealth(S);
    Engine.generateDailyQuests(S);
    const today = Store.today();
    const showDecay = decay.totalLost > 0 && S.lastDecayReportDate !== today;
    if (showDecay) S.lastDecayReportDate = today;
    Store.save(S);
    if (S.activeRun) { ctx.tab = 'programs'; ctx.prog = { mode: 'run', id: S.activeRun.programId }; }
    V.screen('app');
    rerender();
    if (showDecay) V.decay(decay);
  }

  function rerender() { V.render(ctx); }

  const _prog = id => ctx.S.programs.find(p => p.id === id);
  // What set/item actions edit: the running workout or the program being edited
  const _target = () => (ctx.prog.mode === 'run' ? ctx.S.activeRun : _prog(ctx.prog.id));
  function _saveRerender() { Store.save(ctx.S); rerender(); }
  const _newProgram = () => ({ id: 'p_' + Date.now(), name: `Program ${ctx.S.programs.length + 1}`, items: [], lastDone: null });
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
        _saveRerender();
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
          const r = P.rollback(ctx.S, wi, ei);
          if (!r) return;
          P.toast(`Rolled back: ${r.exercise.name}`, 'bad');
          r.removedAchievements.forEach(a => P.toast(`Achievement removed: ${a.icon} ${a.name}`, 'bad'));
          r.revertedQuests.forEach(q => P.toast(`Quest "${q.name}" back in progress`, 'bad'));
          rerender();
        });
    },

    // ── Programs ──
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
    'prog-dup'(b) {
      const p = _prog(b.dataset.id);
      const copy = { ...JSON.parse(JSON.stringify(p)), id: 'p_' + Date.now(), name: p.name + ' (copy)', lastDone: null };
      ctx.S.programs.push(copy);
      ctx.prog = { mode: 'edit', id: copy.id };
      _saveRerender();
    },
    'item-move'(b) {
      const items = _target().items, i = +b.dataset.idx, j = i + +b.dataset.dir;
      if (j < 0 || j >= items.length) return;
      [items[i], items[j]] = [items[j], items[i]];
      _saveRerender();
    },
    'item-del'(b) { _target().items.splice(+b.dataset.idx, 1); _saveRerender(); },
    'set-add'(b) {
      const it = _target().items[+b.dataset.idx];
      const last = it.sets[it.sets.length - 1];
      it.sets.push(ctx.prog.mode === 'run' ? { v: last ? last.v : 10, done: false } : (last ?? 10));
      _saveRerender();
    },
    'set-del'(b) { const it = _target().items[+b.dataset.idx]; if (it.sets.length > 1) it.sets.pop(); _saveRerender(); },

    'prog-start'(b) {
      const start = () => {
        const p = _prog(b.dataset.id);
        if (!p.items.length) return P.toast('Add exercises to this program first', 'info');
        ctx.S.activeRun = { programId: p.id, items: p.items.map(it => ({ exerciseId: it.exerciseId, sets: it.sets.map(v => ({ v, done: false })) })) };
        ctx.prog = { mode: 'run', id: p.id };
        _saveRerender(); scrollTo({ top: 0 });
      };
      const run = ctx.S.activeRun;
      if (run && run.programId !== b.dataset.id) {
        return P.confirmDialog(`<strong>Discard the workout in progress?</strong><p>${P.esc(_prog(run.programId)?.name || 'Workout')} has unlogged sets.</p>`, start);
      }
      run ? actions['run-open']() : start();
    },
    'run-open'() { if (!ctx.S.activeRun) return; ctx.prog = { mode: 'run', id: ctx.S.activeRun.programId }; rerender(); scrollTo({ top: 0 }); },
    'set-done'(b) {
      const [i, k] = b.dataset.set.split(':').map(Number);
      const it = ctx.S.activeRun.items[i], st = it.sets[k];
      st.done = !st.done;
      _saveRerender();
      const e = P.ex(ctx.S, it.exerciseId);
      if (st.done && e.unit === 'reps' && it.sets.some(x => !x.done)) P.timer.start(90);
    },
    'ex-done'(b) {
      const it = ctx.S.activeRun.items[+b.dataset.idx];
      const all = it.sets.every(x => x.done);
      it.sets.forEach(x => { x.done = !all; });
      _saveRerender();
    },
    'run-finish'() {
      const run = ctx.S.activeRun, p = _prog(run.programId);
      const st = P.runStats(ctx.S, run);
      if (!st.entries.length) return P.toast('Tick at least one set first', 'info');
      const update = document.getElementById('run-update')?.checked;
      const res = P.logWorkout(ctx.S, st.entries);
      if (p) {
        p.lastDone = Store.today();
        if (update) p.items = run.items.map(it => ({ exerciseId: it.exerciseId, sets: it.sets.map(x => x.v) }));
      }
      ctx.S.activeRun = null;
      P.timer.stop();
      ctx.prog = { mode: 'list', id: null };
      _saveRerender(); scrollTo({ top: 0 });
      V.celebrate(res);
      if (update && p) P.toast(`"${p.name}" updated with today's numbers`);
    },
    'run-discard'() {
      P.confirmDialog('<strong>Discard this workout?</strong><p>Nothing will be logged.</p>', () => {
        ctx.S.activeRun = null;
        P.timer.stop();
        ctx.prog = { mode: 'list', id: null };
        _saveRerender();
      });
    },

    // Exercise picker (multi-select) for the program editor or a running workout
    'pick-open'(b) { ctx.pick = { target: b.dataset.target, sel: new Set(), query: '', type: 'all' }; V.openPicker(ctx); },
    'pick-toggle'(b) { const s = ctx.pick.sel, id = b.dataset.id; s.has(id) ? s.delete(id) : s.add(id); V.renderPickList(ctx); },
    'pick-type'(b) { ctx.pick.type = b.dataset.type; V.openPicker(ctx); },
    'pick-add'() {
      const items = _target().items;
      ctx.pick.sel.forEach(id => {
        const sets = P.defaultSets(P.ex(ctx.S, id));
        items.push({ exerciseId: id, sets: ctx.prog.mode === 'run' ? sets.map(v => ({ v, done: false })) : sets });
      });
      _closeSheet();
      P.toast(`Added ${ctx.pick.sel.size} exercise${ctx.pick.sel.size === 1 ? '' : 's'}`);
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
    'quick-log'(b) {
      const e = P.ex(ctx.S, b.dataset.id);
      const sets = +document.getElementById('ql-sets').value || 1;
      const per = +document.getElementById('ql-per').value || 0;
      const res = P.logWorkout(ctx.S, [{ exerciseId: e.id, amount: e.unit === 'reps' ? sets * per : per }]);
      if (!res.ok) return P.toast(res.msg, 'info');
      _closeSheet();
      rerender();
      V.celebrate(res);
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
      if (e.target.matches('[data-dismiss]') && e.target.id !== 'confirm') { e.target.hidden = true; return; }
      if (e.target.closest('[data-close]')) e.target.closest('[data-dismiss]').hidden = true;
      const b = e.target.closest('[data-action]');
      if (!b || b.disabled) return;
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
      if (t.id === 'pick-search') { ctx.pick.query = t.value; V.renderPickList(ctx); }
      if (t.id === 'prog-name') { const p = _prog(ctx.prog.id); if (p) { p.name = t.value.slice(0, 40) || 'Untitled'; Store.save(ctx.S); } }
      if (t.dataset.progSet) {
        const [i, k] = t.dataset.progSet.split(':').map(Number);
        const v = Math.max(0, parseFloat(t.value) || 0);
        const sets = _target().items[i].sets;
        ctx.prog.mode === 'run' ? (sets[k].v = v) : (sets[k] = v);
        Store.save(ctx.S);
        V.renderPlan(ctx, { keepInputs: true });
      }
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Enter' && e.target.id === 'hero-name') actions.start();
      if (e.key === 'Escape') document.querySelectorAll('[data-dismiss]').forEach(el => { el.hidden = true; });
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
