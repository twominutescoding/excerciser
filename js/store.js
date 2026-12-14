// ── store.js ── localStorage + Firestore persistence layer ──

const Store = (() => {
  const KEY_PREFIX = 'excerciser_';

  let _db = null;
  let _userEmail = null;
  let _syncEnabled = false;
  let _saveTimeout = null;

  function _key() {
    return _userEmail ? KEY_PREFIX + _userEmail : KEY_PREFIX + 'anonymous';
  }

  function _defaultState() {
    return {
      profile: { name: '', createdAt: null },
      bodyParts: {},
      workoutLog: [],
      lifestyleLog: [],
      health: 100,
      lastHealthUpdate: null,
      quests: { date: null, items: [] },
      achievements: [],
      questsCompleted: 0,
      customExercises: [],
      programs: null,     // filled with starter programs on first load (P.migratePrograms)
      daily: {},          // watch entries per date: { 'YYYY-MM-DD': { steps, total } }
      activeRun: null,    // workout in progress: { programId, items: [{ exerciseId, sets: [{ v, done }] }] }
    };
  }

  function _initBodyParts(state) {
    DATA.BODY_PART_IDS.forEach(id => {
      if (!state.bodyParts[id]) {
        state.bodyParts[id] = { xp: 0, lastWorkout: null };
      }
    });
    return state;
  }

  // ── Firestore init ──

  function initFirestore(email) {
    try {
      if (typeof firebase === 'undefined' || !firebase.firestore) return false;
      if (!firebase.apps.length) {
        firebase.initializeApp(FIREBASE_CONFIG);
      }
      _db = firebase.firestore();
      _userEmail = email;
      _syncEnabled = true;
      console.info('Store: Firestore sync enabled for', email);
      return true;
    } catch (e) {
      console.warn('Store: Firestore init failed, localStorage only:', e);
      return false;
    }
  }

  function _userDoc() {
    if (!_db || !_userEmail) return null;
    return _db.collection('users').doc(_userEmail);
  }

  // ── Load ──

  function load() {
    try {
      const raw = localStorage.getItem(_key());
      if (raw) {
        const state = JSON.parse(raw);
        return _initBodyParts({ ..._defaultState(), ...state });
      }
    } catch (e) {
      console.warn('Store: corrupted data, resetting', e);
    }
    return _initBodyParts(_defaultState());
  }

  /** Load state from Firestore. Returns state or null if no remote data. */
  async function loadFromCloud() {
    const ref = _userDoc();
    if (!ref) return null;
    try {
      const doc = await ref.get();
      if (doc.exists) {
        const data = doc.data();
        const state = _initBodyParts({ ..._defaultState(), ...data });
        // Also update localStorage cache
        localStorage.setItem(_key(), JSON.stringify(state));
        console.info('Store: State loaded from Firestore');
        return state;
      }
    } catch (e) {
      console.warn('Store: Firestore load failed:', e);
    }
    return null;
  }

  // ── Save ──

  function save(state) {
    // Always save to localStorage immediately
    localStorage.setItem(_key(), JSON.stringify(state));

    // Debounced save to Firestore (300ms)
    if (_syncEnabled) {
      clearTimeout(_saveTimeout);
      _saveTimeout = setTimeout(() => _saveToCloud(state), 300);
    }
  }

  function _saveToCloud(state) {
    const ref = _userDoc();
    if (!ref) return;
    try {
      ref.set(JSON.parse(JSON.stringify(state)))
        .catch(e => console.warn('Store: Firestore save failed:', e));
    } catch (e) {
      console.warn('Store: Firestore save error:', e);
    }
  }

  function reset() {
    localStorage.removeItem(_key());
    return _initBodyParts(_defaultState());
  }

  // ── Helpers ──

  function addWorkout(state, workoutEntry) {
    state.workoutLog.push(workoutEntry);
    save(state);
  }

  function addLifestyleEvent(state, type) {
    const today = _today();
    state.lifestyleLog.push({ date: today, type });
    save(state);
  }

  function unlockAchievement(state, achievementId) {
    if (!state.achievements.includes(achievementId)) {
      state.achievements.push(achievementId);
      save(state);
      return true;
    }
    return false;
  }

  function addCustomExercise(state, exercise) {
    state.customExercises.push(exercise);
    save(state);
  }

  function updateCustomExercise(state, id, updates) {
    const idx = state.customExercises.findIndex(e => e.id === id);
    if (idx !== -1) {
      state.customExercises[idx] = { ...state.customExercises[idx], ...updates };
      save(state);
    }
  }

  function deleteCustomExercise(state, id) {
    state.customExercises = state.customExercises.filter(e => e.id !== id);
    save(state);
  }

  // Local calendar date (YYYY-MM-DD). toISOString() would give the UTC date,
  // which is still "yesterday" for an hour or two after local midnight in CET/CEST.
  function _today() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function freshState() {
    return _initBodyParts(_defaultState());
  }

  return {
    load,
    loadFromCloud,
    freshState,
    save,
    reset,
    initFirestore,
    addWorkout,
    addLifestyleEvent,
    unlockAchievement,
    addCustomExercise,
    updateCustomExercise,
    deleteCustomExercise,
    today: _today,
  };
})();
