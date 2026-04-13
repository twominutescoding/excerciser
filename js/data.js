// ── data.js ── RPG Fitness Tracker constants & definitions ──

const DATA = (() => {
  // ── Body Parts ──
  const BODY_PARTS = [
    { id: 'chest',     name: 'Chest',       icon: '🫁' },
    { id: 'back',      name: 'Back',        icon: '🔙' },
    { id: 'shoulders', name: 'Shoulders',   icon: '🏔️' },
    { id: 'biceps',    name: 'Biceps',      icon: '💪' },
    { id: 'triceps',   name: 'Triceps',     icon: '🦾' },
    { id: 'abs',       name: 'Abs',         icon: '🎯' },
    { id: 'quads',     name: 'Quads',       icon: '🦵' },
    { id: 'hamstrings',name: 'Hamstrings',  icon: '🦿' },
    { id: 'glutes',    name: 'Glutes',      icon: '🍑' },
    { id: 'calves',    name: 'Calves',      icon: '🏃' },
  ];

  const BODY_PART_IDS = BODY_PARTS.map(bp => bp.id);

  // ── Exercises ──
  // type: 'bodyweight' | 'cardio' | 'weights'
  // unit: 'reps' | 'min' | 'km' | 'reps'
  // calPerUnit: approximate calories burned per unit
  // muscles: { bodyPartId: percentage } — how XP is distributed
  const EXERCISES = [
    // ── Bodyweight ──
    { id: 'pushups',        name: 'Push-ups',              type: 'bodyweight', unit: 'reps', calPerUnit: 0.4,  muscles: { chest: 0.50, triceps: 0.30, shoulders: 0.20 } },
    { id: 'diamond_pushups',name: 'Diamond Push-ups',      type: 'bodyweight', unit: 'reps', calPerUnit: 0.5,  muscles: { triceps: 0.50, chest: 0.35, shoulders: 0.15 } },
    { id: 'wide_pushups',   name: 'Wide Push-ups',         type: 'bodyweight', unit: 'reps', calPerUnit: 0.4,  muscles: { chest: 0.60, shoulders: 0.25, triceps: 0.15 } },
    { id: 'pike_pushups',   name: 'Pike Push-ups',         type: 'bodyweight', unit: 'reps', calPerUnit: 0.5,  muscles: { shoulders: 0.55, triceps: 0.30, chest: 0.15 } },
    { id: 'dips_chair',     name: 'Chair Dips',            type: 'bodyweight', unit: 'reps', calPerUnit: 0.5,  muscles: { triceps: 0.50, chest: 0.35, shoulders: 0.15 } },
    { id: 'squats',         name: 'Squats',                type: 'bodyweight', unit: 'reps', calPerUnit: 0.5,  muscles: { quads: 0.50, glutes: 0.35, hamstrings: 0.15 } },
    { id: 'lunges',         name: 'Lunges',                type: 'bodyweight', unit: 'reps', calPerUnit: 0.5,  muscles: { quads: 0.40, glutes: 0.35, hamstrings: 0.25 } },
    { id: 'glute_bridge',   name: 'Glute Bridge',          type: 'bodyweight', unit: 'reps', calPerUnit: 0.3,  muscles: { glutes: 0.60, hamstrings: 0.30, abs: 0.10 } },
    { id: 'wall_sit',       name: 'Wall Sit',              type: 'bodyweight', unit: 'min',  calPerUnit: 5.0,  muscles: { quads: 0.60, glutes: 0.25, calves: 0.15 } },
    { id: 'step_ups',       name: 'Step-ups (chair)',      type: 'bodyweight', unit: 'reps', calPerUnit: 0.5,  muscles: { quads: 0.40, glutes: 0.35, calves: 0.15, hamstrings: 0.10 } },
    { id: 'calf_raises',    name: 'Calf Raises',           type: 'bodyweight', unit: 'reps', calPerUnit: 0.2,  muscles: { calves: 0.90, quads: 0.10 } },
    { id: 'plank',          name: 'Plank',                 type: 'bodyweight', unit: 'min',  calPerUnit: 4.0,  muscles: { abs: 0.70, shoulders: 0.15, back: 0.15 } },
    { id: 'side_plank',     name: 'Side Plank',            type: 'bodyweight', unit: 'min',  calPerUnit: 3.5,  muscles: { abs: 0.65, shoulders: 0.20, back: 0.15 } },
    { id: 'crunches',       name: 'Crunches',              type: 'bodyweight', unit: 'reps', calPerUnit: 0.3,  muscles: { abs: 0.90, back: 0.10 } },
    { id: 'leg_raises',     name: 'Leg Raises',            type: 'bodyweight', unit: 'reps', calPerUnit: 0.4,  muscles: { abs: 0.70, quads: 0.20, hamstrings: 0.10 } },
    { id: 'mountain_climb', name: 'Mountain Climbers',     type: 'bodyweight', unit: 'reps', calPerUnit: 0.4,  muscles: { abs: 0.40, quads: 0.30, shoulders: 0.15, glutes: 0.15 } },
    { id: 'burpees',        name: 'Burpees',               type: 'bodyweight', unit: 'reps', calPerUnit: 1.0,  muscles: { quads: 0.25, chest: 0.20, shoulders: 0.15, abs: 0.15, triceps: 0.10, glutes: 0.15 } },
    { id: 'superman',       name: 'Superman',              type: 'bodyweight', unit: 'reps', calPerUnit: 0.3,  muscles: { back: 0.60, glutes: 0.25, hamstrings: 0.15 } },

    // ── Cardio ──
    { id: 'walking',        name: 'Walking',               type: 'cardio', unit: 'min', calPerUnit: 4.5,  muscles: { quads: 0.25, calves: 0.30, glutes: 0.25, hamstrings: 0.20 } },
    { id: 'running',        name: 'Running',               type: 'cardio', unit: 'min', calPerUnit: 11.0, muscles: { quads: 0.30, hamstrings: 0.25, calves: 0.25, glutes: 0.20 } },
    { id: 'cycling',        name: 'Cycling',               type: 'cardio', unit: 'min', calPerUnit: 8.0,  muscles: { quads: 0.40, hamstrings: 0.25, calves: 0.20, glutes: 0.15 } },
    { id: 'treadmill',      name: 'Treadmill',             type: 'cardio', unit: 'min', calPerUnit: 4.5,  muscles: { quads: 0.25, calves: 0.30, glutes: 0.25, hamstrings: 0.20 } },

    // ── Weights (dumbbells 2-15 kg) ──
    { id: 'db_bench_press', name: 'DB Bench Press',         type: 'weights', unit: 'reps', calPerUnit: 0.7, muscles: { chest: 0.55, triceps: 0.25, shoulders: 0.20 } },
    { id: 'db_flyes',       name: 'DB Flyes',               type: 'weights', unit: 'reps', calPerUnit: 0.5, muscles: { chest: 0.70, shoulders: 0.20, biceps: 0.10 } },
    { id: 'db_shoulder_press',name:'DB Shoulder Press',     type: 'weights', unit: 'reps', calPerUnit: 0.6, muscles: { shoulders: 0.60, triceps: 0.25, chest: 0.15 } },
    { id: 'db_lateral_raise',name:'Lateral Raise',          type: 'weights', unit: 'reps', calPerUnit: 0.4, muscles: { shoulders: 0.80, triceps: 0.10, back: 0.10 } },
    { id: 'db_front_raise', name: 'Front Raise',            type: 'weights', unit: 'reps', calPerUnit: 0.4, muscles: { shoulders: 0.75, chest: 0.15, biceps: 0.10 } },
    { id: 'db_bicep_curl',  name: 'DB Bicep Curl',          type: 'weights', unit: 'reps', calPerUnit: 0.4, muscles: { biceps: 0.85, shoulders: 0.15 } },
    { id: 'db_hammer_curl', name: 'Hammer Curl',            type: 'weights', unit: 'reps', calPerUnit: 0.4, muscles: { biceps: 0.70, shoulders: 0.15, back: 0.15 } },
    { id: 'db_tricep_ext',  name: 'DB Tricep Extension',    type: 'weights', unit: 'reps', calPerUnit: 0.4, muscles: { triceps: 0.85, shoulders: 0.15 } },
    { id: 'db_kickback',    name: 'Tricep Kickback',        type: 'weights', unit: 'reps', calPerUnit: 0.35,muscles: { triceps: 0.80, shoulders: 0.20 } },
    { id: 'db_row',         name: 'DB Row',                 type: 'weights', unit: 'reps', calPerUnit: 0.6, muscles: { back: 0.55, biceps: 0.30, shoulders: 0.15 } },
    { id: 'db_deadlift',    name: 'DB Deadlift',            type: 'weights', unit: 'reps', calPerUnit: 0.8, muscles: { back: 0.30, hamstrings: 0.30, glutes: 0.25, quads: 0.15 } },
    { id: 'db_goblet_squat',name: 'Goblet Squat',           type: 'weights', unit: 'reps', calPerUnit: 0.6, muscles: { quads: 0.45, glutes: 0.35, abs: 0.10, hamstrings: 0.10 } },
    { id: 'db_lunge',       name: 'DB Lunges',              type: 'weights', unit: 'reps', calPerUnit: 0.6, muscles: { quads: 0.40, glutes: 0.35, hamstrings: 0.25 } },
    { id: 'db_calf_raise',  name: 'DB Calf Raises',         type: 'weights', unit: 'reps', calPerUnit: 0.3, muscles: { calves: 0.90, quads: 0.10 } },
    { id: 'db_shrug',       name: 'DB Shrug',               type: 'weights', unit: 'reps', calPerUnit: 0.3, muscles: { shoulders: 0.50, back: 0.50 } },
  ];

  // ── RPG Constants ──
  // XP needed for level N: BASE_XP * (GROWTH ^ (N-1))
  const XP_BASE = 135;
  const XP_GROWTH = 1.55;
  const DECAY_RATE = 0.02;        // 2% per day
  const DECAY_GRACE_DAYS = 1;     // no decay for 1 day after workout
  const HEALTH_MAX = 100;
  const HEALTH_ALCOHOL_PENALTY = 10;
  const HEALTH_SWEETS_PENALTY = 5;
  const HEALTH_RECOVERY_PER_DAY = 5;
  const FORM_WINDOW_DAYS = 7;
  const FORM_TARGET_WORKOUTS = 5;

  // XP formula multiplier
  const XP_MULTIPLIER = 10;

  // ── Quest Templates ──
  // Each quest has a condition check function built from type + target
  const QUEST_TEMPLATES = [
    { id: 'q_pushups_50',    name: 'Push-up Hero',       desc: 'Do 50 push-ups',              exerciseId: 'pushups',        targetAmount: 50,  xpReward: 80 },
    { id: 'q_squats_40',     name: 'Legs of Steel',      desc: 'Do 40 squats',                exerciseId: 'squats',         targetAmount: 40,  xpReward: 70 },
    { id: 'q_plank_5',       name: 'Iron Core',          desc: '5 minutes of plank',          exerciseId: 'plank',          targetAmount: 5,   xpReward: 90 },
    { id: 'q_burpees_20',    name: 'Burpee Challenge',   desc: 'Do 20 burpees',               exerciseId: 'burpees',        targetAmount: 20,  xpReward: 95 },
    { id: 'q_crunches_60',   name: 'Six-pack Quest',     desc: '60 crunches',                 exerciseId: 'crunches',       targetAmount: 60,  xpReward: 65 },
    { id: 'q_lunges_30',     name: 'Lunging to Glory',   desc: '30 lunges',                   exerciseId: 'lunges',         targetAmount: 30,  xpReward: 70 },
    { id: 'q_walk_30',       name: 'Walker',             desc: 'Walk for 30 minutes',         exerciseId: 'walking',        targetAmount: 30,  xpReward: 60 },
    { id: 'q_run_20',        name: 'Sprinter',           desc: 'Run for 20 minutes',          exerciseId: 'running',        targetAmount: 20,  xpReward: 85 },
    { id: 'q_curls_40',      name: 'Biceps Machine',     desc: '40 bicep curls',              exerciseId: 'db_bicep_curl',  targetAmount: 40,  xpReward: 75 },
    { id: 'q_row_30',        name: 'Back of Steel',      desc: '30 dumbbell rows',            exerciseId: 'db_row',         targetAmount: 30,  xpReward: 80 },
    { id: 'q_deadlift_20',   name: 'Deadlift Champion',  desc: '20 dumbbell deadlifts',       exerciseId: 'db_deadlift',    targetAmount: 20,  xpReward: 100 },
    { id: 'q_goblet_30',     name: 'Goblet Warrior',     desc: '30 goblet squats',            exerciseId: 'db_goblet_squat',targetAmount: 30,  xpReward: 85 },
    { id: 'q_mountain_40',   name: 'Mountain Challenge', desc: '40 mountain climbers',        exerciseId: 'mountain_climb', targetAmount: 40,  xpReward: 75 },
    { id: 'q_superman_30',   name: 'Superman Stamina',   desc: '30 supermans',                exerciseId: 'superman',       targetAmount: 30,  xpReward: 70 },
  ];

  // ── Achievements ──
  const ACHIEVEMENTS = [
    { id: 'a_first_workout',   name: 'First Step',          desc: 'Complete your first workout',              icon: '⭐', check: (s) => s.totalWorkouts >= 1 },
    { id: 'a_10_workouts',     name: 'Dedicated',           desc: 'Complete 10 workouts',                     icon: '🔥', check: (s) => s.totalWorkouts >= 10 },
    { id: 'a_50_workouts',     name: 'Fitness Maniac',      desc: 'Complete 50 workouts',                     icon: '🏆', check: (s) => s.totalWorkouts >= 50 },
    { id: 'a_100_workouts',    name: 'Legend',              desc: 'Complete 100 workouts',                    icon: '👑', check: (s) => s.totalWorkouts >= 100 },
    { id: 'a_level5_any',      name: 'Rising Star',         desc: 'Reach level 5 on any body part',           icon: '🌟', check: (s) => s.maxBodyPartLevel >= 5 },
    { id: 'a_level10_any',     name: 'Elite Warrior',       desc: 'Reach level 10 on any body part',          icon: '⚔️', check: (s) => s.maxBodyPartLevel >= 10 },
    { id: 'a_all_level3',      name: 'Balanced Fighter',    desc: 'All body parts at level 3+',               icon: '⚖️', check: (s) => s.minBodyPartLevel >= 3 },
    { id: 'a_all_level5',      name: 'Complete Warrior',    desc: 'All body parts at level 5+',               icon: '🛡️', check: (s) => s.minBodyPartLevel >= 5 },
    { id: 'a_streak_3',        name: 'Hat-trick',           desc: '3-day workout streak',                     icon: '🎩', check: (s) => s.streak >= 3 },
    { id: 'a_streak_7',        name: 'Week Warrior',        desc: '7-day workout streak',                     icon: '📅', check: (s) => s.streak >= 7 },
    { id: 'a_streak_30',       name: 'Month of Discipline', desc: '30-day workout streak',                    icon: '💎', check: (s) => s.streak >= 30 },
    { id: 'a_1000cal',         name: 'Calorie Burner',      desc: 'Burn 1000 calories total',                 icon: '🔥', check: (s) => s.totalCalories >= 1000 },
    { id: 'a_5000cal',         name: 'Thermonuclear',       desc: 'Burn 5000 calories total',                 icon: '☢️', check: (s) => s.totalCalories >= 5000 },
    { id: 'a_health_100',      name: 'Peak Performance',    desc: 'Reach 100 HP',                             icon: '💚', check: (s) => s.health >= 100 },
    { id: 'a_form_100',        name: 'Top Form',            desc: 'Reach 100% form',                          icon: '📈', check: (s) => s.form >= 100 },
    { id: 'a_quest_10',        name: 'Quest Hunter',        desc: 'Complete 10 quests',                       icon: '📜', check: (s) => s.questsCompleted >= 10 },
    { id: 'a_quest_50',        name: 'Quest Master',        desc: 'Complete 50 quests',                       icon: '🗺️', check: (s) => s.questsCompleted >= 50 },
    { id: 'a_1000_pushups',    name: 'Push-up Lord',        desc: '1000 push-ups total (all variants)',       icon: '💪', check: (s) => ((s.exerciseTotals.pushups || 0) + (s.exerciseTotals.diamond_pushups || 0) + (s.exerciseTotals.wide_pushups || 0) + (s.exerciseTotals.pike_pushups || 0)) >= 1000 },
    { id: 'a_overall_5',       name: 'True Athlete',        desc: 'Reach overall level 5',                    icon: '🎖️', check: (s) => s.overallLevel >= 5 },
    { id: 'a_overall_10',      name: 'RPG Champion',        desc: 'Reach overall level 10',                   icon: '🏅', check: (s) => s.overallLevel >= 10 },
  ];

  return {
    BODY_PARTS,
    BODY_PART_IDS,
    EXERCISES,
    XP_BASE,
    XP_GROWTH,
    DECAY_RATE,
    DECAY_GRACE_DAYS,
    HEALTH_MAX,
    HEALTH_ALCOHOL_PENALTY,
    HEALTH_SWEETS_PENALTY,
    HEALTH_RECOVERY_PER_DAY,
    FORM_WINDOW_DAYS,
    FORM_TARGET_WORKOUTS,
    XP_MULTIPLIER,
    QUEST_TEMPLATES,
    ACHIEVEMENTS,
  };
})();
