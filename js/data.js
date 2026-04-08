// ── data.js ── RPG Fitness Tracker constants & definitions ──

const DATA = (() => {
  // ── Body Parts ──
  const BODY_PARTS = [
    { id: 'chest',     name: 'Prsa',          icon: '🫁' },
    { id: 'back',      name: 'Leđa',          icon: '🔙' },
    { id: 'shoulders', name: 'Ramena',         icon: '🏔️' },
    { id: 'biceps',    name: 'Bicepsi',        icon: '💪' },
    { id: 'triceps',   name: 'Tricepsi',       icon: '🦾' },
    { id: 'abs',       name: 'Trbuh',          icon: '🎯' },
    { id: 'quads',     name: 'Kvadricepsi',    icon: '🦵' },
    { id: 'hamstrings',name: 'Stražnja loža',  icon: '🦿' },
    { id: 'glutes',    name: 'Gluteusi',       icon: '🍑' },
    { id: 'calves',    name: 'Listovi',        icon: '🏃' },
  ];

  const BODY_PART_IDS = BODY_PARTS.map(bp => bp.id);

  // ── Exercises ──
  // type: 'bodyweight' | 'cardio' | 'weights'
  // unit: 'reps' | 'min' | 'km' | 'reps'
  // calPerUnit: approximate calories burned per unit
  // muscles: { bodyPartId: percentage } — how XP is distributed
  const EXERCISES = [
    // ── Bodyweight ──
    { id: 'pushups',        name: 'Sklekovi',           type: 'bodyweight', unit: 'reps', calPerUnit: 0.4,  muscles: { chest: 0.50, triceps: 0.30, shoulders: 0.20 } },
    { id: 'diamond_pushups',name: 'Dijamant sklekovi',  type: 'bodyweight', unit: 'reps', calPerUnit: 0.5,  muscles: { triceps: 0.50, chest: 0.35, shoulders: 0.15 } },
    { id: 'wide_pushups',   name: 'Široki sklekovi',    type: 'bodyweight', unit: 'reps', calPerUnit: 0.4,  muscles: { chest: 0.60, shoulders: 0.25, triceps: 0.15 } },
    { id: 'pike_pushups',   name: 'Pike sklekovi',      type: 'bodyweight', unit: 'reps', calPerUnit: 0.5,  muscles: { shoulders: 0.55, triceps: 0.30, chest: 0.15 } },
    { id: 'dips_chair',     name: 'Propadanja (stolica)',type:'bodyweight', unit: 'reps', calPerUnit: 0.5,  muscles: { triceps: 0.50, chest: 0.35, shoulders: 0.15 } },
    { id: 'squats',         name: 'Čučnjevi',           type: 'bodyweight', unit: 'reps', calPerUnit: 0.5,  muscles: { quads: 0.50, glutes: 0.35, hamstrings: 0.15 } },
    { id: 'lunges',         name: 'Iskoraci',           type: 'bodyweight', unit: 'reps', calPerUnit: 0.5,  muscles: { quads: 0.40, glutes: 0.35, hamstrings: 0.25 } },
    { id: 'glute_bridge',   name: 'Glute Bridge',       type: 'bodyweight', unit: 'reps', calPerUnit: 0.3,  muscles: { glutes: 0.60, hamstrings: 0.30, abs: 0.10 } },
    { id: 'wall_sit',       name: 'Wall Sit',           type: 'bodyweight', unit: 'min',  calPerUnit: 5.0,  muscles: { quads: 0.60, glutes: 0.25, calves: 0.15 } },
    { id: 'step_ups',       name: 'Step-ups (stolica)', type: 'bodyweight', unit: 'reps', calPerUnit: 0.5,  muscles: { quads: 0.40, glutes: 0.35, calves: 0.15, hamstrings: 0.10 } },
    { id: 'calf_raises',    name: 'Podizanje na prste', type: 'bodyweight', unit: 'reps', calPerUnit: 0.2,  muscles: { calves: 0.90, quads: 0.10 } },
    { id: 'plank',          name: 'Plank',              type: 'bodyweight', unit: 'min',  calPerUnit: 4.0,  muscles: { abs: 0.70, shoulders: 0.15, back: 0.15 } },
    { id: 'side_plank',     name: 'Bočni plank',        type: 'bodyweight', unit: 'min',  calPerUnit: 3.5,  muscles: { abs: 0.65, shoulders: 0.20, back: 0.15 } },
    { id: 'crunches',       name: 'Trbušnjaci',         type: 'bodyweight', unit: 'reps', calPerUnit: 0.3,  muscles: { abs: 0.90, back: 0.10 } },
    { id: 'leg_raises',     name: 'Podizanje nogu',     type: 'bodyweight', unit: 'reps', calPerUnit: 0.4,  muscles: { abs: 0.70, quads: 0.20, hamstrings: 0.10 } },
    { id: 'mountain_climb', name: 'Mountain Climbers',  type: 'bodyweight', unit: 'reps', calPerUnit: 0.4,  muscles: { abs: 0.40, quads: 0.30, shoulders: 0.15, glutes: 0.15 } },
    { id: 'burpees',        name: 'Burpees',            type: 'bodyweight', unit: 'reps', calPerUnit: 1.0,  muscles: { quads: 0.25, chest: 0.20, shoulders: 0.15, abs: 0.15, triceps: 0.10, glutes: 0.15 } },
    { id: 'superman',       name: 'Superman',           type: 'bodyweight', unit: 'reps', calPerUnit: 0.3,  muscles: { back: 0.60, glutes: 0.25, hamstrings: 0.15 } },

    // ── Cardio ──
    { id: 'walking',        name: 'Hodanje',            type: 'cardio', unit: 'min', calPerUnit: 4.5,  muscles: { quads: 0.25, calves: 0.30, glutes: 0.25, hamstrings: 0.20 } },
    { id: 'running',        name: 'Trčanje',            type: 'cardio', unit: 'min', calPerUnit: 11.0, muscles: { quads: 0.30, hamstrings: 0.25, calves: 0.25, glutes: 0.20 } },
    { id: 'cycling',        name: 'Bicikl',             type: 'cardio', unit: 'min', calPerUnit: 8.0,  muscles: { quads: 0.40, hamstrings: 0.25, calves: 0.20, glutes: 0.15 } },
    { id: 'treadmill',      name: 'Traka za hodanje',   type: 'cardio', unit: 'min', calPerUnit: 4.5,  muscles: { quads: 0.25, calves: 0.30, glutes: 0.25, hamstrings: 0.20 } },

    // ── Utezi (bučice 2-15 kg) ──
    { id: 'db_bench_press', name: 'Bench Press (bučice)',    type: 'weights', unit: 'reps', calPerUnit: 0.7, muscles: { chest: 0.55, triceps: 0.25, shoulders: 0.20 } },
    { id: 'db_flyes',       name: 'Flyes (bučice)',          type: 'weights', unit: 'reps', calPerUnit: 0.5, muscles: { chest: 0.70, shoulders: 0.20, biceps: 0.10 } },
    { id: 'db_shoulder_press',name:'Shoulder Press (bučice)',type:'weights', unit: 'reps', calPerUnit: 0.6, muscles: { shoulders: 0.60, triceps: 0.25, chest: 0.15 } },
    { id: 'db_lateral_raise',name:'Lateralna ramena',        type:'weights', unit: 'reps', calPerUnit: 0.4, muscles: { shoulders: 0.80, triceps: 0.10, back: 0.10 } },
    { id: 'db_front_raise', name: 'Frontalna ramena',        type: 'weights', unit: 'reps', calPerUnit: 0.4, muscles: { shoulders: 0.75, chest: 0.15, biceps: 0.10 } },
    { id: 'db_bicep_curl',  name: 'Bicep Curl (bučice)',     type: 'weights', unit: 'reps', calPerUnit: 0.4, muscles: { biceps: 0.85, shoulders: 0.15 } },
    { id: 'db_hammer_curl', name: 'Hammer Curl',             type: 'weights', unit: 'reps', calPerUnit: 0.4, muscles: { biceps: 0.70, shoulders: 0.15, back: 0.15 } },
    { id: 'db_tricep_ext',  name: 'Tricep Extension (bučica)',type:'weights',unit: 'reps', calPerUnit: 0.4, muscles: { triceps: 0.85, shoulders: 0.15 } },
    { id: 'db_kickback',    name: 'Tricep Kickback',         type: 'weights', unit: 'reps', calPerUnit: 0.35,muscles: { triceps: 0.80, shoulders: 0.20 } },
    { id: 'db_row',         name: 'Row (bučica)',            type: 'weights', unit: 'reps', calPerUnit: 0.6, muscles: { back: 0.55, biceps: 0.30, shoulders: 0.15 } },
    { id: 'db_deadlift',    name: 'Deadlift (bučice)',       type: 'weights', unit: 'reps', calPerUnit: 0.8, muscles: { back: 0.30, hamstrings: 0.30, glutes: 0.25, quads: 0.15 } },
    { id: 'db_goblet_squat',name: 'Goblet Squat (bučica)',   type: 'weights', unit: 'reps', calPerUnit: 0.6, muscles: { quads: 0.45, glutes: 0.35, abs: 0.10, hamstrings: 0.10 } },
    { id: 'db_lunge',       name: 'Iskoraci (bučice)',       type: 'weights', unit: 'reps', calPerUnit: 0.6, muscles: { quads: 0.40, glutes: 0.35, hamstrings: 0.25 } },
    { id: 'db_calf_raise',  name: 'Podizanje na prste (bučice)', type: 'weights', unit: 'reps', calPerUnit: 0.3, muscles: { calves: 0.90, quads: 0.10 } },
    { id: 'db_shrug',       name: 'Shrug (bučice)',          type: 'weights', unit: 'reps', calPerUnit: 0.3, muscles: { shoulders: 0.50, back: 0.50 } },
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
    { id: 'q_pushups_50',    name: 'Sklekovi heroj',        desc: 'Napravi 50 sklekova',              exerciseId: 'pushups',        targetAmount: 50,  xpReward: 80 },
    { id: 'q_squats_40',     name: 'Noge od čelika',        desc: 'Napravi 40 čučnjeva',              exerciseId: 'squats',         targetAmount: 40,  xpReward: 70 },
    { id: 'q_plank_5',       name: 'Čelični trbuh',         desc: '5 minuta planka',                  exerciseId: 'plank',          targetAmount: 5,   xpReward: 90 },
    { id: 'q_burpees_20',    name: 'Burpee izazov',         desc: 'Napravi 20 burpeesa',              exerciseId: 'burpees',        targetAmount: 20,  xpReward: 95 },
    { id: 'q_crunches_60',   name: 'Six-pack quest',        desc: '60 trbušnjaka',                    exerciseId: 'crunches',       targetAmount: 60,  xpReward: 65 },
    { id: 'q_lunges_30',     name: 'Iskorak u slavu',       desc: '30 iskoraka',                      exerciseId: 'lunges',         targetAmount: 30,  xpReward: 70 },
    { id: 'q_walk_30',       name: 'Šetač',                 desc: '30 min hodanja',                   exerciseId: 'walking',        targetAmount: 30,  xpReward: 60 },
    { id: 'q_run_20',        name: 'Brzi trkač',            desc: '20 min trčanja',                   exerciseId: 'running',        targetAmount: 20,  xpReward: 85 },
    { id: 'q_curls_40',      name: 'Biceps mašina',         desc: '40 bicep curlova',                 exerciseId: 'db_bicep_curl',  targetAmount: 40,  xpReward: 75 },
    { id: 'q_row_30',        name: 'Leđa od čelika',        desc: '30 rowova s bučicom',              exerciseId: 'db_row',         targetAmount: 30,  xpReward: 80 },
    { id: 'q_deadlift_20',   name: 'Podizač mrtvih',        desc: '20 deadliftova s bučicama',        exerciseId: 'db_deadlift',    targetAmount: 20,  xpReward: 100 },
    { id: 'q_goblet_30',     name: 'Goblet ratnik',         desc: '30 goblet squatova',               exerciseId: 'db_goblet_squat',targetAmount: 30,  xpReward: 85 },
    { id: 'q_mountain_40',   name: 'Planinski izazov',      desc: '40 mountain climbersa',            exerciseId: 'mountain_climb', targetAmount: 40,  xpReward: 75 },
    { id: 'q_superman_30',   name: 'Superman izdržljivost',  desc: '30 supermanova',                   exerciseId: 'superman',       targetAmount: 30,  xpReward: 70 },
  ];

  // ── Achievements ──
  const ACHIEVEMENTS = [
    { id: 'a_first_workout',   name: 'Prvi korak',            desc: 'Završi svoj prvi trening',                      icon: '⭐', check: (s) => s.totalWorkouts >= 1 },
    { id: 'a_10_workouts',     name: 'Predani vježbač',       desc: 'Završi 10 treninga',                            icon: '🔥', check: (s) => s.totalWorkouts >= 10 },
    { id: 'a_50_workouts',     name: 'Fitness manijak',       desc: 'Završi 50 treninga',                            icon: '🏆', check: (s) => s.totalWorkouts >= 50 },
    { id: 'a_100_workouts',    name: 'Legenda',               desc: 'Završi 100 treninga',                           icon: '👑', check: (s) => s.totalWorkouts >= 100 },
    { id: 'a_level5_any',      name: 'Rising Star',           desc: 'Dosegni level 5 na bilo kojem body partu',      icon: '🌟', check: (s) => s.maxBodyPartLevel >= 5 },
    { id: 'a_level10_any',     name: 'Elite warrior',         desc: 'Dosegni level 10 na bilo kojem body partu',     icon: '⚔️', check: (s) => s.maxBodyPartLevel >= 10 },
    { id: 'a_all_level3',      name: 'Balanced fighter',      desc: 'Svi body partovi na level 3+',                  icon: '⚖️', check: (s) => s.minBodyPartLevel >= 3 },
    { id: 'a_all_level5',      name: 'Kompletni ratnik',      desc: 'Svi body partovi na level 5+',                  icon: '🛡️', check: (s) => s.minBodyPartLevel >= 5 },
    { id: 'a_streak_3',        name: 'Hat-trick',             desc: '3 dana zaredom treninga',                        icon: '🎩', check: (s) => s.streak >= 3 },
    { id: 'a_streak_7',        name: 'Tjedan ratnika',        desc: '7 dana zaredom treninga',                        icon: '📅', check: (s) => s.streak >= 7 },
    { id: 'a_streak_30',       name: 'Mjesec discipline',     desc: '30 dana zaredom treninga',                       icon: '💎', check: (s) => s.streak >= 30 },
    { id: 'a_1000cal',         name: 'Kalorijski palitelj',   desc: 'Spali 1000 kalorija ukupno',                    icon: '🔥', check: (s) => s.totalCalories >= 1000 },
    { id: 'a_5000cal',         name: 'Termonuklearni',        desc: 'Spali 5000 kalorija ukupno',                    icon: '☢️', check: (s) => s.totalCalories >= 5000 },
    { id: 'a_health_100',      name: 'Peak performance',      desc: 'Dosegni 100 HP',                                icon: '💚', check: (s) => s.health >= 100 },
    { id: 'a_form_100',        name: 'U top formi',           desc: 'Dosegni 100% forme',                            icon: '📈', check: (s) => s.form >= 100 },
    { id: 'a_quest_10',        name: 'Quest hunter',          desc: 'Završi 10 questova',                            icon: '📜', check: (s) => s.questsCompleted >= 10 },
    { id: 'a_quest_50',        name: 'Quest master',          desc: 'Završi 50 questova',                            icon: '🗺️', check: (s) => s.questsCompleted >= 50 },
    { id: 'a_1000_pushups',    name: 'Push-up lord',          desc: '1000 sklekova ukupno (svi tipovi)',              icon: '💪', check: (s) => ((s.exerciseTotals.pushups || 0) + (s.exerciseTotals.diamond_pushups || 0) + (s.exerciseTotals.wide_pushups || 0) + (s.exerciseTotals.pike_pushups || 0)) >= 1000 },
    { id: 'a_overall_5',       name: 'Pravi vježbač',         desc: 'Dosegni ukupni level 5',                        icon: '🎖️', check: (s) => s.overallLevel >= 5 },
    { id: 'a_overall_10',      name: 'RPG Champion',          desc: 'Dosegni ukupni level 10',                       icon: '🏅', check: (s) => s.overallLevel >= 10 },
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
