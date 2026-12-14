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
    const levels = DATA.MUSCLE_IDS.map(id => levelFromXp(state.bodyParts[id]?.xp || 0));
    const sum = levels.reduce((a, b) => a + b, 0);
    return Math.floor(sum / levels.length);
  }

  // ── Energy ── kcal from Compendium METs and the user's body mass; calPerUnit stays the XP weight
  const bodyMass = state => +(state.profile && state.profile.weight) || DATA.REF_WEIGHT;
  // kcal per minute of work (null for custom exercises, which have no MET)
  const kcalPerMin = (state, ex) => (ex.met ? ex.met * 3.5 * bodyMass(state) / 200 : null);
  // kcal per unit (rep or minute); custom exercises scale their own estimate by body mass
  function kcalPerUnit(state, ex) {
    if (ex.met) return kcalPerMin(state, ex) * ex.sec / 60;
    return ex.calPerUnit * bodyMass(state) / DATA.REF_WEIGHT;
  }

  // Distance exercises: minutes and/or km; the missing one comes from the default speed
  function resolveDist(ex, min, km) {
    min = +min || 0; km = +km || 0;
    if (km && !min) min = Math.round(km / ex.dist * 60 * 10) / 10;
    const kmh = km && min ? Math.min(25, Math.max(2, km / (min / 60))) : ex.dist;
    return { min, km: km || null, kmh };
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

      let amount = entry.amount, perUnit = kcalPerUnit(state, exercise), km = null;
      if (exercise.dist && entry.km) {
        const d = resolveDist(exercise, amount, entry.km);
        amount = d.min; km = d.km; perUnit = DATA.acsmMet(d.kmh) * 3.5 * bodyMass(state) / 200;
      }
      const calories = amount * perUnit;
      const effort = amount * exercise.calPerUnit;            // XP basis, independent of body mass
      totalCalories += calories;
      const exerciseXpMap = {};

      Object.entries(exercise.muscles).forEach(([bodyPartId, pct]) => {
        const rawXp = effort * pct * DATA.XP_MULTIPLIER * healthMult;
        const xp = Math.round(rawXp);
        exerciseXpMap[bodyPartId] = xp;

        if (state.bodyParts[bodyPartId]) {
          state.bodyParts[bodyPartId].xp += xp;
          state.bodyParts[bodyPartId].lastWorkout = today;
          state.bodyParts[bodyPartId].lastDecayApplied = null;
        }
      });

      workoutResult.exercises.push({
        id: exercise.id,
        name: exercise.name,
        amount,
        ...(km ? { km } : {}),
        unit: exercise.unit,
        calories: Math.round(calories * 10) / 10,
        xpGained: exerciseXpMap,
      });
    });

    workoutResult.totalCalories = Math.round(totalCalories);
    Store.addWorkout(state, workoutResult);
    Store.save(state);

    return workoutResult;
  }

  // ── Rollback ──

  // part (optional): { amount, calories, xpGained } — undo only that slice of the entry (one set)
  function rollbackExercise(state, workoutIdx, exerciseIdx, part) {
    const workout = state.workoutLog[workoutIdx];
    if (!workout) return null;
    const ex = workout.exercises[exerciseIdx];
    if (!ex) return null;

    const workoutDate = workout.date;
    const result = {
      exercise: ex,
      workoutDate,
      workoutDeleted: false,
      revertedQuests: [],
      removedAchievements: [],
    };

    const gained = (part && part.xpGained) || ex.xpGained;
    const partial = !!part && part.amount < ex.amount - 1e-9;

    // 1. Revert XP per body part
    if (gained) {
      Object.entries(gained).forEach(([bpId, xp]) => {
        const bp = state.bodyParts[bpId];
        if (bp) bp.xp = Math.max(0, bp.xp - xp);
      });
    }

    // 2. Shrink the entry, or remove it (and the workout itself if it became empty)
    if (partial) {
      ex.amount = Math.round((ex.amount - part.amount) * 100) / 100;
      ex.calories = Math.max(0, Math.round(((ex.calories || 0) - (part.calories || 0)) * 10) / 10);
      Object.entries(gained || {}).forEach(([bpId, xp]) => { ex.xpGained[bpId] = Math.max(0, (ex.xpGained[bpId] || 0) - xp); });
    } else {
      workout.exercises.splice(exerciseIdx, 1);
    }
    if (!partial && workout.exercises.length === 0) {
      state.workoutLog.splice(workoutIdx, 1);
      result.workoutDeleted = true;
    } else {
      workout.totalCalories = Math.round(
        workout.exercises.reduce((s, e) => s + (e.calories || 0), 0)
      );
    }

    // 3. Reset lastWorkout / lastDecayApplied for affected body parts
    if (gained) {
      Object.keys(gained).forEach(bpId => {
        const bp = state.bodyParts[bpId];
        if (!bp) return;
        const lastDate = _findLastWorkoutDate(state, bpId);
        bp.lastWorkout = lastDate;
        if (!lastDate) bp.lastDecayApplied = null;
      });
    }

    // 4. Roll back quest progress if quests are from the same date as the workout
    if (state.quests.date === workoutDate && state.quests.items) {
      state.quests.items.forEach(quest => {
        const template = DATA.QUEST_TEMPLATES.find(t => t.id === quest.templateId);
        if (!template || !gained) return;
        const xpForPart = gained[template.bodyPartId] || 0;
        if (xpForPart === 0) return;
        quest.progress = Math.max(0, quest.progress - xpForPart);
        if (quest.completed && quest.progress < template.targetXp) {
          quest.completed = false;
          state.questsCompleted = Math.max(0, (state.questsCompleted || 0) - 1);
          result.revertedQuests.push(template);
        }
      });
    }

    // 5. Recheck achievements — drop any that are no longer satisfied
    const stats = _computeStats(state);
    const kept = [];
    state.achievements.forEach(achId => {
      const ach = DATA.ACHIEVEMENTS.find(a => a.id === achId);
      if (!ach) return; // drop unknown
      if (ach.check(stats)) {
        kept.push(achId);
      } else {
        result.removedAchievements.push(ach);
      }
    });
    state.achievements = kept;

    Store.save(state);
    return result;
  }

  function _findLastWorkoutDate(state, bodyPartId) {
    let latest = null;
    state.workoutLog.forEach(w => {
      const touches = w.exercises.some(e => e.xpGained && e.xpGained[bodyPartId]);
      if (touches && (!latest || w.date > latest)) latest = w.date;
    });
    return latest;
  }

  // ── Decay ──

  function applyDecay(state) {
    const today = Store.today();
    const todayMs = new Date(today).getTime();
    const report = { totalLost: 0, totalLevelsLost: 0, perPart: [] };

    DATA.BODY_PART_IDS.forEach(id => {
      const bp = state.bodyParts[id];
      if (!bp || bp.xp <= 0 || !bp.lastWorkout) return;

      // Anchor = last day we already applied decay to (or end of grace period)
      const graceEnd = _addDays(bp.lastWorkout, DATA.DECAY_GRACE_DAYS);
      const anchor = bp.lastDecayApplied && bp.lastDecayApplied > graceEnd
        ? bp.lastDecayApplied
        : graceEnd;
      const anchorMs = new Date(anchor).getTime();
      const newDays = Math.floor((todayMs - anchorMs) / 86400000);

      if (newDays > 0) {
        const decayFactor = Math.pow(1 - DATA.DECAY_RATE, newDays);
        const xpBefore = bp.xp;
        const levelBefore = levelFromXp(xpBefore);
        const xpAfter = Math.max(0, Math.round(xpBefore * decayFactor));
        const levelAfter = levelFromXp(xpAfter);
        const lost = xpBefore - xpAfter;
        bp.xp = xpAfter;
        bp.lastDecayApplied = today;

        if (lost > 0) {
          report.totalLost += lost;
          report.totalLevelsLost += Math.max(0, levelBefore - levelAfter);
          const part = DATA.BODY_PARTS.find(p => p.id === id);
          report.perPart.push({
            id,
            name: part ? part.name : id,
            lost,
            xpBefore,
            xpAfter,
            levelBefore,
            levelAfter,
            days: newDays,
          });
        }
      }
    });

    report.perPart.sort((a, b) => b.lost - a.lost);
    Store.save(state);
    return report;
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
    const days = Math.min(1, uniqueDays / DATA.FORM_TARGET_WORKOUTS);
    const cardio = Math.min(1, cardioWeek(state).total / DATA.CARDIO_WEEK_TARGET);
    return Math.round(100 * ((1 - DATA.FORM_CARDIO_SHARE) * days + DATA.FORM_CARDIO_SHARE * cardio));
  }

  // ── Cardio minutes (like a watch's intensity minutes) ──
  // Time on moves that train the heart (muscles.cardio > 0); vigorous ones (MET ≥ 6, or speed for runs) count double.
  function cardioMinutes(ex, entry) {
    if (!ex || !ex.muscles || !ex.muscles.cardio || !(entry.amount > 0)) return 0;
    const min = ex.unit === 'min' ? entry.amount : entry.amount * (ex.sec || 3) / 60;
    let met = ex.met || 0;
    if (ex.dist && entry.km) met = DATA.acsmMet(Math.min(25, Math.max(2, entry.km / (entry.amount / 60))));
    return min * (met >= DATA.VIGOROUS_MET ? 2 : 1);
  }
  // A day's cardio minutes: the watch's intensity minutes when entered, otherwise the workouts logged here
  function cardioDay(state, date) {
    const w = state.daily && state.daily[date];
    if (w && w.im > 0) return { min: w.im, watch: true };
    const all = [...DATA.EXERCISES, ...(state.customExercises || [])];
    const min = state.workoutLog.filter(l => l.date === date)
      .reduce((a, l) => a + l.exercises.reduce((b, x) => b + cardioMinutes(all.find(e => e.id === x.id), x), 0), 0);
    return { min: Math.round(min), watch: false };
  }
  // Last 7 days, oldest first
  function cardioWeek(state) {
    const days = [];
    for (let i = 6; i >= 0; i--) { const date = _addDays(Store.today(), -i); days.push({ date, ...cardioDay(state, date) }); }
    return { days, total: days.reduce((a, d) => a + d.min, 0), target: DATA.CARDIO_WEEK_TARGET };
  }

  // ── Quests ──

  // Three quests a day for the three weakest muscles (lowest XP); ties are broken by a daily seed
  function generateDailyQuests(state) {
    const today = Store.today();

    // If quests already generated for today, return existing
    if (state.quests.date === today) return state.quests.items;

    const seed = _dateToSeed(today);
    const xp = t => state.bodyParts[t.bodyPartId]?.xp || 0;
    const weakest = DATA.QUEST_TEMPLATES.filter(t => DATA.MUSCLE_IDS.includes(t.bodyPartId))
      .map((t, i) => ({ t, r: _seededRandom(seed + i) }))
      .sort((a, b) => (xp(a.t) - xp(b.t)) || (a.r - b.r))
      .map(x => x.t);

    const dailyQuests = weakest.slice(0, 3).map(template => ({
      templateId: template.id,
      progress: 0,
      completed: false,
    }));

    state.quests = { date: today, items: dailyQuests };
    Store.save(state);
    return dailyQuests;
  }

  // ── Weekly quests ── progress is derived from the week's workoutLog, so ticks and rollbacks both count
  function _weekStart(iso) {
    const dow = (new Date(iso + 'T00:00:00Z').getUTCDay() + 6) % 7;   // Monday = 0
    return _addDays(iso, -dow);
  }

  function generateWeeklyQuests(state) {
    const week = _weekStart(Store.today());
    if (state.weekly && state.weekly.week === week) return state.weekly;
    const seed = _dateToSeed(week);
    const xp = id => state.bodyParts[id]?.xp || 0;
    const weakest = DATA.MUSCLE_IDS
      .map((id, i) => ({ id, r: _seededRandom(seed + i) }))
      .sort((a, b) => (xp(a.id) - xp(b.id)) || (a.r - b.r))[0].id;
    const rest = DATA.WEEKLY_QUEST_TEMPLATES.filter(t => t.id !== 'w_weak')
      .map((t, i) => ({ t, r: _seededRandom(seed * 3 + i * 7) }))
      .sort((a, b) => a.r - b.r).slice(0, 2).map(x => x.t);
    state.weekly = {
      week,
      items: [{ templateId: 'w_weak', part: weakest, completed: false }, ...rest.map(t => ({ templateId: t.id, completed: false }))],
    };
    Store.save(state);
    return state.weekly;
  }

  function weeklyQuests(state) {
    const w = generateWeeklyQuests(state);
    const today = Store.today();
    const dates = Array.from({ length: 7 }, (_, i) => _addDays(w.week, i));
    // cumulative stats after each day of the week
    const cum = dates.map(d => _computeStats({ ...state, workoutLog: state.workoutLog.filter(l => l.date >= w.week && l.date <= d) }));
    const items = w.items.map(item => {
      const t = DATA.WEEKLY_QUEST_TEMPLATES.find(x => x.id === item.templateId);
      if (!t) return null;
      const stat = t.id === 'w_weak' ? 'xp_' + item.part : t.stat;
      const pname = item.part ? DATA.BODY_PARTS.find(p => p.id === item.part).name : '';
      const at = i => cum[i][stat] || 0;
      const progress = at(6);
      const fmt = n => Math.round(n).toLocaleString('en-US');
      return {
        ...item, ...t, stat,
        name: item.part ? `${t.name}: ${pname}` : t.name,
        desc: t.desc(fmt(t.target), pname),
        progress, pct: Math.min(100, (progress / t.target) * 100),
        progressLabel: fmt(Math.min(progress, t.target)), targetLabel: fmt(t.target),
        perDay: dates.map((d, i) => ({
          date: d, label: 'MTWTFSS'[i], future: d > today, today: d === today,
          share: Math.min(1, Math.max(0, at(i) - (i ? at(i - 1) : 0)) / t.target).toFixed(3),
        })),
      };
    }).filter(Boolean);
    return { week: w.week, items, daysLeft: dates.filter(d => d >= today).length };
  }

  // Marks weekly quests done (bonus XP like daily quests) or back in progress after a rollback
  function updateWeeklyQuests(state) {
    const { items } = weeklyQuests(state);
    const completed = [], reverted = [];
    items.forEach(q => {
      const item = state.weekly.items.find(i => i.templateId === q.templateId);
      if (!item.completed && q.progress >= q.target) {
        item.completed = true;
        state.questsCompleted = (state.questsCompleted || 0) + 1;
        const bonus = Math.round(q.xpReward / DATA.MUSCLE_IDS.length);
        DATA.MUSCLE_IDS.forEach(id => { state.bodyParts[id].xp += bonus; });
        completed.push(q);
      } else if (item.completed && q.progress < q.target) {
        item.completed = false;
        state.questsCompleted = Math.max(0, (state.questsCompleted || 0) - 1);
        reverted.push(q);
      }
    });
    Store.save(state);
    return { completed, reverted };
  }

  function updateQuestProgress(state, workoutResult) {
    if (!state.quests.items) return [];

    const completed = [];
    state.quests.items.forEach(quest => {
      if (quest.completed) return;

      const template = DATA.QUEST_TEMPLATES.find(t => t.id === quest.templateId);
      if (!template) return;

      workoutResult.exercises.forEach(ex => {
        if (ex.xpGained && ex.xpGained[template.bodyPartId]) {
          quest.progress += ex.xpGained[template.bodyPartId];
        }
      });

      if (quest.progress >= template.targetXp && !quest.completed) {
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

  // Flat stats object read by DATA.ACHIEVEMENTS (each achievement: stat key + target)
  function _computeStats(state) {
    const levels = DATA.BODY_PART_IDS.map(id => levelFromXp(state.bodyParts[id]?.xp || 0));
    const all = [...DATA.EXERCISES, ...(state.customExercises || [])];
    const byId = Object.fromEntries(all.map(e => [e.id, e]));
    const st = {
      workouts: state.workoutLog.length,
      streak: _calculateStreak(state),
      calories: 0, bestDayCal: 0,
      quests: state.questsCompleted || 0,
      overall: overallLevel(state),
      maxLevel: Math.max(0, ...levels.filter((_, i) => DATA.MUSCLE_IDS.includes(DATA.BODY_PART_IDS[i]))),
      minLevel: Math.min(...levels.filter((_, i) => DATA.MUSCLE_IDS.includes(DATA.BODY_PART_IDS[i]))),
      health: state.health,
      form: computeForm(state),
      programs: (state.programs || []).length,
      customEx: (state.customExercises || []).length,
      pushups: 0, squats: 0, lunges: 0, burpees: 0, curls: 0, abReps: 0, jacks: 0, plankMin: 0, runMin: 0,
      cardioMin: 0, weightReps: 0, bwReps: 0, totalReps: 0,
      distinctEx: 0, bestDayEx: 0, bestDayMuscles: 0, activeDays: 0,
      exerciseTotals: {},
    };
    DATA.BODY_PART_IDS.forEach((id, i) => { st['lvl_' + id] = levels[i]; st['xp_' + id] = 0; });

    const days = {};
    state.workoutLog.forEach(w => {
      const d = days[w.date] || (days[w.date] = { cal: 0, ex: new Set(), muscles: new Set() });
      d.cal += w.totalCalories || 0;
      st.calories += w.totalCalories || 0;
      w.exercises.forEach(x => {
        const id = x.id, amt = x.amount || 0, def = byId[id] || { type: '', unit: x.unit };
        st.exerciseTotals[id] = (st.exerciseTotals[id] || 0) + amt;
        d.ex.add(id);
        Object.entries(x.xpGained || {}).forEach(([bp, v]) => {
          if (('xp_' + bp) in st) st['xp_' + bp] += v;
          if (v > 0) d.muscles.add(bp);
        });
        const reps = x.unit === 'reps';
        if (reps) st.totalReps += amt;
        if (reps && def.type === 'weights') st.weightReps += amt;
        if (reps && def.type === 'bodyweight') st.bwReps += amt;
        st.cardioMin += cardioMinutes(byId[id], x);
        if (id.includes('pushup')) st.pushups += amt;
        if (id.includes('squat')) st.squats += amt;
        if (id.includes('lunge')) st.lunges += amt;
        if (id.includes('burpee')) st.burpees += amt;
        if (id.startsWith('db_') && id.includes('curl')) st.curls += amt;
        if (id.includes('crunch') || id.includes('situp')) st.abReps += amt;
        if (id === 'jumping_jacks' || id === 'star_jumps') st.jacks += amt;
        if (id.includes('plank') && x.unit === 'min') st.plankMin += amt;
        if ((id === 'running' || id === 'treadmill') && x.unit === 'min') st.runMin += amt;
      });
    });
    Object.values(days).forEach(d => {
      st.bestDayCal = Math.max(st.bestDayCal, d.cal);
      st.bestDayEx = Math.max(st.bestDayEx, d.ex.size);
      st.bestDayMuscles = Math.max(st.bestDayMuscles, d.muscles.size);
    });
    st.activeDays = Object.keys(days).length;
    st.cardioMin = Math.round(st.cardioMin);
    st.musclesHit = DATA.MUSCLE_IDS.filter(id => st['xp_' + id] > 0).length;
    st.distinctEx = Object.keys(st.exerciseTotals).length;
    return st;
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

  // Pure date arithmetic in UTC so daylight-saving changes can't shift the result by a day
  function _addDays(dateStr, days) {
    const d = new Date(dateStr + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
  }

  return {
    xpForLevel,
    levelFromXp,
    xpProgress,
    overallLevel,
    processWorkout,
    rollbackExercise,
    applyDecay,
    computeHealth,
    applyLifestylePenalty,
    hasLifestyleToday,
    computeForm,
    generateDailyQuests,
    updateQuestProgress,
    checkAchievements,
    achievementStats: _computeStats,
    kcalPerUnit,
    resolveDist,
    cardioMinutes,
    cardioWeek,
    kcalPerMin,
    bodyMass,
    generateWeeklyQuests,
    weeklyQuests,
    updateWeeklyQuests,
  };
})();
