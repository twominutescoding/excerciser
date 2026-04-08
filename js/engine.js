// ── engine.js ── RPG mechanics: XP, leveling, decay, health, form, quests ──

const Engine = (() => {

  // ── Level / XP ──

  function xpForLevel(level) {
    if (level <= 0) return 0;
    return Math.round(DATA.XP_BASE * Math.pow(DATA.XP_GROWTH, level - 1));
  }

  function levelFromXp(xp) {
    let level = 0;
    let needed = xpForLevel(1);
    while (xp >= needed) {
      level++;
      needed = xpForLevel(level + 1);
    }
    return level;
  }

  function xpProgress(xp) {
    const level = levelFromXp(xp);
    const currentLevelXp = level === 0 ? 0 : xpForLevel(level);
    const nextLevelXp = xpForLevel(level + 1);
    return {
      level,
      currentXp: xp,
      xpIntoLevel: xp - currentLevelXp,
      xpNeeded: nextLevelXp - currentLevelXp,
      percent: Math.min(100, ((xp - currentLevelXp) / (nextLevelXp - currentLevelXp)) * 100),
    };
  }

  function overallLevel(state) {
    const levels = DATA.BODY_PART_IDS.map(id => levelFromXp(state.bodyParts[id]?.xp || 0));
    const sum = levels.reduce((a, b) => a + b, 0);
    return Math.floor(sum / levels.length);
  }

  // ── Process Workout ──

  function processWorkout(state, exerciseEntries) {
    // exerciseEntries: [{ exerciseId, amount }]
    const today = Store.today();
    const healthMult = state.health / DATA.HEALTH_MAX;
    const workoutResult = { date: today, exercises: [] };
    let totalCalories = 0;

    const allExercises = [...DATA.EXERCISES, ...(state.customExercises || [])];

    exerciseEntries.forEach(entry => {
      const exercise = allExercises.find(e => e.id === entry.exerciseId);
      if (!exercise) return;

      const calories = entry.amount * exercise.calPerUnit;
      totalCalories += calories;
      const exerciseXpMap = {};

      Object.entries(exercise.muscles).forEach(([bodyPartId, pct]) => {
        const rawXp = calories * pct * DATA.XP_MULTIPLIER * healthMult;
        const xp = Math.round(rawXp);
        exerciseXpMap[bodyPartId] = xp;

        if (state.bodyParts[bodyPartId]) {
          state.bodyParts[bodyPartId].xp += xp;
          state.bodyParts[bodyPartId].lastWorkout = today;
        }
      });

      workoutResult.exercises.push({
        id: exercise.id,
        name: exercise.name,
        amount: entry.amount,
        unit: exercise.unit,
        calories: Math.round(calories),
        xpGained: exerciseXpMap,
      });
    });

    workoutResult.totalCalories = Math.round(totalCalories);
    Store.addWorkout(state, workoutResult);
    Store.save(state);

    return workoutResult;
  }

  // ── Decay ──

  function applyDecay(state) {
    const today = Store.today();
    const todayMs = new Date(today).getTime();

    DATA.BODY_PART_IDS.forEach(id => {
      const bp = state.bodyParts[id];
      if (!bp || bp.xp <= 0 || !bp.lastWorkout) return;

      const lastMs = new Date(bp.lastWorkout).getTime();
      const daysSince = Math.floor((todayMs - lastMs) / 86400000);

      if (daysSince > DATA.DECAY_GRACE_DAYS) {
        const decayDays = daysSince - DATA.DECAY_GRACE_DAYS;
        const decayFactor = Math.pow(1 - DATA.DECAY_RATE, decayDays);
        bp.xp = Math.max(0, Math.round(bp.xp * decayFactor));
      }
    });

    Store.save(state);
  }

  // ── Health ──
  // Called on boot only. Applies daily recovery for each clean day since last update.
  // Lifestyle penalties are applied directly in the handler, not here.

  function computeHealth(state) {
    const today = Store.today();

    // If already computed today, nothing to do
    if (state.lastHealthUpdate === today) return state.health;

    const lastUpdate = state.lastHealthUpdate || state.profile.createdAt || today;
    const lastMs = new Date(lastUpdate).getTime();
    const todayMs = new Date(today).getTime();
    const daysPassed = Math.floor((todayMs - lastMs) / 86400000);

    // For each day that passed, check for recovery
    for (let d = 1; d <= daysPassed; d++) {
      const checkDate = _addDays(lastUpdate, d);
      const hadBadEvents = state.lifestyleLog.some(e =>
        e.date === checkDate && (e.type === 'alcohol' || e.type === 'sweets')
      );
      if (!hadBadEvents) {
        state.health = Math.min(DATA.HEALTH_MAX, state.health + DATA.HEALTH_RECOVERY_PER_DAY);
      }
    }

    state.lastHealthUpdate = today;
    Store.save(state);
    return state.health;
  }

  // Apply a lifestyle penalty directly (called from app handler)
  function applyLifestylePenalty(state, type) {
    if (type === 'alcohol') state.health = Math.max(0, state.health - DATA.HEALTH_ALCOHOL_PENALTY);
    if (type === 'sweets') state.health = Math.max(0, state.health - DATA.HEALTH_SWEETS_PENALTY);
    Store.save(state);
  }

  // Check if a lifestyle type was already logged today
  function hasLifestyleToday(state, type) {
    const today = Store.today();
    return state.lifestyleLog.some(e => e.date === today && e.type === type);
  }

  // ── Form ──

  function computeForm(state) {
    const today = Store.today();
    const todayMs = new Date(today).getTime();
    const windowMs = DATA.FORM_WINDOW_DAYS * 86400000;

    const recentWorkouts = state.workoutLog.filter(w => {
      const wMs = new Date(w.date).getTime();
      return (todayMs - wMs) < windowMs;
    });

    // Count unique days
    const uniqueDays = new Set(recentWorkouts.map(w => w.date)).size;
    return Math.min(100, Math.round((uniqueDays / DATA.FORM_TARGET_WORKOUTS) * 100));
  }

  // ── Quests ──

  function generateDailyQuests(state) {
    const today = Store.today();

    // If quests already generated for today, return existing
    if (state.quests.date === today) return state.quests.items;

    // Seeded pseudo-random based on date
    const seed = _dateToSeed(today);
    const shuffled = [...DATA.QUEST_TEMPLATES].sort((a, b) => _seededRandom(seed + a.id.length) - _seededRandom(seed + b.id.length));

    const dailyQuests = shuffled.slice(0, 3).map(template => ({
      templateId: template.id,
      progress: 0,
      completed: false,
    }));

    state.quests = { date: today, items: dailyQuests };
    Store.save(state);
    return dailyQuests;
  }

  function updateQuestProgress(state, workoutResult) {
    if (!state.quests.items) return [];

    const completed = [];
    state.quests.items.forEach(quest => {
      if (quest.completed) return;

      const template = DATA.QUEST_TEMPLATES.find(t => t.id === quest.templateId);
      if (!template) return;

      workoutResult.exercises.forEach(ex => {
        if (ex.id === template.exerciseId) {
          quest.progress += ex.amount;
        }
      });

      if (quest.progress >= template.targetAmount && !quest.completed) {
        quest.completed = true;
        state.questsCompleted = (state.questsCompleted || 0) + 1;
        completed.push(template);
      }
    });

    Store.save(state);
    return completed;
  }

  // ── Achievements ──

  function checkAchievements(state) {
    const stats = _computeStats(state);
    const newlyUnlocked = [];

    DATA.ACHIEVEMENTS.forEach(achievement => {
      if (state.achievements.includes(achievement.id)) return;
      if (achievement.check(stats)) {
        Store.unlockAchievement(state, achievement.id);
        newlyUnlocked.push(achievement);
      }
    });

    return newlyUnlocked;
  }

  function _computeStats(state) {
    const levels = DATA.BODY_PART_IDS.map(id => levelFromXp(state.bodyParts[id]?.xp || 0));
    const totalCalories = state.workoutLog.reduce((sum, w) => sum + (w.totalCalories || 0), 0);

    // Exercise totals
    const exerciseTotals = {};
    state.workoutLog.forEach(w => {
      w.exercises.forEach(ex => {
        exerciseTotals[ex.id] = (exerciseTotals[ex.id] || 0) + ex.amount;
      });
    });

    // Streak calculation
    const streak = _calculateStreak(state);

    return {
      totalWorkouts: state.workoutLog.length,
      maxBodyPartLevel: Math.max(...levels, 0),
      minBodyPartLevel: Math.min(...levels, 0),
      streak,
      totalCalories,
      health: state.health,
      form: computeForm(state),
      questsCompleted: state.questsCompleted || 0,
      exerciseTotals,
      overallLevel: overallLevel(state),
    };
  }

  function _calculateStreak(state) {
    if (state.workoutLog.length === 0) return 0;

    const dates = [...new Set(state.workoutLog.map(w => w.date))].sort().reverse();
    const today = Store.today();

    // Check if worked out today or yesterday
    if (dates[0] !== today) {
      const yesterday = _addDays(today, -1);
      if (dates[0] !== yesterday) return 0;
    }

    let streak = 1;
    for (let i = 1; i < dates.length; i++) {
      const expected = _addDays(dates[i - 1], -1);
      if (dates[i] === expected) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  }

  // ── Utility ──

  function _dateToSeed(dateStr) {
    let hash = 0;
    for (let i = 0; i < dateStr.length; i++) {
      hash = ((hash << 5) - hash) + dateStr.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash);
  }

  function _seededRandom(seed) {
    const x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
  }

  function _addDays(dateStr, days) {
    const d = new Date(dateStr);
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  }

  return {
    xpForLevel,
    levelFromXp,
    xpProgress,
    overallLevel,
    processWorkout,
    applyDecay,
    computeHealth,
    applyLifestylePenalty,
    hasLifestyleToday,
    computeForm,
    generateDailyQuests,
    updateQuestProgress,
    checkAchievements,
  };
})();
