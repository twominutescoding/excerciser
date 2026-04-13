// ── app.js ── Main application logic ──

const App = (() => {
  let state = null;
  let currentUser = null; // { email, name, picture }
  let selectedExercises = []; // [{ exerciseId, amount }]
  let currentFilter = 'all';
  let currentMuscleFilter = 'all';
  let selectedMuscles = new Map(); // id -> weight (0-100, relative)
  let currentStatsPeriod = 'week';

  // ── Init ──

  function init() {
    _bindEvents();

    // Check for existing session
    const user = Auth.check();
    if (user) {
      _onLogin(user);
    } else {
      _showLoginScreen();
    }
  }

  function _showLoginScreen() {
    document.getElementById('login-screen').style.display = '';
    document.getElementById('onboarding').style.display = 'none';

    // Wait for Google Sign-In script to load
    const waitForGoogle = setInterval(() => {
      if (typeof google !== 'undefined' && google.accounts) {
        clearInterval(waitForGoogle);
        Auth.initGoogleButton('google-signin-btn', async (response) => {
          const user = await Auth.handleCredential(response);
          if (user) _onLogin(user);
        });
      }
    }, 100);
  }

  async function _onLogin(user) {
    currentUser = user;
    document.getElementById('login-screen').style.display = 'none';

    // Init Firestore sync
    Store.initFirestore(user.email);
    await Auth.restoreFirebaseAuth();

    // Try loading from cloud first, fresh state for new users
    const cloudState = await Store.loadFromCloud();
    state = cloudState || Store.freshState();

    if (!state.profile.name) {
      // New user — show hero name input, prefill with Google name
      document.getElementById('onboarding').style.display = '';
      const nameInput = document.getElementById('player-name-input');
      if (user.name && !nameInput.value) {
        nameInput.value = user.name.split(' ')[0];
      }
    } else {
      _bootApp();
    }
  }

  function _bootApp() {
    document.getElementById('onboarding').style.display = 'none';
    const decayReport = Engine.applyDecay(state);
    Engine.computeHealth(state);
    Engine.generateDailyQuests(state);
    render();
    _maybeShowDecayReport(decayReport);
  }

  function _maybeShowDecayReport(report) {
    if (!report || report.totalLost <= 0) return;
    const today = Store.today();
    if (state.lastDecayReportDate === today) return;

    const body = document.getElementById('decay-modal-body');
    body.innerHTML = `
      <div class="decay-total">
        <span>Total lost:</span>
        <strong>-${report.totalLost} XP${report.totalLevelsLost > 0 ? ` · -${report.totalLevelsLost} lvl` : ''}</strong>
      </div>
      <ul class="decay-items">
        ${report.perPart.map(p => `
          <li>
            <span class="decay-name">${p.name}</span>
            <span class="decay-delta">-${p.lost} XP${p.levelBefore !== p.levelAfter ? ` <span class="decay-lvl">(Lv.${p.levelBefore}→${p.levelAfter})</span>` : ''}</span>
          </li>
        `).join('')}
      </ul>
    `;

    document.getElementById('decay-modal').style.display = '';
    state.lastDecayReportDate = today;
    Store.save(state);
  }

  function _closeDecayModal() {
    document.getElementById('decay-modal').style.display = 'none';
  }

  // ── Event Delegation ──

  function _bindEvents() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;

      const action = btn.dataset.action;
      switch (action) {
        case 'start-game': _handleStartGame(); break;
        case 'filter-type': _handleFilterType(btn.dataset.type); break;
        case 'filter-muscle': _handleFilterMuscle(btn.dataset.muscle); break;
        case 'log-workout': _handleLogWorkout(); break;
        case 'log-lifestyle': _handleLifestyle(btn.dataset.type); break;
        case 'switch-tab': _handleSwitchTab(btn.dataset.tab); break;
        case 'show-add-exercise': _handleShowAddExercise(); break;
        case 'save-custom-exercise': _handleSaveCustomExercise(); break;
        case 'cancel-custom-exercise': _handleCancelCustomExercise(); break;
        case 'remove-workout-entry': _handleRemoveEntry(btn.dataset.idx); break;
        case 'delete-custom-exercise': _handleDeleteCustomExercise(btn.dataset.id); break;
        case 'toggle-muscle': _handleToggleMuscle(btn.dataset.id); break;
        case 'stats-period': _handleStatsPeriod(btn.dataset.period); break;
        case 'logout': Auth.logout(); break;
        case 'close-decay-modal': _closeDecayModal(); break;
        case 'rollback-exercise':
          _handleRollbackExercise(parseInt(btn.dataset.workoutIdx, 10), parseInt(btn.dataset.exerciseIdx, 10));
          break;
        case 'distribute-evenly': _handleDistributeEvenly(); break;
      }
    });

    // Live update for muscle weight sliders
    document.addEventListener('input', (e) => {
      const slider = e.target.closest('[data-action="muscle-weight"]');
      if (slider) _handleMuscleWeightInput(slider.dataset.id, slider.value);
    });

    // Exercise card click (select/deselect)
    document.addEventListener('click', (e) => {
      const card = e.target.closest('.exercise-card');
      if (!card) return;
      _handleSelectExercise(card.dataset.id);
    });
  }

  // ── Handlers ──

  function _handleStartGame() {
    const nameInput = document.getElementById('player-name-input');
    const name = nameInput.value.trim();
    if (!name) {
      nameInput.focus();
      return;
    }
    state.profile.name = name;
    state.profile.createdAt = Store.today();
    Store.save(state);
    document.getElementById('onboarding').style.display = 'none';
    _bootApp();
  }

  function _handleFilterType(type) {
    currentFilter = type;
    document.querySelectorAll('.filter-type-btn').forEach(b => b.classList.toggle('active', b.dataset.type === type));
    _renderExerciseList();
  }

  function _handleFilterMuscle(muscle) {
    currentMuscleFilter = muscle;
    document.querySelectorAll('.filter-muscle-btn').forEach(b => b.classList.toggle('active', b.dataset.muscle === muscle));
    _renderExerciseList();
  }

  function _handleSelectExercise(exerciseId) {
    const idx = selectedExercises.findIndex(e => e.exerciseId === exerciseId);
    if (idx !== -1) {
      selectedExercises.splice(idx, 1);
    } else {
      selectedExercises.push({ exerciseId, amount: 0 });
    }
    _renderExerciseList();
    _renderWorkoutEntries();
  }

  function _handleRemoveEntry(idx) {
    selectedExercises.splice(parseInt(idx), 1);
    _renderExerciseList();
    _renderWorkoutEntries();
  }

  function _handleLogWorkout() {
    const entries = selectedExercises
      .map(se => {
        const input = document.querySelector(`[data-entry-id="${se.exerciseId}"]`);
        const amount = input ? parseFloat(input.value) : 0;
        return { exerciseId: se.exerciseId, amount };
      })
      .filter(e => e.amount > 0);

    if (entries.length === 0) {
      _toast('Enter an amount for at least one exercise!', 'blue');
      return;
    }

    const result = Engine.processWorkout(state, entries);

    // Update quests
    const completedQuests = Engine.updateQuestProgress(state, result);
    completedQuests.forEach(q => {
      _toast(`Quest completed: ${q.name} (+${q.xpReward} bonus XP)`, 'gold');
      // Apply bonus XP distributed evenly
      const bonusPerPart = Math.round(q.xpReward / DATA.BODY_PART_IDS.length);
      DATA.BODY_PART_IDS.forEach(id => {
        state.bodyParts[id].xp += bonusPerPart;
      });
    });

    // Check achievements
    const newAchievements = Engine.checkAchievements(state);
    newAchievements.forEach(a => {
      _toast(`${a.icon} Achievement: ${a.name}`, 'gold');
    });

    Store.save(state);

    // Show XP toast
    const totalXp = Object.values(result.exercises).reduce((sum, ex) => {
      return sum + Object.values(ex.xpGained).reduce((s, v) => s + v, 0);
    }, 0);
    _toast(`+${totalXp} XP | ${result.totalCalories} kcal`);

    selectedExercises = [];
    render();
  }

  function _handleLifestyle(type) {
    // Only once per type per day
    if (Engine.hasLifestyleToday(state, type)) {
      _toast('Already logged for today!', 'blue');
      return;
    }

    Store.addLifestyleEvent(state, type);
    Engine.applyLifestylePenalty(state, type);

    if (type === 'alcohol') _toast(`Alcohol! -${DATA.HEALTH_ALCOHOL_PENALTY} HP`, 'blue');
    if (type === 'sweets') _toast(`Sweets! -${DATA.HEALTH_SWEETS_PENALTY} HP`, 'blue');

    // Check achievements
    Engine.checkAchievements(state);
    Store.save(state);
    render();
  }

  function _handleSwitchTab(tab) {
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    document.getElementById(`tab-${tab}`).classList.add('active');
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));

    // Re-render tab-specific content
    if (tab === 'questovi') _renderQuests();
    if (tab === 'medalje') _renderAchievements();
    if (tab === 'vjezbe') _renderCustomExercises();
    if (tab === 'statistika') _renderStats();
  }

  function _handleShowAddExercise() {
    const form = document.getElementById('custom-exercise-form');
    form.style.display = form.style.display === 'none' ? 'block' : 'none';
    _renderMuscleCheckboxes();
    _renderMuscleWeights();
  }

  function _handleCancelCustomExercise() {
    document.getElementById('custom-exercise-form').style.display = 'none';
  }

  function _handleSaveCustomExercise() {
    const name = document.getElementById('ce-name').value.trim();
    if (!name) { _toast('Enter exercise name', 'blue'); return; }

    const type = document.getElementById('ce-type').value;
    const unit = document.getElementById('ce-unit').value;
    const calPerUnit = parseFloat(document.getElementById('ce-cal').value) || 0.5;

    if (selectedMuscles.size === 0) { _toast('Select at least one muscle group', 'blue'); return; }

    // Normalize weights so they sum to 1 (rounded to 2 decimals)
    const totalWeight = [...selectedMuscles.values()].reduce((s, v) => s + v, 0);
    if (totalWeight <= 0) { _toast('Set a weight > 0 for at least one muscle', 'blue'); return; }
    const muscles = {};
    selectedMuscles.forEach((w, id) => muscles[id] = Math.round((w / totalWeight) * 100) / 100);

    const exercise = {
      id: 'custom_' + Date.now(),
      name,
      type,
      unit,
      calPerUnit,
      muscles,
      custom: true,
    };

    Store.addCustomExercise(state, exercise);
    document.getElementById('custom-exercise-form').style.display = 'none';
    document.getElementById('ce-name').value = '';
    selectedMuscles.clear();
    _renderMuscleWeights();
    _toast(`Exercise "${name}" added!`);
    _renderCustomExercises();
    _renderExerciseList();
  }

  function _handleDeleteCustomExercise(id) {
    Store.deleteCustomExercise(state, id);
    _renderCustomExercises();
    _renderExerciseList();
  }

  function _handleRollbackExercise(workoutIdx, exerciseIdx) {
    const workout = state.workoutLog[workoutIdx];
    if (!workout) return;
    const ex = workout.exercises[exerciseIdx];
    if (!ex) return;

    const ok = window.confirm(
      `Roll back "${ex.name}" (${ex.amount} ${ex.unit}) from ${workout.date}?\n\n` +
      `XP will be deducted, and any achievements that are no longer satisfied will be removed.`
    );
    if (!ok) return;

    const result = Engine.rollbackExercise(state, workoutIdx, exerciseIdx);
    if (!result) return;

    _toast(`Rolled back: ${result.exercise.name}`, 'danger');
    result.removedAchievements.forEach(a =>
      _toast(`Achievement removed: ${a.icon} ${a.name}`, 'danger')
    );
    result.revertedQuests.forEach(q =>
      _toast(`Quest "${q.name}" returned to in-progress`, 'danger')
    );

    render();
  }

  function _handleToggleMuscle(id) {
    if (selectedMuscles.has(id)) {
      selectedMuscles.delete(id);
    } else {
      selectedMuscles.set(id, 50); // default weight; normalized on save
    }
    _renderMuscleCheckboxes();
    _renderMuscleWeights();
  }

  function _handleMuscleWeightInput(id, value) {
    const v = Math.max(0, Math.min(100, parseFloat(value) || 0));
    selectedMuscles.set(id, v);
    _updateMuscleWeightPercents();
  }

  function _updateMuscleWeightPercents() {
    const container = document.getElementById('ce-muscle-weights');
    if (!container) return;
    const total = [...selectedMuscles.values()].reduce((s, v) => s + v, 0) || 1;
    container.querySelectorAll('.muscle-weight-row').forEach(row => {
      const slider = row.querySelector('.mw-slider');
      const pctEl = row.querySelector('.mw-pct');
      if (!slider || !pctEl) return;
      const w = selectedMuscles.get(slider.dataset.id) || 0;
      pctEl.textContent = `${Math.round((w / total) * 100)}%`;
    });
  }

  function _handleDistributeEvenly() {
    if (selectedMuscles.size === 0) return;
    const w = Math.round(100 / selectedMuscles.size);
    [...selectedMuscles.keys()].forEach(id => selectedMuscles.set(id, w));
    _renderMuscleWeights();
  }

  // ── Render ──

  function render() {
    _renderHeader();
    Charts.renderRadar('radar-chart', state);
    _renderTodayCalories();
    _renderExerciseList();
    _renderWorkoutEntries();
    _renderXpBars();
    _renderQuests();
    _renderAchievements();
    _renderStats();
  }

  function _renderHeader() {
    document.getElementById('player-name').textContent = state.profile.name;
    const ovLevel = Engine.overallLevel(state);
    document.getElementById('overall-level').textContent = `Lv.${ovLevel}`;

    Charts.renderBar('hp-bar', state.health, DATA.HEALTH_MAX, 'var(--red)', 'HP');
    const form = Engine.computeForm(state);
    Charts.renderBar('form-bar', form, 100, 'var(--blue)', 'Form');
  }

  function _renderTodayCalories() {
    const today = Store.today();
    const todayCal = state.workoutLog
      .filter(w => w.date === today)
      .reduce((sum, w) => sum + (w.totalCalories || 0), 0);
    document.getElementById('today-calories').innerHTML = `
      <span class="today-cal-icon">&#128293;</span>
      <span class="today-cal-value">${Math.round(todayCal)}</span>
      <span class="today-cal-label">kcal today</span>
    `;
  }

  function _renderExerciseList() {
    const container = document.getElementById('exercise-list');
    const allExercises = [...DATA.EXERCISES, ...(state.customExercises || [])];
    let filtered = currentFilter === 'all' ? allExercises : allExercises.filter(e => e.type === currentFilter);
    if (currentMuscleFilter !== 'all') {
      filtered = filtered.filter(e => e.muscles && e.muscles[currentMuscleFilter]);
    }
    const selectedIds = selectedExercises.map(s => s.exerciseId);

    container.innerHTML = filtered.map(ex => {
      const muscleNames = Object.keys(ex.muscles)
        .sort((a, b) => ex.muscles[b] - ex.muscles[a])
        .map(id => {
          const bp = DATA.BODY_PARTS.find(p => p.id === id);
          return bp ? bp.name : id;
        });
      return `
        <div class="exercise-card ${selectedIds.includes(ex.id) ? 'selected' : ''}" data-id="${ex.id}">
          <div class="ex-name">${ex.name}</div>
          <div class="ex-muscles">${muscleNames.join(', ')}</div>
          <div class="ex-type">${ex.unit}</div>
        </div>
      `;
    }).join('');
  }

  function _renderWorkoutEntries() {
    const container = document.getElementById('workout-entries');
    const allExercises = [...DATA.EXERCISES, ...(state.customExercises || [])];
    const btnLog = document.getElementById('btn-log-workout');

    if (selectedExercises.length === 0) {
      container.innerHTML = '';
      btnLog.style.display = 'none';
      return;
    }

    btnLog.style.display = '';
    container.innerHTML = selectedExercises.map((se, idx) => {
      const ex = allExercises.find(e => e.id === se.exerciseId);
      if (!ex) return '';
      return `
        <div class="workout-entry">
          <span class="entry-name">${ex.name}</span>
          <input type="number" min="0" step="any" data-entry-id="${se.exerciseId}" placeholder="0" value="${se.amount || ''}">
          <span class="entry-unit">${ex.unit}</span>
          <button class="btn-remove" data-action="remove-workout-entry" data-idx="${idx}">&times;</button>
        </div>
      `;
    }).join('');
  }

  function _renderXpBars() {
    const container = document.getElementById('xp-bars');
    container.innerHTML = '';
    DATA.BODY_PARTS.forEach(bp => {
      const div = document.createElement('div');
      div.id = `xp-bar-${bp.id}`;
      container.appendChild(div);
      Charts.renderXpBar(`xp-bar-${bp.id}`, bp.id, state);
    });
  }

  function _renderQuests() {
    const container = document.getElementById('quest-list');
    const quests = state.quests.items || [];

    container.innerHTML = quests.map(q => {
      const template = DATA.QUEST_TEMPLATES.find(t => t.id === q.templateId);
      if (!template) return '';
      const pct = Math.min(100, (q.progress / template.targetAmount) * 100);
      return `
        <div class="quest-card ${q.completed ? 'completed' : ''}">
          <div class="quest-name">${template.name}</div>
          <div class="quest-desc">${template.desc}</div>
          <div class="quest-progress">
            <div class="bar-track" style="flex:1">
              <div class="bar-fill" style="width:${pct}%;background:${q.completed ? 'var(--gold)' : 'var(--green)'}"></div>
            </div>
            <span class="quest-progress-text">${Math.min(q.progress, template.targetAmount)}/${template.targetAmount}</span>
          </div>
          <div class="quest-reward">${q.completed ? 'Completed!' : `Reward: +${template.xpReward} XP`}</div>
        </div>
      `;
    }).join('');

    if (quests.length === 0) {
      container.innerHTML = '<p style="color:var(--text-dim)">No quests for today.</p>';
    }
  }

  function _renderAchievements() {
    const container = document.getElementById('achievement-list');
    container.innerHTML = DATA.ACHIEVEMENTS.map(a => {
      const unlocked = state.achievements.includes(a.id);
      return `
        <div class="achievement-card ${unlocked ? 'unlocked' : ''}">
          <div class="ach-icon">${a.icon}</div>
          <div class="ach-name">${a.name}</div>
          <div class="ach-desc">${a.desc}</div>
        </div>
      `;
    }).join('');
  }

  function _renderCustomExercises() {
    const container = document.getElementById('custom-exercise-list');
    const customs = state.customExercises || [];

    container.innerHTML = customs.map(ex => `
      <div class="custom-ex-item">
        <div>
          <div class="ce-name">${ex.name}</div>
          <div class="ce-meta">${ex.type} · ${ex.unit} · ${ex.calPerUnit} cal/${ex.unit}</div>
        </div>
        <button class="btn-delete-ce" data-action="delete-custom-exercise" data-id="${ex.id}">&times;</button>
      </div>
    `).join('');

    if (customs.length === 0) {
      container.innerHTML = '<p style="color:var(--text-dim);margin-top:8px">No custom exercises.</p>';
    }
  }

  function _renderMuscleCheckboxes() {
    const container = document.getElementById('ce-muscles');
    container.innerHTML = DATA.BODY_PARTS.map(bp => `
      <div class="muscle-checkbox ${selectedMuscles.has(bp.id) ? 'checked' : ''}" data-action="toggle-muscle" data-id="${bp.id}">
        ${bp.name}
      </div>
    `).join('');
  }

  function _renderMuscleWeights() {
    const container = document.getElementById('ce-muscle-weights');
    if (!container) return;

    if (selectedMuscles.size === 0) {
      container.innerHTML = '';
      return;
    }

    const total = [...selectedMuscles.values()].reduce((s, v) => s + v, 0) || 1;
    const rows = [...selectedMuscles.entries()].map(([id, w]) => {
      const bp = DATA.BODY_PARTS.find(p => p.id === id);
      const pct = Math.round((w / total) * 100);
      return `
        <div class="muscle-weight-row">
          <span class="mw-name">${bp ? bp.name : id}</span>
          <input type="range" min="0" max="100" step="1" value="${w}"
                 data-action="muscle-weight" data-id="${id}" class="mw-slider">
          <span class="mw-pct">${pct}%</span>
        </div>
      `;
    }).join('');

    container.innerHTML = `
      <div class="muscle-weights-header">
        <span>XP distribution (normalized on save)</span>
        <button type="button" class="btn-secondary btn-mini" data-action="distribute-evenly">Even</button>
      </div>
      ${rows}
    `;
  }

  function _handleStatsPeriod(period) {
    currentStatsPeriod = period;
    document.querySelectorAll('.stats-period-btn').forEach(b => b.classList.toggle('active', b.dataset.period === period));
    _renderStats();
  }

  function _filterLogByPeriod(period) {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let cutoff;
    switch (period) {
      case 'day':   cutoff = today; break;
      case 'week':  cutoff = new Date(today.getTime() - 6 * 86400000); break;
      case 'month': cutoff = new Date(today.getTime() - 29 * 86400000); break;
      case 'year':  cutoff = new Date(today.getTime() - 364 * 86400000); break;
      default:      cutoff = new Date(today.getTime() - 6 * 86400000);
    }
    return state.workoutLog.filter(w => new Date(w.date) >= cutoff);
  }

  function _renderStats() {
    const logs = _filterLogByPeriod(currentStatsPeriod);
    const totalWorkouts = logs.length;
    const totalCalories = logs.reduce((sum, w) => sum + (w.totalCalories || 0), 0);
    const avgCal = totalWorkouts > 0 ? Math.round(totalCalories / totalWorkouts) : 0;

    // Summary cards
    document.getElementById('stats-summary').innerHTML = `
      <div class="stat-card"><div class="stat-value">${totalWorkouts}</div><div class="stat-label">Workouts</div></div>
      <div class="stat-card"><div class="stat-value">${Math.round(totalCalories)}</div><div class="stat-label">Calories</div></div>
      <div class="stat-card"><div class="stat-value">${avgCal}</div><div class="stat-label">Avg kcal/workout</div></div>
      <div class="stat-card"><div class="stat-value">${state.questsCompleted || 0}</div><div class="stat-label">Quests</div></div>
    `;

    // Body part XP breakdown
    const bpXp = {};
    DATA.BODY_PART_IDS.forEach(id => bpXp[id] = 0);
    logs.forEach(w => {
      w.exercises.forEach(ex => {
        if (ex.xpGained) {
          Object.entries(ex.xpGained).forEach(([partId, xp]) => {
            if (bpXp[partId] !== undefined) bpXp[partId] += xp;
          });
        }
      });
    });

    const bpContainer = document.getElementById('stats-bodyparts');
    const maxBpXp = Math.max(...Object.values(bpXp), 1);
    bpContainer.innerHTML = DATA.BODY_PARTS
      .map(bp => {
        const xp = bpXp[bp.id];
        const pct = Math.round((xp / maxBpXp) * 100);
        return `
          <div class="stats-row">
            <span class="stats-row-label">${bp.icon} ${bp.name}</span>
            <div class="stats-row-bar"><div class="stats-row-fill" style="width:${pct}%"></div></div>
            <span class="stats-row-value">${xp} XP</span>
          </div>`;
      }).join('');

    // Exercise breakdown
    const exMap = {};
    logs.forEach(w => {
      w.exercises.forEach(ex => {
        if (!exMap[ex.id]) exMap[ex.id] = { name: ex.name, unit: ex.unit, amount: 0, cal: 0 };
        exMap[ex.id].amount += ex.amount;
        exMap[ex.id].cal += (ex.calories || 0);
      });
    });
    const exList = Object.values(exMap).sort((a, b) => b.cal - a.cal);
    const exContainer = document.getElementById('stats-exercises');
    if (exList.length === 0) {
      exContainer.innerHTML = '<p style="color:var(--text-dim)">No data for this period.</p>';
    } else {
      exContainer.innerHTML = exList.map(ex => `
        <div class="stats-ex-row">
          <span class="stats-ex-name">${ex.name}</span>
          <span class="stats-ex-amount">${ex.amount} ${ex.unit}</span>
          <span class="stats-ex-cal">${Math.round(ex.cal)} kcal</span>
        </div>
      `).join('');
    }

    // Workout history
    const history = document.getElementById('workout-history');
    // Show newest first; keep global index in workoutLog for rollback
    const indexed = state.workoutLog
      .map((w, i) => ({ w, i }))
      .filter(({ w }) => logs.includes(w));
    const historyLogs = indexed.reverse().slice(0, 20);

    if (historyLogs.length === 0) {
      history.innerHTML = '<p style="color:var(--text-dim)">No workouts recorded for this period.</p>';
    } else {
      history.innerHTML = historyLogs.map(({ w, i }) => `
        <div class="history-card">
          <div class="history-header">
            <span class="history-date">${w.date}</span>
            <span class="history-cal">${w.totalCalories} kcal</span>
          </div>
          <ul class="history-exercises-list">
            ${w.exercises.map((e, ei) => `
              <li>
                <span class="history-ex-name">${e.name}</span>
                <span class="history-ex-amount">${e.amount} ${e.unit}</span>
                <button class="btn-rollback" data-action="rollback-exercise"
                        data-workout-idx="${i}" data-exercise-idx="${ei}"
                        title="Remove this exercise and roll back XP/achievements">&times;</button>
              </li>
            `).join('')}
          </ul>
        </div>
      `).join('');
    }
  }

  // ── Toast ──

  function _toast(msg, colorClass = '') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${colorClass}`;
    toast.textContent = msg;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }

  // ── Boot ──
  document.addEventListener('DOMContentLoaded', init);

  return { render, state: () => state };
})();
