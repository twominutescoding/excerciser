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
    { id: 'cardio',    name: 'Cardio',      icon: '❤️', heart: true },   // the heart: its own segment, not a muscle
  ];

  const BODY_PART_IDS = BODY_PARTS.map(bp => bp.id);
  const MUSCLE_IDS = BODY_PARTS.filter(bp => !bp.heart).map(bp => bp.id);   // overall level, radar, muscle quests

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
    { id: 'mountain_climb', name: 'Mountain Climbers',     type: 'bodyweight', unit: 'reps', calPerUnit: 0.25,  muscles: { abs: 0.40, quads: 0.30, shoulders: 0.15, glutes: 0.15 } },
    { id: 'burpees',        name: 'Burpees',               type: 'bodyweight', unit: 'reps', calPerUnit: 0.7,  muscles: { quads: 0.25, chest: 0.20, shoulders: 0.15, abs: 0.15, triceps: 0.10, glutes: 0.15 } },
    { id: 'superman',       name: 'Superman',              type: 'bodyweight', unit: 'reps', calPerUnit: 0.3,  muscles: { back: 0.60, glutes: 0.25, hamstrings: 0.15 } },

    // ── Bodyweight (extended set, no equipment) ──
    { id: 'incline_pushups', name: 'Incline Push-ups', type: 'bodyweight', unit: 'reps', calPerUnit: 0.3, muscles: { chest: 0.55, triceps: 0.25, shoulders: 0.20 } },
    { id: 'decline_pushups', name: 'Decline Push-ups', type: 'bodyweight', unit: 'reps', calPerUnit: 0.5, muscles: { chest: 0.50, shoulders: 0.30, triceps: 0.20 } },
    { id: 'wall_pushups', name: 'Wall Push-ups', type: 'bodyweight', unit: 'reps', calPerUnit: 0.2, muscles: { chest: 0.55, triceps: 0.25, shoulders: 0.20 } },
    { id: 'clap_pushups', name: 'Clap Push-ups', type: 'bodyweight', unit: 'reps', calPerUnit: 0.8, muscles: { chest: 0.50, triceps: 0.25, shoulders: 0.25 } },
    { id: 'archer_pushups', name: 'Archer Push-ups', type: 'bodyweight', unit: 'reps', calPerUnit: 0.6, muscles: { chest: 0.55, triceps: 0.20, shoulders: 0.15, abs: 0.10 } },
    { id: 'shoulder_tap_pushups', name: 'Shoulder Tap Push-ups', type: 'bodyweight', unit: 'reps', calPerUnit: 0.5, muscles: { chest: 0.40, shoulders: 0.25, abs: 0.20, triceps: 0.15 } },
    { id: 'close_grip_pushups', name: 'Close-grip Push-ups', type: 'bodyweight', unit: 'reps', calPerUnit: 0.45, muscles: { triceps: 0.50, chest: 0.35, shoulders: 0.15 } },
    { id: 'floor_dips', name: 'Floor Dips', type: 'bodyweight', unit: 'reps', calPerUnit: 0.35, muscles: { triceps: 0.65, shoulders: 0.20, chest: 0.15 } },
    { id: 'kneeling_tricep_ext', name: 'Kneeling Triceps Extension', type: 'bodyweight', unit: 'reps', calPerUnit: 0.35, muscles: { triceps: 0.70, chest: 0.15, abs: 0.15 } },
    { id: 'reverse_pushups', name: 'Reverse Push-ups (elbow lift)', type: 'bodyweight', unit: 'reps', calPerUnit: 0.35, muscles: { back: 0.60, shoulders: 0.25, triceps: 0.15 } },
    { id: 'towel_row', name: 'One-arm Towel Row (door)', type: 'bodyweight', unit: 'reps', calPerUnit: 0.4, muscles: { back: 0.55, biceps: 0.30, shoulders: 0.15 } },
    { id: 'handstand_pushups', name: 'Handstand Push-ups (wall)', type: 'bodyweight', unit: 'reps', calPerUnit: 1, muscles: { shoulders: 0.60, triceps: 0.30, chest: 0.10 } },
    { id: 'plank_shoulder_taps', name: 'Plank Shoulder Taps', type: 'bodyweight', unit: 'reps', calPerUnit: 0.25, muscles: { abs: 0.50, shoulders: 0.35, chest: 0.15 } },
    { id: 'bear_crawl', name: 'Bear Crawl', type: 'bodyweight', unit: 'min', calPerUnit: 8, muscles: { shoulders: 0.30, abs: 0.25, quads: 0.25, triceps: 0.10, chest: 0.10 } },
    { id: 'bicycle_crunch', name: 'Bicycle Crunch', type: 'bodyweight', unit: 'reps', calPerUnit: 0.3, muscles: { abs: 0.90, quads: 0.10 } },
    { id: 'russian_twist', name: 'Russian Twist', type: 'bodyweight', unit: 'reps', calPerUnit: 0.25, muscles: { abs: 0.85, back: 0.15 } },
    { id: 'reverse_crunch', name: 'Reverse Crunch', type: 'bodyweight', unit: 'reps', calPerUnit: 0.3, muscles: { abs: 0.90, quads: 0.10 } },
    { id: 'dead_bug', name: 'Dead Bug', type: 'bodyweight', unit: 'reps', calPerUnit: 0.25, muscles: { abs: 0.80, back: 0.10, shoulders: 0.10 } },
    { id: 'v_sit', name: 'V-sit Hold', type: 'bodyweight', unit: 'min', calPerUnit: 4.5, muscles: { abs: 0.80, quads: 0.20 } },
    { id: 'oblique_crunch', name: 'Oblique Crunch', type: 'bodyweight', unit: 'reps', calPerUnit: 0.25, muscles: { abs: 1.00 } },
    { id: 'cross_body_crunch', name: 'Cross-body Crunch', type: 'bodyweight', unit: 'reps', calPerUnit: 0.3, muscles: { abs: 1.00 } },
    { id: 'flutter_kicks', name: 'Flutter Kicks', type: 'bodyweight', unit: 'reps', calPerUnit: 0.15, muscles: { abs: 0.75, quads: 0.25 } },
    { id: 'jackknife_situp', name: 'Jackknife Sit-up', type: 'bodyweight', unit: 'reps', calPerUnit: 0.45, muscles: { abs: 0.85, quads: 0.15 } },
    { id: 'situps', name: 'Sit-ups', type: 'bodyweight', unit: 'reps', calPerUnit: 0.35, muscles: { abs: 0.85, quads: 0.15 } },
    { id: 'heel_touchers', name: 'Heel Touchers', type: 'bodyweight', unit: 'reps', calPerUnit: 0.15, muscles: { abs: 1.00 } },
    { id: 'plank_twist', name: 'Plank with Twist', type: 'bodyweight', unit: 'reps', calPerUnit: 0.3, muscles: { abs: 0.75, shoulders: 0.15, back: 0.10 } },
    { id: 'reverse_plank', name: 'Reverse Plank Leg Lift', type: 'bodyweight', unit: 'reps', calPerUnit: 0.3, muscles: { glutes: 0.35, hamstrings: 0.25, abs: 0.20, shoulders: 0.20 } },
    { id: 'inchworm', name: 'Inchworm', type: 'bodyweight', unit: 'reps', calPerUnit: 0.6, muscles: { abs: 0.35, shoulders: 0.30, hamstrings: 0.20, chest: 0.15 } },
    { id: 'jump_squats', name: 'Jump Squats', type: 'bodyweight', unit: 'reps', calPerUnit: 0.6, muscles: { quads: 0.45, glutes: 0.30, calves: 0.15, hamstrings: 0.10 } },
    { id: 'curtsy_lunge', name: 'Curtsy Lunge', type: 'bodyweight', unit: 'reps', calPerUnit: 0.5, muscles: { glutes: 0.45, quads: 0.40, hamstrings: 0.15 } },
    { id: 'split_squats', name: 'Split Squats', type: 'bodyweight', unit: 'reps', calPerUnit: 0.5, muscles: { quads: 0.50, glutes: 0.35, hamstrings: 0.15 } },
    { id: 'walking_lunges', name: 'Walking Lunges', type: 'bodyweight', unit: 'reps', calPerUnit: 0.55, muscles: { quads: 0.40, glutes: 0.35, hamstrings: 0.15, calves: 0.10 } },
    { id: 'jump_lunges', name: 'Jump Lunges', type: 'bodyweight', unit: 'reps', calPerUnit: 0.6, muscles: { quads: 0.45, glutes: 0.30, calves: 0.15, hamstrings: 0.10 } },
    { id: 'pistol_squat', name: 'Pistol Squat', type: 'bodyweight', unit: 'reps', calPerUnit: 0.8, muscles: { quads: 0.55, glutes: 0.30, abs: 0.10, calves: 0.05 } },
    { id: 'sissy_squat', name: 'Sissy Squat', type: 'bodyweight', unit: 'reps', calPerUnit: 0.5, muscles: { quads: 0.85, abs: 0.15 } },
    { id: 'glute_bridge_march', name: 'Glute Bridge March', type: 'bodyweight', unit: 'reps', calPerUnit: 0.3, muscles: { glutes: 0.55, hamstrings: 0.30, abs: 0.15 } },
    { id: 'single_leg_bridge', name: 'Single-leg Glute Bridge', type: 'bodyweight', unit: 'reps', calPerUnit: 0.35, muscles: { glutes: 0.60, hamstrings: 0.30, abs: 0.10 } },
    { id: 'side_leg_raise', name: 'Side-lying Leg Raise', type: 'bodyweight', unit: 'reps', calPerUnit: 0.2, muscles: { glutes: 0.85, abs: 0.15 } },
    { id: 'side_plank_abduction', name: 'Side Plank Hip Abduction', type: 'bodyweight', unit: 'reps', calPerUnit: 0.3, muscles: { glutes: 0.50, abs: 0.40, shoulders: 0.10 } },
    { id: 'single_leg_calf_raise', name: 'Single-leg Calf Raise', type: 'bodyweight', unit: 'reps', calPerUnit: 0.25, muscles: { calves: 0.90, quads: 0.10 } },
    { id: 'stair_calf_raise', name: 'Calf Raise on Stairs', type: 'bodyweight', unit: 'reps', calPerUnit: 0.25, muscles: { calves: 0.95, quads: 0.05 } },
    { id: 'donkey_calf_raise', name: 'Donkey Calf Raise', type: 'bodyweight', unit: 'reps', calPerUnit: 0.25, muscles: { calves: 0.90, hamstrings: 0.10 } },
    { id: 'nordic_curl', name: 'Nordic Hamstring Curl', type: 'bodyweight', unit: 'reps', calPerUnit: 0.6, muscles: { hamstrings: 0.75, glutes: 0.15, calves: 0.10 } },
    { id: 'standing_leg_curl', name: 'Standing Leg Curl', type: 'bodyweight', unit: 'reps', calPerUnit: 0.2, muscles: { hamstrings: 0.80, glutes: 0.10, calves: 0.10 } },
    { id: 'hamstring_slide', name: 'Hamstring Slide', type: 'bodyweight', unit: 'reps', calPerUnit: 0.35, muscles: { hamstrings: 0.65, glutes: 0.30, abs: 0.05 } },
    { id: 'reverse_hyper', name: 'Reverse Hyper (bench)', type: 'bodyweight', unit: 'reps', calPerUnit: 0.35, muscles: { glutes: 0.50, hamstrings: 0.35, back: 0.15 } },
    { id: 'pullups', name: 'Pull-ups (bar)', type: 'bodyweight', unit: 'reps', calPerUnit: 1, muscles: { back: 0.65, biceps: 0.25, shoulders: 0.10 } },
    { id: 'chinups', name: 'Chin-ups (bar)', type: 'bodyweight', unit: 'reps', calPerUnit: 1, muscles: { back: 0.50, biceps: 0.40, shoulders: 0.10 } },
    { id: 'inverted_row', name: 'Inverted Row (low bar)', type: 'bodyweight', unit: 'reps', calPerUnit: 0.6, muscles: { back: 0.60, biceps: 0.25, shoulders: 0.15 } },
    { id: 'bw_standing_row', name: 'Bodyweight Standing Row', type: 'bodyweight', unit: 'reps', calPerUnit: 0.3, muscles: { back: 0.60, biceps: 0.30, shoulders: 0.10 } },
    { id: 'lower_back_curl', name: 'Lower Back Curl', type: 'bodyweight', unit: 'reps', calPerUnit: 0.3, muscles: { back: 0.70, glutes: 0.20, hamstrings: 0.10 } },
    { id: 'side_biceps_curl', name: 'Side-lying Biceps Curl', type: 'bodyweight', unit: 'reps', calPerUnit: 0.3, muscles: { biceps: 0.80, shoulders: 0.10, abs: 0.10 } },
    { id: 'leg_biceps_curl', name: 'Leg-resisted Biceps Curl', type: 'bodyweight', unit: 'reps', calPerUnit: 0.25, muscles: { biceps: 0.90, shoulders: 0.10 } },

    // ── Cardio ──
    { id: 'walking',        name: 'Walking',               type: 'cardio', unit: 'min', calPerUnit: 4.5,  muscles: { quads: 0.25, calves: 0.30, glutes: 0.25, hamstrings: 0.20 } },
    { id: 'running',        name: 'Running',               type: 'cardio', unit: 'min', calPerUnit: 11.0, muscles: { quads: 0.30, hamstrings: 0.25, calves: 0.25, glutes: 0.20 } },
    { id: 'cycling',        name: 'Cycling',               type: 'cardio', unit: 'min', calPerUnit: 8.0,  muscles: { quads: 0.40, hamstrings: 0.25, calves: 0.20, glutes: 0.15 } },
    { id: 'treadmill',      name: 'Treadmill',             type: 'cardio', unit: 'min', calPerUnit: 4.5,  muscles: { quads: 0.25, calves: 0.30, glutes: 0.25, hamstrings: 0.20 } },

    // ── Cardio (extended set, no equipment) ──
    { id: 'jumping_jacks', name: 'Jumping Jacks', type: 'cardio', unit: 'reps', calPerUnit: 0.2, muscles: { calves: 0.35, shoulders: 0.25, quads: 0.25, glutes: 0.15 } },
    { id: 'star_jumps', name: 'Star Jumps', type: 'cardio', unit: 'reps', calPerUnit: 0.35, muscles: { quads: 0.35, calves: 0.25, shoulders: 0.20, glutes: 0.20 } },
    { id: 'high_knees', name: 'High Knees', type: 'cardio', unit: 'min', calPerUnit: 9, muscles: { quads: 0.35, abs: 0.25, calves: 0.25, glutes: 0.15 } },
    { id: 'jack_burpees', name: 'Jack Burpees', type: 'cardio', unit: 'reps', calPerUnit: 0.8, muscles: { quads: 0.25, chest: 0.20, shoulders: 0.20, abs: 0.15, glutes: 0.10, calves: 0.10 } },
    { id: 'skater_hops', name: 'Skater Hops', type: 'cardio', unit: 'reps', calPerUnit: 0.3, muscles: { glutes: 0.40, quads: 0.35, calves: 0.25 } },
    { id: 'ski_step', name: 'Ski Steps', type: 'cardio', unit: 'min', calPerUnit: 8, muscles: { quads: 0.35, glutes: 0.30, calves: 0.25, abs: 0.10 } },
    { id: 'back_forth_step', name: 'Back and Forth Step', type: 'cardio', unit: 'min', calPerUnit: 6.5, muscles: { quads: 0.35, calves: 0.30, glutes: 0.25, abs: 0.10 } },
    { id: 'jump_rope', name: 'Jump Rope', type: 'cardio', unit: 'min', calPerUnit: 12, muscles: { calves: 0.40, quads: 0.25, glutes: 0.20, shoulders: 0.15 } },
    { id: 'run_in_place', name: 'Running in Place', type: 'cardio', unit: 'min', calPerUnit: 9, muscles: { calves: 0.35, quads: 0.30, hamstrings: 0.20, glutes: 0.15 } },
    { id: 'high_knee_lunge', name: 'Walking High-knee Lunge', type: 'cardio', unit: 'reps', calPerUnit: 0.5, muscles: { quads: 0.40, glutes: 0.35, hamstrings: 0.15, calves: 0.10 } },
    { id: 'broad_jump', name: 'Broad Jump', type: 'cardio', unit: 'reps', calPerUnit: 0.6, muscles: { quads: 0.45, glutes: 0.30, calves: 0.15, hamstrings: 0.10 } },
    { id: 'drop_jump_squat', name: 'Drop Jump Squat', type: 'cardio', unit: 'reps', calPerUnit: 0.6, muscles: { quads: 0.40, glutes: 0.40, calves: 0.10, hamstrings: 0.10 } },
    { id: 'knee_drive', name: 'Standing Knee Drive', type: 'cardio', unit: 'reps', calPerUnit: 0.2, muscles: { quads: 0.35, abs: 0.25, glutes: 0.20, calves: 0.20 } },

    // ── Weights (dumbbells 2-15 kg) ──
    { id: 'db_bench_press', name: 'DB Bench Press',         type: 'weights', unit: 'reps', calPerUnit: 0.45, muscles: { chest: 0.55, triceps: 0.25, shoulders: 0.20 } },
    { id: 'db_flyes',       name: 'DB Flyes',               type: 'weights', unit: 'reps', calPerUnit: 0.3, muscles: { chest: 0.70, shoulders: 0.20, biceps: 0.10 } },
    { id: 'db_shoulder_press',name:'DB Shoulder Press',     type: 'weights', unit: 'reps', calPerUnit: 0.4, muscles: { shoulders: 0.60, triceps: 0.25, chest: 0.15 } },
    { id: 'db_lateral_raise',name:'Lateral Raise',          type: 'weights', unit: 'reps', calPerUnit: 0.25, muscles: { shoulders: 0.80, triceps: 0.10, back: 0.10 } },
    { id: 'db_front_raise', name: 'Front Raise',            type: 'weights', unit: 'reps', calPerUnit: 0.25, muscles: { shoulders: 0.75, chest: 0.15, biceps: 0.10 } },
    { id: 'db_bicep_curl',  name: 'DB Bicep Curl',          type: 'weights', unit: 'reps', calPerUnit: 0.25, muscles: { biceps: 0.85, shoulders: 0.15 } },
    { id: 'db_hammer_curl', name: 'Hammer Curl',            type: 'weights', unit: 'reps', calPerUnit: 0.25, muscles: { biceps: 0.70, shoulders: 0.15, back: 0.15 } },
    { id: 'db_tricep_ext',  name: 'DB Tricep Extension',    type: 'weights', unit: 'reps', calPerUnit: 0.25, muscles: { triceps: 0.85, shoulders: 0.15 } },
    { id: 'db_kickback',    name: 'Tricep Kickback',        type: 'weights', unit: 'reps', calPerUnit: 0.25,muscles: { triceps: 0.80, shoulders: 0.20 } },
    { id: 'db_row',         name: 'DB Row',                 type: 'weights', unit: 'reps', calPerUnit: 0.4, muscles: { back: 0.55, biceps: 0.30, shoulders: 0.15 } },
    { id: 'db_deadlift',    name: 'DB Deadlift',            type: 'weights', unit: 'reps', calPerUnit: 0.5, muscles: { back: 0.30, hamstrings: 0.30, glutes: 0.25, quads: 0.15 } },
    { id: 'db_goblet_squat',name: 'Goblet Squat',           type: 'weights', unit: 'reps', calPerUnit: 0.4, muscles: { quads: 0.45, glutes: 0.35, abs: 0.10, hamstrings: 0.10 } },
    { id: 'db_lunge',       name: 'DB Lunges',              type: 'weights', unit: 'reps', calPerUnit: 0.4, muscles: { quads: 0.40, glutes: 0.35, hamstrings: 0.25 } },
    { id: 'db_calf_raise',  name: 'DB Calf Raises',         type: 'weights', unit: 'reps', calPerUnit: 0.2, muscles: { calves: 0.90, quads: 0.10 } },
    { id: 'db_shrug',       name: 'DB Shrug',               type: 'weights', unit: 'reps', calPerUnit: 0.2, muscles: { shoulders: 0.50, back: 0.50 } },

    // ── Dumbbells (extended set) ──
    { id: 'db_pullover', name: 'DB Pullover', type: 'weights', unit: 'reps', calPerUnit: 0.3, muscles: { chest: 0.45, back: 0.40, triceps: 0.15 } },
    { id: 'db_floor_press', name: 'DB Hammer Floor Press', type: 'weights', unit: 'reps', calPerUnit: 0.4, muscles: { chest: 0.50, triceps: 0.35, shoulders: 0.15 } },
    { id: 'db_arnold_press', name: 'Arnold Press', type: 'weights', unit: 'reps', calPerUnit: 0.4, muscles: { shoulders: 0.70, triceps: 0.20, chest: 0.10 } },
    { id: 'db_overhead_press', name: 'DB Standing Overhead Press', type: 'weights', unit: 'reps', calPerUnit: 0.4, muscles: { shoulders: 0.65, triceps: 0.25, abs: 0.10 } },
    { id: 'db_upright_row', name: 'DB Upright Row', type: 'weights', unit: 'reps', calPerUnit: 0.3, muscles: { shoulders: 0.60, back: 0.25, biceps: 0.15 } },
    { id: 'db_rear_fly', name: 'DB Rear Fly', type: 'weights', unit: 'reps', calPerUnit: 0.25, muscles: { shoulders: 0.60, back: 0.40 } },
    { id: 'db_lateral_front_raise', name: 'Lateral to Front Raise', type: 'weights', unit: 'reps', calPerUnit: 0.3, muscles: { shoulders: 0.90, back: 0.10 } },
    { id: 'db_push_press', name: 'DB Push Press', type: 'weights', unit: 'reps', calPerUnit: 0.5, muscles: { shoulders: 0.45, quads: 0.25, triceps: 0.20, glutes: 0.10 } },
    { id: 'db_alt_curl', name: 'Alternating Bicep Curl', type: 'weights', unit: 'reps', calPerUnit: 0.25, muscles: { biceps: 0.85, shoulders: 0.15 } },
    { id: 'db_concentration_curl', name: 'Concentration Curl', type: 'weights', unit: 'reps', calPerUnit: 0.25, muscles: { biceps: 0.95, shoulders: 0.05 } },
    { id: 'db_zottman_curl', name: 'Zottman Curl', type: 'weights', unit: 'reps', calPerUnit: 0.25, muscles: { biceps: 0.85, shoulders: 0.15 } },
    { id: 'db_cross_hammer_curl', name: 'Cross-body Hammer Curl', type: 'weights', unit: 'reps', calPerUnit: 0.25, muscles: { biceps: 0.85, shoulders: 0.15 } },
    { id: 'db_reverse_curl', name: 'DB Reverse Curl', type: 'weights', unit: 'reps', calPerUnit: 0.25, muscles: { biceps: 0.90, shoulders: 0.10 } },
    { id: 'db_overhead_tricep_ext', name: 'Overhead Triceps Extension', type: 'weights', unit: 'reps', calPerUnit: 0.25, muscles: { triceps: 0.85, shoulders: 0.15 } },
    { id: 'db_one_arm_tricep_ext', name: 'One-arm Overhead Extension', type: 'weights', unit: 'reps', calPerUnit: 0.25, muscles: { triceps: 0.90, shoulders: 0.10 } },
    { id: 'db_close_grip_press', name: 'DB Close-grip Press', type: 'weights', unit: 'reps', calPerUnit: 0.35, muscles: { triceps: 0.55, chest: 0.35, shoulders: 0.10 } },
    { id: 'db_tate_press', name: 'Tate Press', type: 'weights', unit: 'reps', calPerUnit: 0.3, muscles: { triceps: 0.80, chest: 0.20 } },
    { id: 'db_one_arm_row', name: 'One-arm DB Row', type: 'weights', unit: 'reps', calPerUnit: 0.3, muscles: { back: 0.60, biceps: 0.25, shoulders: 0.15 } },
    { id: 'db_rear_delt_row', name: 'Rear Delt Row', type: 'weights', unit: 'reps', calPerUnit: 0.3, muscles: { back: 0.50, shoulders: 0.40, biceps: 0.10 } },
    { id: 'db_squat', name: 'DB Squat', type: 'weights', unit: 'reps', calPerUnit: 0.45, muscles: { quads: 0.50, glutes: 0.35, hamstrings: 0.15 } },
    { id: 'db_romanian_deadlift', name: 'DB Romanian Deadlift', type: 'weights', unit: 'reps', calPerUnit: 0.45, muscles: { hamstrings: 0.50, glutes: 0.35, back: 0.15 } },
    { id: 'db_single_leg_deadlift', name: 'Single-leg DB Deadlift', type: 'weights', unit: 'reps', calPerUnit: 0.4, muscles: { hamstrings: 0.45, glutes: 0.40, abs: 0.15 } },
    { id: 'db_rear_lunge', name: 'DB Reverse Lunge', type: 'weights', unit: 'reps', calPerUnit: 0.4, muscles: { glutes: 0.40, quads: 0.40, hamstrings: 0.20 } },
    { id: 'db_bulgarian_split_squat', name: 'Bulgarian Split Squat (chair)', type: 'weights', unit: 'reps', calPerUnit: 0.45, muscles: { quads: 0.50, glutes: 0.35, hamstrings: 0.15 } },
    { id: 'db_sumo_pull_through', name: 'DB Sumo Pull-through', type: 'weights', unit: 'reps', calPerUnit: 0.4, muscles: { glutes: 0.50, hamstrings: 0.35, back: 0.15 } },
    { id: 'db_single_calf_raise', name: 'Single-leg DB Calf Raise', type: 'weights', unit: 'reps', calPerUnit: 0.2, muscles: { calves: 0.95, quads: 0.05 } },
    { id: 'db_side_bend', name: 'DB Side Bend', type: 'weights', unit: 'reps', calPerUnit: 0.2, muscles: { abs: 0.85, back: 0.15 } },
    { id: 'db_spell_caster', name: 'Spell Caster', type: 'weights', unit: 'reps', calPerUnit: 0.25, muscles: { abs: 0.70, shoulders: 0.30 } },
    { id: 'db_clean', name: 'DB Clean', type: 'weights', unit: 'reps', calPerUnit: 0.6, muscles: { glutes: 0.25, hamstrings: 0.20, back: 0.20, quads: 0.15, shoulders: 0.10, biceps: 0.10 } },
    { id: 'db_snatch', name: 'One-arm DB Snatch', type: 'weights', unit: 'reps', calPerUnit: 0.65, muscles: { shoulders: 0.30, glutes: 0.25, hamstrings: 0.20, quads: 0.15, back: 0.10 } },
    { id: 'db_burpee', name: 'DB Burpee', type: 'weights', unit: 'reps', calPerUnit: 0.8, muscles: { quads: 0.25, chest: 0.20, shoulders: 0.20, glutes: 0.15, abs: 0.10, triceps: 0.10 } },
    { id: 'db_farmers_walk', name: "Farmer's Walk", type: 'weights', unit: 'min', calPerUnit: 7, muscles: { back: 0.30, abs: 0.25, calves: 0.20, shoulders: 0.15, quads: 0.10 } },
    { id: 'db_incline_press', name: 'DB Incline Bench Press', type: 'weights', unit: 'reps', calPerUnit: 0.45, muscles: { chest: 0.55, shoulders: 0.30, triceps: 0.15 } },
    { id: 'db_incline_fly', name: 'DB Incline Fly', type: 'weights', unit: 'reps', calPerUnit: 0.3, muscles: { chest: 0.70, shoulders: 0.25, biceps: 0.05 } },
    { id: 'db_stiff_leg_deadlift', name: 'DB Stiff-leg Deadlift', type: 'weights', unit: 'reps', calPerUnit: 0.45, muscles: { hamstrings: 0.50, glutes: 0.30, back: 0.20 } },
    { id: 'db_leg_curl', name: 'DB Lying Leg Curl', type: 'weights', unit: 'reps', calPerUnit: 0.25, muscles: { hamstrings: 0.85, calves: 0.15 } },
    { id: 'db_seated_calf_raise', name: 'DB Seated Calf Raise', type: 'weights', unit: 'reps', calPerUnit: 0.2, muscles: { calves: 0.95, quads: 0.05 } },
    { id: 'db_incline_row', name: 'DB Chest-supported Row', type: 'weights', unit: 'reps', calPerUnit: 0.35, muscles: { back: 0.60, biceps: 0.25, shoulders: 0.15 } },
    { id: 'db_y_raise', name: 'DB Incline Y-raise', type: 'weights', unit: 'reps', calPerUnit: 0.25, muscles: { shoulders: 0.50, back: 0.50 } },
    { id: 'db_jump_squat', name: 'DB Jump Squat', type: 'weights', unit: 'reps', calPerUnit: 0.65, muscles: { quads: 0.45, glutes: 0.35, calves: 0.10, hamstrings: 0.10 } },
    // ── Extended set 2 (exercises-dataset): more bodyweight, bar and dumbbell moves ──
    { id: 'three_quarter_situp', name: '3/4 Sit-up', type: 'bodyweight', unit: 'reps', calPerUnit: 0.3, muscles: { abs: 0.85, quads: 0.15 } },
    { id: 'overhead_situp', name: 'Arms-overhead Sit-up', type: 'bodyweight', unit: 'reps', calPerUnit: 0.35, muscles: { abs: 0.85, quads: 0.15 } },
    { id: 'bent_knee_situp', name: 'Bent-knee Sit-up', type: 'bodyweight', unit: 'reps', calPerUnit: 0.35, muscles: { abs: 0.85, quads: 0.15 } },
    { id: 'janda_situp', name: 'Janda Sit-up', type: 'bodyweight', unit: 'reps', calPerUnit: 0.35, muscles: { abs: 0.90, hamstrings: 0.10 } },
    { id: 'bottoms_up', name: 'Bottoms-up', type: 'bodyweight', unit: 'reps', calPerUnit: 0.35, muscles: { abs: 0.90, quads: 0.10 } },
    { id: 'cocoons', name: 'Cocoons', type: 'bodyweight', unit: 'reps', calPerUnit: 0.35, muscles: { abs: 0.85, quads: 0.15 } },
    { id: 'elbow_to_knee', name: 'Elbow-to-knee Crunch', type: 'bodyweight', unit: 'reps', calPerUnit: 0.3, muscles: { abs: 1.00 } },
    { id: 'negative_crunch', name: 'Negative Crunch', type: 'bodyweight', unit: 'reps', calPerUnit: 0.35, muscles: { abs: 0.90, quads: 0.10 } },
    { id: 'tuck_crunch', name: 'Tuck Crunch', type: 'bodyweight', unit: 'reps', calPerUnit: 0.3, muscles: { abs: 0.85, quads: 0.15 } },
    { id: 'wall_side_crunch', name: 'Seated Side Crunch (wall)', type: 'bodyweight', unit: 'reps', calPerUnit: 0.25, muscles: { abs: 1.00 } },
    { id: 'hip_raise_bent_knee', name: 'Bent-knee Hip Raise', type: 'bodyweight', unit: 'reps', calPerUnit: 0.3, muscles: { abs: 0.70, glutes: 0.20, hamstrings: 0.10 } },
    { id: 'lying_leg_hip_raise', name: 'Lying Leg-hip Raise', type: 'bodyweight', unit: 'reps', calPerUnit: 0.35, muscles: { abs: 0.80, quads: 0.20 } },
    { id: 'seated_leg_raise', name: 'Seated Leg Raise', type: 'bodyweight', unit: 'reps', calPerUnit: 0.25, muscles: { abs: 0.70, quads: 0.30 } },
    { id: 'twisted_leg_raise', name: 'Twisted Leg Raise', type: 'bodyweight', unit: 'reps', calPerUnit: 0.35, muscles: { abs: 0.85, quads: 0.15 } },
    { id: 'windshield_wipers', name: 'Windshield Wipers', type: 'bodyweight', unit: 'reps', calPerUnit: 0.4, muscles: { abs: 0.85, quads: 0.15 } },
    { id: 'crab_twist_toe_touch', name: 'Crab Twist Toe Touch', type: 'bodyweight', unit: 'reps', calPerUnit: 0.35, muscles: { abs: 0.45, shoulders: 0.20, triceps: 0.15, glutes: 0.20 } },
    { id: 'cross_mountain_climber', name: 'Cross-body Mountain Climber', type: 'bodyweight', unit: 'reps', calPerUnit: 0.3, muscles: { abs: 0.45, quads: 0.25, shoulders: 0.15, glutes: 0.15 } },
    { id: 'power_point_plank', name: 'Power Point Plank', type: 'bodyweight', unit: 'reps', calPerUnit: 0.3, muscles: { abs: 0.55, shoulders: 0.20, triceps: 0.15, glutes: 0.10 } },
    { id: 'side_plank_adduction', name: 'Side Plank Hip Adduction', type: 'bodyweight', unit: 'reps', calPerUnit: 0.3, muscles: { abs: 0.45, quads: 0.35, glutes: 0.20 } },
    { id: 'l_sit_floor', name: 'L-sit on Floor', type: 'bodyweight', unit: 'min', calPerUnit: 6, muscles: { abs: 0.60, triceps: 0.20, quads: 0.20 } },
    { id: 'isometric_chest_squeeze', name: 'Isometric Chest Squeeze', type: 'bodyweight', unit: 'min', calPerUnit: 2.5, muscles: { chest: 0.70, shoulders: 0.15, triceps: 0.15 } },
    { id: 'pelvic_tilt_bridge', name: 'Pelvic Tilt into Bridge', type: 'bodyweight', unit: 'reps', calPerUnit: 0.25, muscles: { glutes: 0.55, hamstrings: 0.25, abs: 0.20 } },
    { id: 'twist_hip_lift', name: 'Twist Hip Lift', type: 'bodyweight', unit: 'reps', calPerUnit: 0.25, muscles: { glutes: 0.50, abs: 0.30, hamstrings: 0.20 } },
    { id: 'swimmer_kicks', name: 'Swimmer Kicks', type: 'bodyweight', unit: 'reps', calPerUnit: 0.12, muscles: { glutes: 0.45, back: 0.30, hamstrings: 0.25 } },
    { id: 'side_lying_adduction', name: 'Side-lying Hip Adduction', type: 'bodyweight', unit: 'reps', calPerUnit: 0.12, muscles: { quads: 0.50, glutes: 0.30, hamstrings: 0.20 } },
    { id: 'wall_march_sit', name: 'Wall Sit March', type: 'bodyweight', unit: 'reps', calPerUnit: 0.3, muscles: { quads: 0.50, glutes: 0.25, abs: 0.15, calves: 0.10 } },
    { id: 'one_leg_donkey_calf', name: 'One-leg Donkey Calf Raise', type: 'bodyweight', unit: 'reps', calPerUnit: 0.15, muscles: { calves: 0.90, hamstrings: 0.10 } },
    { id: 'kneeling_pushups', name: 'Kneeling Push-ups', type: 'bodyweight', unit: 'reps', calPerUnit: 0.3, muscles: { chest: 0.55, triceps: 0.25, shoulders: 0.20 } },
    { id: 'knee_close_grip_pushups', name: 'Close-grip Push-ups (knees)', type: 'bodyweight', unit: 'reps', calPerUnit: 0.3, muscles: { triceps: 0.50, chest: 0.35, shoulders: 0.15 } },
    { id: 'chest_tap_pushups', name: 'Chest-tap Push-ups', type: 'bodyweight', unit: 'reps', calPerUnit: 0.5, muscles: { chest: 0.45, triceps: 0.25, shoulders: 0.20, abs: 0.10 } },
    { id: 'clock_pushups', name: 'Clock Push-ups', type: 'bodyweight', unit: 'reps', calPerUnit: 0.5, muscles: { chest: 0.50, shoulders: 0.25, triceps: 0.15, abs: 0.10 } },
    { id: 'drop_pushups', name: 'Drop Push-ups', type: 'bodyweight', unit: 'reps', calPerUnit: 0.6, muscles: { chest: 0.50, triceps: 0.25, shoulders: 0.25 } },
    { id: 'plyo_pushups', name: 'Plyo Push-ups', type: 'bodyweight', unit: 'reps', calPerUnit: 0.6, muscles: { chest: 0.50, triceps: 0.25, shoulders: 0.25 } },
    { id: 'hindu_pushups', name: 'Hindu Push-ups', type: 'bodyweight', unit: 'reps', calPerUnit: 0.55, muscles: { chest: 0.35, shoulders: 0.35, triceps: 0.20, back: 0.10 } },
    { id: 'outside_kick_pushups', name: 'Push-up with Outside Leg Kick', type: 'bodyweight', unit: 'reps', calPerUnit: 0.55, muscles: { chest: 0.35, glutes: 0.20, triceps: 0.15, shoulders: 0.15, abs: 0.15 } },
    { id: 'inside_kick_pushups', name: 'Push-up with Inside Leg Kick', type: 'bodyweight', unit: 'reps', calPerUnit: 0.55, muscles: { chest: 0.35, abs: 0.20, triceps: 0.15, shoulders: 0.15, glutes: 0.15 } },
    { id: 'arm_raise_pushups', name: 'Push-up with Arm Raise', type: 'bodyweight', unit: 'reps', calPerUnit: 0.55, muscles: { chest: 0.40, shoulders: 0.25, abs: 0.20, triceps: 0.15 } },
    { id: 'pushup_plus', name: 'Push-up Plus', type: 'bodyweight', unit: 'reps', calPerUnit: 0.45, muscles: { chest: 0.45, shoulders: 0.30, triceps: 0.20, back: 0.05 } },
    { id: 'pushup_side_plank', name: 'Push-up to Side Plank', type: 'bodyweight', unit: 'reps', calPerUnit: 0.55, muscles: { chest: 0.35, abs: 0.30, shoulders: 0.20, triceps: 0.15 } },
    { id: 'scapula_pushups', name: 'Scapula Push-ups', type: 'bodyweight', unit: 'reps', calPerUnit: 0.15, muscles: { shoulders: 0.55, chest: 0.25, back: 0.20 } },
    { id: 'side_pushups', name: 'Side Push-ups', type: 'bodyweight', unit: 'reps', calPerUnit: 0.3, muscles: { triceps: 0.60, shoulders: 0.20, chest: 0.20 } },
    { id: 'one_arm_pushups', name: 'One-arm Push-ups', type: 'bodyweight', unit: 'reps', calPerUnit: 0.9, muscles: { chest: 0.45, triceps: 0.25, shoulders: 0.15, abs: 0.15 } },
    { id: 'spider_crawl_pushups', name: 'Spider-crawl Push-ups', type: 'bodyweight', unit: 'reps', calPerUnit: 0.6, muscles: { chest: 0.40, abs: 0.20, glutes: 0.15, shoulders: 0.15, triceps: 0.10 } },
    { id: 'superman_pushups', name: 'Superman Push-ups', type: 'bodyweight', unit: 'reps', calPerUnit: 1.0, muscles: { chest: 0.45, abs: 0.20, shoulders: 0.20, triceps: 0.15 } },
    { id: 'lunge_twist', name: 'Lunge with Twist', type: 'bodyweight', unit: 'reps', calPerUnit: 0.45, muscles: { quads: 0.35, glutes: 0.30, abs: 0.20, hamstrings: 0.15 } },
    { id: 'reverse_lunge_reach', name: 'Reverse Lunge to Overhead Reach', type: 'bodyweight', unit: 'reps', calPerUnit: 0.4, muscles: { glutes: 0.35, quads: 0.30, hamstrings: 0.15, shoulders: 0.10, abs: 0.10 } },
    { id: 'squat_reach_twist', name: 'Squat to Overhead Reach with Twist', type: 'bodyweight', unit: 'reps', calPerUnit: 0.4, muscles: { quads: 0.40, glutes: 0.30, abs: 0.15, shoulders: 0.15 } },
    { id: 'astride_jumps', name: 'Astride Jumps', type: 'cardio', unit: 'reps', calPerUnit: 0.3, muscles: { quads: 0.35, calves: 0.30, glutes: 0.20, hamstrings: 0.15 } },
    { id: 'scissor_jumps', name: 'Scissor Jumps', type: 'cardio', unit: 'reps', calPerUnit: 0.25, muscles: { quads: 0.40, glutes: 0.25, calves: 0.20, hamstrings: 0.15 } },
    { id: 'semi_squat_jump', name: 'Semi Squat Jump', type: 'cardio', unit: 'reps', calPerUnit: 0.3, muscles: { quads: 0.45, glutes: 0.25, calves: 0.20, hamstrings: 0.10 } },
    { id: 'backward_jump', name: 'Backward Jump', type: 'cardio', unit: 'reps', calPerUnit: 0.45, muscles: { quads: 0.45, glutes: 0.25, calves: 0.20, hamstrings: 0.10 } },
    { id: 'quick_feet', name: 'Quick Feet', type: 'cardio', unit: 'min', calPerUnit: 9, muscles: { calves: 0.40, quads: 0.35, glutes: 0.15, hamstrings: 0.10 } },
    { id: 'boxing_hook', name: 'Boxing Hooks', type: 'cardio', unit: 'min', calPerUnit: 7, muscles: { shoulders: 0.40, abs: 0.30, back: 0.15, biceps: 0.15 } },
    { id: 'archer_pullups', name: 'Archer Pull-ups (bar)', type: 'bodyweight', unit: 'reps', calPerUnit: 1.1, muscles: { back: 0.60, biceps: 0.25, shoulders: 0.15 } },
    { id: 'neutral_pullups', name: 'Neutral-grip Pull-ups (bar)', type: 'bodyweight', unit: 'reps', calPerUnit: 1.0, muscles: { back: 0.60, biceps: 0.30, shoulders: 0.10 } },
    { id: 'wide_pullups', name: 'Wide-grip Pull-ups (bar)', type: 'bodyweight', unit: 'reps', calPerUnit: 1.0, muscles: { back: 0.70, biceps: 0.15, shoulders: 0.15 } },
    { id: 'scapular_pullups', name: 'Scapular Pull-ups (bar)', type: 'bodyweight', unit: 'reps', calPerUnit: 0.25, muscles: { back: 0.70, shoulders: 0.20, biceps: 0.10 } },
    { id: 'hanging_leg_raise', name: 'Hanging Leg Raise (bar)', type: 'bodyweight', unit: 'reps', calPerUnit: 0.5, muscles: { abs: 0.80, quads: 0.20 } },
    { id: 'hanging_oblique_knee', name: 'Hanging Oblique Knee Raise (bar)', type: 'bodyweight', unit: 'reps', calPerUnit: 0.4, muscles: { abs: 0.85, quads: 0.15 } },
    { id: 'chest_dips', name: 'Chest Dips (parallel bars)', type: 'bodyweight', unit: 'reps', calPerUnit: 0.9, muscles: { chest: 0.50, triceps: 0.35, shoulders: 0.15 } },
    { id: 'triceps_dips', name: 'Triceps Dips (parallel bars)', type: 'bodyweight', unit: 'reps', calPerUnit: 0.9, muscles: { triceps: 0.60, chest: 0.25, shoulders: 0.15 } },
    { id: 'incline_close_pushups', name: 'Incline Close-grip Push-ups', type: 'bodyweight', unit: 'reps', calPerUnit: 0.3, muscles: { triceps: 0.50, chest: 0.35, shoulders: 0.15 } },
    { id: 'deep_pushups', name: 'Deep Push-ups (on dumbbells)', type: 'weights', unit: 'reps', calPerUnit: 0.55, muscles: { chest: 0.55, triceps: 0.25, shoulders: 0.20 } },
    { id: 'db_close_pushups', name: 'Close-grip Push-ups on a Dumbbell', type: 'weights', unit: 'reps', calPerUnit: 0.45, muscles: { triceps: 0.50, chest: 0.35, shoulders: 0.15 } },
    { id: 'db_alt_side_press', name: 'DB Alternate Side Press', type: 'weights', unit: 'reps', calPerUnit: 0.35, muscles: { shoulders: 0.60, triceps: 0.20, abs: 0.20 } },
    { id: 'db_box_squat', name: 'DB Box Squat', type: 'weights', unit: 'reps', calPerUnit: 0.5, muscles: { quads: 0.45, glutes: 0.40, hamstrings: 0.15 } },
    { id: 'db_squat_curl', name: 'DB Squat to Curl', type: 'weights', unit: 'reps', calPerUnit: 0.5, muscles: { quads: 0.35, biceps: 0.30, glutes: 0.25, hamstrings: 0.10 } },
    { id: 'db_contralateral_lunge', name: 'DB Contralateral Forward Lunge', type: 'weights', unit: 'reps', calPerUnit: 0.5, muscles: { quads: 0.40, glutes: 0.35, hamstrings: 0.15, calves: 0.10 } },
    { id: 'db_lunge_curl', name: 'DB Lunge with Biceps Curl', type: 'weights', unit: 'reps', calPerUnit: 0.5, muscles: { quads: 0.35, biceps: 0.30, glutes: 0.25, hamstrings: 0.10 } },
    { id: 'db_lunge_tricep_ext', name: 'DB Lunge with Triceps Extension', type: 'weights', unit: 'reps', calPerUnit: 0.5, muscles: { triceps: 0.35, quads: 0.30, glutes: 0.25, abs: 0.10 } },
    { id: 'db_single_leg_squat', name: 'DB Single-leg Squat', type: 'weights', unit: 'reps', calPerUnit: 0.6, muscles: { quads: 0.50, glutes: 0.35, hamstrings: 0.10, calves: 0.05 } },
    { id: 'db_step_up_lunge', name: 'DB Step-up Lunge', type: 'weights', unit: 'reps', calPerUnit: 0.55, muscles: { quads: 0.45, glutes: 0.35, hamstrings: 0.10, calves: 0.10 } },
    { id: 'db_cuban_press', name: 'DB Cuban Press', type: 'weights', unit: 'reps', calPerUnit: 0.3, muscles: { shoulders: 0.70, back: 0.20, triceps: 0.10 } },
    { id: 'db_full_can_raise', name: 'DB Full-can Raise', type: 'weights', unit: 'reps', calPerUnit: 0.25, muscles: { shoulders: 0.85, back: 0.15 } },
    { id: 'db_incline_rear_raise', name: 'DB Incline Rear Lateral Raise', type: 'weights', unit: 'reps', calPerUnit: 0.25, muscles: { shoulders: 0.60, back: 0.40 } },
    { id: 'db_incline_t_raise', name: 'DB Incline T-raise', type: 'weights', unit: 'reps', calPerUnit: 0.25, muscles: { shoulders: 0.55, back: 0.45 } },
    { id: 'db_w_press', name: 'DB W-press', type: 'weights', unit: 'reps', calPerUnit: 0.3, muscles: { shoulders: 0.65, back: 0.20, triceps: 0.15 } },
    { id: 'db_around_world', name: 'DB Around the World', type: 'weights', unit: 'reps', calPerUnit: 0.3, muscles: { shoulders: 0.70, chest: 0.20, triceps: 0.10 } },
    { id: 'db_one_arm_shoulder_press', name: 'DB One-arm Shoulder Press', type: 'weights', unit: 'reps', calPerUnit: 0.35, muscles: { shoulders: 0.60, triceps: 0.25, abs: 0.15 } },
    { id: 'db_neutral_shoulder_press', name: 'DB Seated Shoulder Press (parallel grip)', type: 'weights', unit: 'reps', calPerUnit: 0.4, muscles: { shoulders: 0.60, triceps: 0.30, chest: 0.10 } },
    { id: 'db_palms_in_press', name: 'DB Standing Palms-in Press', type: 'weights', unit: 'reps', calPerUnit: 0.4, muscles: { shoulders: 0.60, triceps: 0.25, chest: 0.15 } },
    { id: 'db_scott_press', name: 'DB Scott Press', type: 'weights', unit: 'reps', calPerUnit: 0.4, muscles: { shoulders: 0.65, triceps: 0.20, chest: 0.15 } },
    { id: 'db_curl_to_press', name: 'DB Curl to Shoulder Press', type: 'weights', unit: 'reps', calPerUnit: 0.45, muscles: { shoulders: 0.40, biceps: 0.35, triceps: 0.15, abs: 0.10 } },
    { id: 'db_hammer_curl_press', name: 'DB Hammer Curl and Press', type: 'weights', unit: 'reps', calPerUnit: 0.45, muscles: { shoulders: 0.45, biceps: 0.40, triceps: 0.15 } },
    { id: 'db_decline_press', name: 'DB Decline Bench Press', type: 'weights', unit: 'reps', calPerUnit: 0.45, muscles: { chest: 0.60, triceps: 0.25, shoulders: 0.15 } },
    { id: 'db_neutral_press', name: 'DB Neutral-grip Bench Press', type: 'weights', unit: 'reps', calPerUnit: 0.45, muscles: { chest: 0.45, triceps: 0.40, shoulders: 0.15 } },
    { id: 'db_twisting_press', name: 'DB Twisting Bench Press', type: 'weights', unit: 'reps', calPerUnit: 0.45, muscles: { chest: 0.45, triceps: 0.40, shoulders: 0.15 } },
    { id: 'db_incline_palm_in_press', name: 'DB Incline Palm-in Press', type: 'weights', unit: 'reps', calPerUnit: 0.45, muscles: { chest: 0.50, shoulders: 0.25, triceps: 0.25 } },
    { id: 'db_straight_arm_pullover', name: 'DB Straight-arm Pullover', type: 'weights', unit: 'reps', calPerUnit: 0.35, muscles: { chest: 0.45, back: 0.45, triceps: 0.10 } },
    { id: 'db_around_pullover', name: 'DB Around Pullover', type: 'weights', unit: 'reps', calPerUnit: 0.35, muscles: { chest: 0.50, back: 0.35, triceps: 0.15 } },
    { id: 'db_lying_rear_delt_row', name: 'DB Lying Rear Delt Row', type: 'weights', unit: 'reps', calPerUnit: 0.35, muscles: { back: 0.50, shoulders: 0.35, biceps: 0.15 } },
    { id: 'db_reverse_grip_incline_row', name: 'DB Reverse-grip Incline Row', type: 'weights', unit: 'reps', calPerUnit: 0.4, muscles: { back: 0.55, biceps: 0.35, shoulders: 0.10 } },
    { id: 'db_rotational_row', name: 'DB Palm-rotational Bent-over Row', type: 'weights', unit: 'reps', calPerUnit: 0.4, muscles: { back: 0.55, biceps: 0.30, shoulders: 0.15 } },
    { id: 'db_side_plank_rear_fly', name: 'DB Side Plank with Rear Fly', type: 'weights', unit: 'reps', calPerUnit: 0.3, muscles: { back: 0.35, shoulders: 0.35, abs: 0.30 } },
    { id: 'db_overhead_carry', name: 'DB Single-arm Overhead Carry', type: 'weights', unit: 'min', calPerUnit: 6, muscles: { shoulders: 0.45, abs: 0.35, back: 0.20 } },
    { id: 'db_high_curl', name: 'DB High Curl', type: 'weights', unit: 'reps', calPerUnit: 0.25, muscles: { biceps: 0.80, shoulders: 0.20 } },
    { id: 'db_incline_curl', name: 'DB Incline Curl', type: 'weights', unit: 'reps', calPerUnit: 0.25, muscles: { biceps: 0.90, shoulders: 0.10 } },
    { id: 'db_incline_hammer_curl', name: 'DB Incline Hammer Curl', type: 'weights', unit: 'reps', calPerUnit: 0.25, muscles: { biceps: 0.85, shoulders: 0.15 } },
    { id: 'db_preacher_curl', name: 'DB Preacher Curl', type: 'weights', unit: 'reps', calPerUnit: 0.25, muscles: { biceps: 0.95, shoulders: 0.05 } },
    { id: 'db_prone_incline_curl', name: 'DB Prone Incline Curl', type: 'weights', unit: 'reps', calPerUnit: 0.25, muscles: { biceps: 0.90, shoulders: 0.10 } },
    { id: 'db_waiter_curl', name: 'DB Waiter Curl', type: 'weights', unit: 'reps', calPerUnit: 0.25, muscles: { biceps: 0.90, shoulders: 0.10 } },
    { id: 'db_one_arm_reverse_curl', name: 'DB One-arm Reverse Curl', type: 'weights', unit: 'reps', calPerUnit: 0.2, muscles: { biceps: 0.85, shoulders: 0.15 } },
    { id: 'db_lying_elbow_press', name: 'DB Lying Elbow Press', type: 'weights', unit: 'reps', calPerUnit: 0.25, muscles: { triceps: 0.80, chest: 0.10, shoulders: 0.10 } },
    { id: 'db_incline_tricep_ext', name: 'DB Incline Triceps Extension', type: 'weights', unit: 'reps', calPerUnit: 0.25, muscles: { triceps: 0.90, shoulders: 0.10 } },
    { id: 'db_bent_over_tricep_ext', name: 'DB Bent-over Triceps Extension', type: 'weights', unit: 'reps', calPerUnit: 0.25, muscles: { triceps: 0.85, shoulders: 0.10, back: 0.05 } },
    { id: 'db_seated_tricep_ext', name: 'DB Seated Triceps Extension', type: 'weights', unit: 'reps', calPerUnit: 0.25, muscles: { triceps: 0.90, shoulders: 0.10 } },
    { id: 'db_alt_kickback', name: 'DB Alternating Triceps Kickback', type: 'weights', unit: 'reps', calPerUnit: 0.2, muscles: { triceps: 0.80, shoulders: 0.20 } },
  ];
  // calPerUnit above is the XP weight only; real kcal come from MET (below) and the user's body mass.

  // ── Energy: MET values from the 2024 Adult Compendium of Physical Activities (pacompendium.com) ──
  // kcal/min = MET × 3.5 × kg / 200. MET counts working time only, so reps are timed with sec (seconds per rep).
  const MET = {
    hold:    [2.8, '02024', 'Calisthenics, light effort (plank, curl ups)'],
    core:    [3.8, '02022', 'Calisthenics, moderate effort'],
    bw:      [6.5, '02057', 'Body weight resistance exercises, high intensity'],
    vig:     [7.5, '02020', 'Calisthenics, vigorous effort (push-ups, pull-ups, jumping jacks)'],
    hiit:    [11.0, '02214', 'High intensity interval exercise (burpees, mountain climbers, squat jumps)'],
    wlight:  [3.5, '02054', 'Resistance training, 8-15 reps at varied resistance'],
    wmid:    [5.0, '02052', 'Resistance training, squats, deadlift'],
    wvig:    [6.0, '02050', 'Resistance training, free weights, vigorous effort'],
    carry:   [4.5, '17018', 'Carrying 15-155 lb load, level ground'],
    walk:    [3.8, '17190', 'Walking, 2.8-3.4 mph, moderate pace'],
    tread:   [4.8, '17358', 'Walking, treadmill, 3.5-3.9 mph'],
    jog:     [4.8, '12025', 'Jogging, in place'],
    run:     [9.3, '12050', 'Running, 6-6.3 mph (10 min/mile)'],
    bike:    [6.8, '01200', 'Bicycling, stationary, general'],
    rope:    [11.0, '02068', 'Rope skipping, general'],
    step:    [7.3, '02002', 'Aerobic step, 6-8 inch step'],
  };
  // [MET key, seconds per rep (ignored for minutes), exercise ids]
  const ENERGY = [
    ['hold', 0, 'plank side_plank v_sit wall_sit'],
    ['core', 2, 'crunches reverse_crunch oblique_crunch cross_body_crunch plank_twist side_plank_abduction calf_raises single_leg_calf_raise stair_calf_raise donkey_calf_raise standing_leg_curl'],
    ['core', 1.5, 'bicycle_crunch russian_twist side_leg_raise plank_shoulder_taps'],
    ['core', 1, 'flutter_kicks heel_touchers'],
    ['core', 2.5, 'leg_raises situps jackknife_situp dead_bug glute_bridge glute_bridge_march single_leg_bridge superman lower_back_curl side_biceps_curl leg_biceps_curl wall_pushups'],
    ['core', 3, 'reverse_plank reverse_hyper'],
    ['core', 5, 'inchworm'],
    ['bw', 2.5, 'pushups wide_pushups incline_pushups close_grip_pushups diamond_pushups decline_pushups dips_chair floor_dips kneeling_tricep_ext reverse_pushups'],
    ['bw', 3, 'pike_pushups shoulder_tap_pushups squats lunges step_ups curtsy_lunge split_squats walking_lunges sissy_squat towel_row inverted_row bw_standing_row hamstring_slide high_knee_lunge'],
    ['vig', 2, 'clap_pushups'],
    ['vig', 3, 'archer_pushups pullups chinups'],
    ['vig', 3.5, 'handstand_pushups'],
    ['vig', 4, 'pistol_squat nordic_curl'],
    ['vig', 1, 'jumping_jacks knee_drive'],
    ['vig', 1.5, 'star_jumps'],
    ['vig', 1.2, 'skater_hops'],
    ['vig', 0, 'bear_crawl high_knees ski_step'],
    ['hiit', 0.8, 'mountain_climb'],
    ['hiit', 2, 'jump_squats jump_lunges'],
    ['hiit', 2.5, 'drop_jump_squat db_jump_squat'],
    ['hiit', 3, 'broad_jump'],
    ['hiit', 3.5, 'burpees'],
    ['hiit', 4, 'jack_burpees db_burpee'],
    ['wlight', 3, 'db_flyes db_lateral_raise db_front_raise db_bicep_curl db_hammer_curl db_tricep_ext db_kickback db_calf_raise db_shrug db_upright_row db_rear_fly db_lateral_front_raise db_alt_curl db_concentration_curl db_zottman_curl db_cross_hammer_curl db_reverse_curl db_overhead_tricep_ext db_one_arm_tricep_ext db_tate_press db_single_calf_raise db_side_bend db_spell_caster db_incline_fly db_leg_curl db_seated_calf_raise db_y_raise'],
    ['wmid', 3, 'db_bench_press db_shoulder_press db_row db_pullover db_floor_press db_arnold_press db_overhead_press db_close_grip_press db_one_arm_row db_rear_delt_row db_incline_press db_incline_row'],
    ['wvig', 3.5, 'db_deadlift db_goblet_squat db_lunge db_squat db_romanian_deadlift db_rear_lunge db_bulgarian_split_squat db_sumo_pull_through db_stiff_leg_deadlift'],
    ['wvig', 4, 'db_single_leg_deadlift'],
    ['wvig', 3, 'db_clean db_snatch db_push_press'],
    ['carry', 0, 'db_farmers_walk'],
    ['walk', 0, 'walking'], ['tread', 0, 'treadmill'], ['jog', 0, 'run_in_place'], ['run', 0, 'running'],
    ['bike', 0, 'cycling'], ['rope', 0, 'jump_rope'], ['step', 0, 'back_forth_step'],
    // ── Extended set 2 ──
    ['core', 2.5, 'three_quarter_situp bent_knee_situp bottoms_up cocoons tuck_crunch hip_raise_bent_knee lying_leg_hip_raise twisted_leg_raise crab_twist_toe_touch twist_hip_lift'],
    ['core', 3, 'overhead_situp janda_situp negative_crunch windshield_wipers power_point_plank pelvic_tilt_bridge'],
    ['core', 2, 'elbow_to_knee wall_side_crunch seated_leg_raise side_plank_adduction one_leg_donkey_calf scapula_pushups scapular_pullups'],
    ['hiit', 1, 'cross_mountain_climber'],
    ['bw', 0, 'l_sit_floor'],
    ['hold', 0, 'isometric_chest_squeeze'],
    ['core', 1, 'swimmer_kicks'],
    ['core', 1.5, 'side_lying_adduction'],
    ['bw', 2.5, 'db_close_pushups'],
    ['bw', 3, 'chest_tap_pushups pushup_plus reverse_lunge_reach squat_reach_twist deep_pushups'],
    ['bw', 3.5, 'clock_pushups hindu_pushups outside_kick_pushups inside_kick_pushups arm_raise_pushups lunge_twist'],
    ['vig', 2.5, 'drop_pushups hanging_oblique_knee'],
    ['vig', 2, 'plyo_pushups'],
    ['bw', 4, 'pushup_side_plank'],
    ['vig', 3.5, 'one_arm_pushups spider_crawl_pushups'],
    ['vig', 3, 'superman_pushups neutral_pullups wide_pullups hanging_leg_raise chest_dips triceps_dips'],
    ['hiit', 1.5, 'astride_jumps semi_squat_jump'],
    ['vig', 1.2, 'scissor_jumps'],
    ['hiit', 2.5, 'backward_jump'],
    ['vig', 0, 'quick_feet boxing_hook'],
    ['vig', 4, 'archer_pullups'],
    ['wmid', 3, 'db_alt_side_press db_one_arm_shoulder_press db_neutral_shoulder_press db_palms_in_press db_scott_press db_decline_press db_neutral_press db_twisting_press db_incline_palm_in_press db_straight_arm_pullover db_around_pullover db_lying_rear_delt_row db_reverse_grip_incline_row db_rotational_row'],
    ['wvig', 3.5, 'db_box_squat db_squat_curl db_contralateral_lunge db_lunge_curl db_lunge_tricep_ext db_step_up_lunge'],
    ['wvig', 4, 'db_single_leg_squat'],
    ['wlight', 3.5, 'db_cuban_press'],
    ['wlight', 3, 'db_full_can_raise db_incline_rear_raise db_incline_t_raise db_w_press db_around_world db_side_plank_rear_fly db_high_curl db_incline_curl db_incline_hammer_curl db_preacher_curl db_prone_incline_curl db_waiter_curl db_one_arm_reverse_curl db_lying_elbow_press db_incline_tricep_ext db_bent_over_tricep_ext db_seated_tricep_ext db_alt_kickback'],
    ['wmid', 3.5, 'db_curl_to_press db_hammer_curl_press'],
    ['carry', 0, 'db_overhead_carry'],
    ['core', 2.5, 'kneeling_pushups knee_close_grip_pushups incline_close_pushups side_pushups wall_march_sit'],   // easier push-up variants and the wall march: moderate calisthenics
  ];
  ENERGY.forEach(([key, sec, ids]) => ids.split(' ').forEach(id => {
    const x = EXERCISES.find(e => e.id === id);
    if (!x) throw new Error('ENERGY: unknown exercise ' + id);
    const [met, code, label] = MET[key];
    Object.assign(x, { met, metCode: code, metLabel: label, metKey: key, sec: x.unit === 'min' ? 60 : sec });
  }));

  // Walking / treadmill / running take minutes and/or km. MET comes from speed with the ACSM
  // metabolic equations (walking VO2 = 0.1·m/min + 3.5, running VO2 = 0.2·m/min + 3.5, flat);
  // a missing value uses the default speed. Cadence estimates the watch steps a workout already contains.
  const RUN_KMH = 7.5;
  const acsmMet = kmh => { const m = kmh * 1000 / 60; return Math.round((kmh >= RUN_KMH ? 0.2 * m + 3.5 : 0.1 * m + 3.5) / 3.5 * 10) / 10; };
  const cadence = kmh => (kmh >= RUN_KMH ? 165 : 110);
  [['walking', 5], ['treadmill', 6], ['running', 9]].forEach(([id, kmh]) => Object.assign(EXERCISES.find(e => e.id === id), {
    dist: kmh, met: acsmMet(kmh), metCode: 'ACSM', metLabel: `${kmh >= RUN_KMH ? 'running' : 'walking'} at ${kmh} km/h (ACSM equation; add km to use your speed)`,
  }));
  EXERCISES.find(e => e.id === 'run_in_place').cadence = 165;

  // Cardio XP comes on top of the muscle shares: muscles.cardio = share of the exercise's effort that
  // also trains the heart, about as much as the main muscle of a cardio move; HIIT less, carries and crawls a little.
  const CARDIO_SHARE = { hiit: 0.25, carry: 0.1 };
  EXERCISES.forEach(x => {
    const f = x.type === 'cardio' ? 0.4 : x.id === 'bear_crawl' ? 0.15 : CARDIO_SHARE[x.metKey] || 0;
    if (f) x.muscles.cardio = f;
  });
  // Watch steps: cardio XP as walking at half its share (part of them is just moving around)
  const STEP_CARDIO = 0.2;
  const REF_WEIGHT = 75;          // kg, used until the profile has a body mass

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
  // Form = 60% training days (5 in 7) + 40% cardio minutes (WHO: 150 min a week; vigorous minutes count double)
  const FORM_CARDIO_SHARE = 0.4;
  const CARDIO_WEEK_TARGET = 150;
  const VIGOROUS_MET = 6;

  // XP formula multiplier
  const XP_MULTIPLIER = 10;

  // ── Quest Templates ──
  // Quests are body-part based: any exercise (including custom) contributes XP
  // to its primary body parts, and that XP counts toward matching quests.
  const QUEST_TEMPLATES = [
    { id: 'q_chest_xp',      name: 'Chest Builder',      desc: 'Earn 100 Chest XP',           bodyPartId: 'chest',      targetXp: 100, xpReward: 80 },
    { id: 'q_back_xp',       name: 'Back of Steel',      desc: 'Earn 100 Back XP',            bodyPartId: 'back',       targetXp: 100, xpReward: 80 },
    { id: 'q_shoulders_xp',  name: 'Shoulder Session',   desc: 'Earn 80 Shoulders XP',        bodyPartId: 'shoulders',  targetXp: 80,  xpReward: 70 },
    { id: 'q_biceps_xp',     name: 'Biceps Machine',     desc: 'Earn 60 Biceps XP',           bodyPartId: 'biceps',     targetXp: 60,  xpReward: 65 },
    { id: 'q_triceps_xp',    name: 'Triceps Training',   desc: 'Earn 60 Triceps XP',          bodyPartId: 'triceps',    targetXp: 60,  xpReward: 65 },
    { id: 'q_abs_xp',        name: 'Iron Core',           desc: 'Earn 100 Abs XP',             bodyPartId: 'abs',        targetXp: 100, xpReward: 80 },
    { id: 'q_quads_xp',      name: 'Legs of Steel',      desc: 'Earn 120 Quads XP',           bodyPartId: 'quads',      targetXp: 120, xpReward: 90 },
    { id: 'q_hamstrings_xp', name: 'Hamstring Focus',    desc: 'Earn 80 Hamstrings XP',       bodyPartId: 'hamstrings', targetXp: 80,  xpReward: 70 },
    { id: 'q_glutes_xp',     name: 'Glute Work',          desc: 'Earn 80 Glutes XP',           bodyPartId: 'glutes',     targetXp: 80,  xpReward: 70 },
    { id: 'q_calves_xp',     name: 'Calf Challenge',     desc: 'Earn 50 Calves XP',           bodyPartId: 'calves',     targetXp: 50,  xpReward: 60 },
  ];

  // ── Weekly quests ── Monday to Sunday, progress = the week's logged workouts (stat keys as in achievements).
  // Every week: one for the weakest muscle (w_weak, part picked on Monday) + two seeded from the rest.
  const WEEKLY_QUEST_TEMPLATES = [
    { id: 'w_weak',    name: 'Weak Spot',     stat: 'xp_',        target: 1500, xpReward: 300, desc: (t, p) => `Earn ${t} ${p} XP this week` },
    { id: 'w_reps',    name: 'Rep Mountain',  stat: 'totalReps',  target: 1500, xpReward: 300, desc: t => `${t} reps of anything this week` },
    { id: 'w_kcal',    name: 'Furnace Week',  stat: 'calories',   target: 2000, xpReward: 300, desc: t => `Burn ${t} kcal this week` },
    { id: 'w_days',    name: 'Five-Day Week', stat: 'activeDays', target: 5,    xpReward: 300, desc: t => `Train on ${t} different days` },
    { id: 'w_cardio',  name: 'Cardio Week',   stat: 'cardioMin',  target: 150,  xpReward: 300, desc: t => `${t} cardio minutes (vigorous count double)` },
    { id: 'w_pushups', name: 'Push-up Week',  stat: 'pushups',    target: 300,  xpReward: 250, desc: t => `${t} push-ups (any variant)` },
    { id: 'w_squats',  name: 'Squat Week',    stat: 'squats',     target: 400,  xpReward: 250, desc: t => `${t} squats (any variant)` },
    { id: 'w_core',    name: 'Core Week',     stat: 'abReps',     target: 400,  xpReward: 250, desc: t => `${t} crunches & sit-ups` },
    { id: 'w_muscles', name: 'Full Coverage', stat: 'musclesHit', target: 10,   xpReward: 300, desc: t => `Train all ${t} muscles this week` },
    { id: 'w_weights', name: 'Iron Week',     stat: 'weightReps', target: 600,  xpReward: 250, desc: t => `${t} dumbbell reps` },
  ];

  // ── Achievements ── 200, generated from series: { stat, targets, names } → one achievement per target.
  // Stats come from Engine.achievementStats(). Legacy ids are kept so unlocked ones stay unlocked.
  const LEGACY_ACH = {
    'workouts:1': 'a_first_workout', 'workouts:10': 'a_10_workouts', 'workouts:50': 'a_50_workouts', 'workouts:100': 'a_100_workouts',
    'maxLevel:5': 'a_level5_any', 'maxLevel:10': 'a_level10_any', 'minLevel:3': 'a_all_level3', 'minLevel:5': 'a_all_level5',
    'streak:3': 'a_streak_3', 'streak:7': 'a_streak_7', 'streak:30': 'a_streak_30',
    'calories:1000': 'a_1000cal', 'calories:5000': 'a_5000cal', 'health:100': 'a_health_100', 'form:100': 'a_form_100',
    'quests:10': 'a_quest_10', 'quests:50': 'a_quest_50', 'pushups:1000': 'a_1000_pushups', 'overall:5': 'a_overall_5', 'overall:10': 'a_overall_10',
  };
  const TIER = ['Bronze', 'Silver', 'Gold', 'Platinum'];
  const fmtN = n => n >= 1000 ? (n % 1000 ? (n / 1000).toFixed(1) : n / 1000) + 'k' : n;
  const partName = id => BODY_PARTS.find(p => p.id === id).name;
  const partIcon = id => BODY_PARTS.find(p => p.id === id).icon;
  const ACH_SERIES = [
    { cat: 'Workouts', stat: 'workouts', icon: '🔥', targets: [1, 3, 5, 10, 25, 50, 75, 100, 150, 200, 300, 500],
      names: ['First Step', 'Getting Going', 'High Five', 'Dedicated', 'Regular', 'Fitness Maniac', 'Unstoppable', 'Legend', 'Iron Habit', 'Double Century', 'Spartan', 'Immortal'],
      desc: t => `Log ${t} workout${t > 1 ? 's' : ''}` },
    { cat: 'Streaks', stat: 'streak', icon: '📅', targets: [2, 3, 5, 7, 10, 14, 21, 30, 45, 60, 100],
      names: ['Back Again', 'Hat-trick', 'Five Alive', 'Week Warrior', 'Perfect Ten', 'Fortnight', 'Habit Formed', 'Month of Discipline', 'Six Weeks Strong', 'Two Months Solid', 'Centurion'],
      desc: t => `${t}-day workout streak` },
    { cat: 'Calories', stat: 'calories', icon: '☢️', targets: [500, 1000, 2500, 5000, 10000, 20000, 35000, 50000, 100000],
      names: ['Warm-up', 'Calorie Burner', 'Furnace', 'Thermonuclear', 'Wildfire', 'Volcano', 'Supernova', 'Solar Flare', 'Big Bang'],
      desc: t => `Burn ${fmtN(t)} kcal in total` },
    { cat: 'Calories', stat: 'bestDayCal', icon: '⚡', targets: [300, 500, 800, 1000],
      names: ['Solid Session', 'Sweat Storm', 'Beast Mode', 'Thousand Club'],
      desc: t => `Burn ${t} kcal in one day` },
    { cat: 'Quests', stat: 'quests', icon: '📜', targets: [1, 5, 10, 25, 50, 100, 200, 365],
      names: ['Quest Taker', 'Errand Runner', 'Quest Hunter', 'Adventurer', 'Quest Master', 'Hero', 'Questlord', 'Year of Quests'],
      desc: t => `Complete ${t} quest${t > 1 ? 's' : ''}` },
    { cat: 'Levels', stat: 'overall', icon: '🎖️', targets: [2, 3, 5, 7, 10, 12, 15, 20],
      names: ['Novice', 'Apprentice', 'True Athlete', 'Veteran', 'RPG Champion', 'Warlord', 'Demigod', 'Titan'],
      desc: t => `Reach overall level ${t}` },
    { cat: 'Levels', stat: 'maxLevel', icon: '🌟', targets: [3, 5, 8, 10, 15, 20],
      names: ['Specialist', 'Rising Star', 'Standout', 'Elite Warrior', 'Prodigy', 'Living Statue'],
      desc: t => `Reach level ${t} on any muscle` },
    { cat: 'Levels', stat: 'minLevel', icon: '⚖️', targets: [2, 3, 5, 7, 10],
      names: ['No Weak Links', 'Balanced Fighter', 'Complete Warrior', 'Symmetry', 'Perfect Build'],
      desc: t => `Every muscle at level ${t}+` },
    ...BODY_PARTS.flatMap(({ id }) => [
      { cat: 'Muscles', stat: 'lvl_' + id, icon: partIcon(id), targets: [3, 5, 10, 15],
        names: TIER.map(t => `${partName(id)} ${t}`), desc: t => `${partName(id)} at level ${t}` },
      { cat: 'Muscles', stat: 'xp_' + id, icon: partIcon(id), targets: [500, 2500, 10000],
        names: ['Spark', 'Engine', 'Forge'].map(t => `${partName(id)} ${t}`), desc: t => `Earn ${fmtN(t)} ${partName(id)} XP in total` },
    ]),
    { cat: 'Exercises', stat: 'pushups', icon: '💪', targets: [100, 500, 1000, 5000], names: ['Push Starter', 'Push Pro', 'Push-up Lord', 'Push-up Emperor'], desc: t => `${fmtN(t)} push-ups (any variant)` },
    { cat: 'Exercises', stat: 'squats', icon: '🦵', targets: [100, 500, 1000, 5000], names: ['Squat Starter', 'Squat Pro', 'Squat King', 'Squat Emperor'], desc: t => `${fmtN(t)} squats (any variant)` },
    { cat: 'Exercises', stat: 'lunges', icon: '🚶', targets: [100, 500, 1000], names: ['Lunge Starter', 'Lunge Pro', 'Lunge Master'], desc: t => `${fmtN(t)} lunges (any variant)` },
    { cat: 'Exercises', stat: 'burpees', icon: '🐸', targets: [50, 250, 1000], names: ['Burpee Brave', 'Burpee Beast', 'Burpee Machine'], desc: t => `${fmtN(t)} burpees (any variant)` },
    { cat: 'Exercises', stat: 'curls', icon: '🏋️', targets: [250, 1000, 5000], names: ['Curl Starter', 'Curl Pro', 'Curl God'], desc: t => `${fmtN(t)} dumbbell curls` },
    { cat: 'Exercises', stat: 'abReps', icon: '🎯', targets: [250, 1000, 5000], names: ['Core Starter', 'Six-pack Hunter', 'Steel Core'], desc: t => `${fmtN(t)} crunches & sit-ups` },
    { cat: 'Exercises', stat: 'jacks', icon: '⭐', targets: [500, 2500, 10000], names: ['Jack Starter', 'Jack Pro', 'Jack of All Jumps'], desc: t => `${fmtN(t)} jumping jacks or star jumps` },
    { cat: 'Exercises', stat: 'plankMin', icon: '🧱', targets: [10, 60, 300], names: ['Planker', 'Plank Pro', 'Living Plank'], desc: t => `${t} minutes of planks` },
    { cat: 'Exercises', stat: 'runMin', icon: '🏃', targets: [60, 300, 1000], names: ['Jogger', 'Runner', 'Marathoner'], desc: t => `${fmtN(t)} minutes of running` },
    { cat: 'Volume', stat: 'cardioMin', icon: '❤️', targets: [60, 300, 1000, 3000], names: ['Heart Starter', 'Cardio Fan', 'Cardio Junkie', 'Endless Engine'], desc: t => `${fmtN(t)} minutes of cardio` },
    { cat: 'Volume', stat: 'weightReps', icon: '🔩', targets: [500, 2500, 10000], names: ['Iron Curious', 'Iron Regular', 'Iron Addict'], desc: t => `${fmtN(t)} dumbbell reps` },
    { cat: 'Volume', stat: 'bwReps', icon: '🤸', targets: [1000, 5000, 20000], names: ['Bodyweight Fan', 'Calisthenics Pro', 'Gravity Master'], desc: t => `${fmtN(t)} bodyweight reps` },
    { cat: 'Volume', stat: 'totalReps', icon: '🔢', targets: [1000, 10000, 50000, 100000], names: ['Rep Counter', 'Rep Collector', 'Rep Hoarder', 'Rep Millionaire'], desc: t => `${fmtN(t)} reps in total` },
    { cat: 'Variety', stat: 'distinctEx', icon: '🧭', targets: [5, 10, 25, 50, 75, 100], names: ['Curious', 'Explorer', 'Well Rounded', 'Collector', 'Encyclopedia', 'Master of All'], desc: t => `Try ${t} different exercises` },
    { cat: 'Variety', stat: 'bestDayEx', icon: '🎪', targets: [5, 10, 15], names: ['Circuit', 'Marathon Session', 'Full Menu'], desc: t => `${t} different exercises in one day` },
    { cat: 'Variety', stat: 'bestDayMuscles', icon: '🧍', targets: [5, 10], names: ['Half Body', 'Full Body Day'], desc: t => `Hit ${t} muscles in one day` },
    { cat: 'Consistency', stat: 'activeDays', icon: '🗓️', targets: [7, 30, 60, 100, 200, 365], names: ['First Week', 'First Month', 'Committed', 'Hundred Days', 'Lifestyle', 'Year of Iron'], desc: t => `${t} active days in total` },
    { cat: 'Consistency', stat: 'health', icon: '💚', targets: [100], names: ['Peak Performance'], desc: () => 'Reach 100 HP' },
    { cat: 'Consistency', stat: 'form', icon: '📈', targets: [100], names: ['Top Form'], desc: t => `Reach ${t}% form` },
    { cat: 'Planning', stat: 'programs', icon: '🗂️', targets: [1, 3, 5, 10], names: ['Planner', 'Organiser', 'Architect', 'Strategist'], desc: t => `Have ${t} program${t > 1 ? 's' : ''}` },
    { cat: 'Planning', stat: 'customEx', icon: '🛠️', targets: [1], names: ['Inventor'], desc: t => `Create ${t} custom exercise${t > 1 ? 's' : ''}` },
  ];
  const ACHIEVEMENTS = ACH_SERIES.flatMap(s => s.targets.map((target, i) => ({
    id: LEGACY_ACH[`${s.stat}:${target}`] || `a_${s.stat}_${target}`,
    name: s.names[i], desc: s.desc(target), icon: s.icon, cat: s.cat, stat: s.stat, target,
    check: st => (st[s.stat] || 0) >= target,
  })));

  // ── Ready-made programs ── read-only templates; items: [exerciseId, ...sets]
  // group 'burn' (and 'burnbare'): sets scale to the user's body mass to hit kcal (base sets ≈ 75 kg); group 'full': every muscle in 30–60 min; group 'part': ~10 min per muscle (part = body part id)
  const READY_PROGRAMS = [
    { id: 'r_burn50', group: 'burn', kcal: 50, name: 'Burn 50 kcal', style: 'Quick HIIT', items: [
      ['jumping_jacks', 40], ['burpees', 10], ['jump_squats', 15], ['mountain_climb', 30], ['high_knees', 1]] },
    { id: 'r_burn100', group: 'burn', kcal: 100, name: 'Burn 100 kcal', style: 'HIIT', items: [
      ['jumping_jacks', 50, 50], ['burpees', 12, 12], ['high_knees', 1, 1, 1], ['jump_squats', 15, 15], ['mountain_climb', 30, 30], ['plank', 1]] },
    { id: 'r_burn200', group: 'burn', kcal: 200, name: 'Burn 200 kcal', style: 'HIIT + strength', items: [
      ['jumping_jacks', 50, 50], ['high_knees', 1, 1, 1], ['burpees', 12, 12, 12], ['jump_squats', 15, 15, 15],
      ['mountain_climb', 30, 30, 30], ['skater_hops', 20, 20], ['jump_rope', 2, 2], ['pushups', 15, 15], ['plank', 1, 1]] },
    { id: 'r_burn300', group: 'burn', kcal: 300, name: 'Burn 300 kcal', style: 'Run + HIIT', items: [
      ['jumping_jacks', 40], ['running', 15], ['burpees', 15, 15, 15], ['jump_lunges', 20, 20, 20], ['mountain_climb', 30, 30], ['jump_rope', 2, 1], ['plank', 1, 1]] },

    { id: 'r_burn500', group: 'burn', kcal: 500, name: 'Burn 500 kcal', style: 'Run + rope + strength', items: [
      ['jumping_jacks', 50], ['running', 25], ['jump_rope', 3, 3], ['squats', 20, 20, 20], ['pushups', 15, 15, 15], ['burpees', 12, 12], ['walking_lunges', 20, 20], ['plank', 1, 1]] },

    // group 'burnbare': the same kcal targets with no equipment and no running track: everything fits on a mat
    { id: 'r_burn50_bare', group: 'burnbare', kcal: 50, name: 'Burn 50 kcal · no gear', style: 'Quick HIIT', items: [
      ['jumping_jacks', 40], ['squats', 20], ['burpees', 10], ['mountain_climb', 30], ['high_knees', 1]] },
    { id: 'r_burn100_bare', group: 'burnbare', kcal: 100, name: 'Burn 100 kcal · no gear', style: 'HIIT', items: [
      ['jumping_jacks', 50, 50], ['star_jumps', 20, 20], ['burpees', 12, 12], ['run_in_place', 1, 1], ['jump_squats', 15, 15], ['plank', 1]] },
    { id: 'r_burn200_bare', group: 'burnbare', kcal: 200, name: 'Burn 200 kcal · no gear', style: 'HIIT + strength', items: [
      ['jumping_jacks', 50, 50], ['high_knees', 1, 1, 1], ['burpees', 12, 12, 12], ['jump_squats', 15, 15, 15], ['mountain_climb', 30, 30, 30],
      ['scissor_jumps', 20, 20], ['quick_feet', 1, 1], ['pushups', 15, 15], ['plank', 1, 1]] },
    { id: 'r_burn300_bare', group: 'burnbare', kcal: 300, name: 'Burn 300 kcal · no gear', style: 'HIIT + strength', items: [
      ['jumping_jacks', 50], ['run_in_place', 8, 8], ['burpees', 15, 15, 15], ['jump_lunges', 20, 20], ['high_knees', 2, 2],
      ['mountain_climb', 30, 30], ['squats', 20, 20], ['plank', 1]] },
    { id: 'r_burn500_bare', group: 'burnbare', kcal: 500, name: 'Burn 500 kcal · no gear', style: 'HIIT + strength', items: [
      ['jumping_jacks', 50], ['run_in_place', 12, 12, 12], ['burpees', 15, 15, 15], ['jump_squats', 15, 15], ['high_knees', 2, 2],
      ['jack_burpees', 12, 12], ['mountain_climb', 30, 30], ['squats', 20, 20], ['plank', 1]] },

    { id: 'r_fullbody', group: 'full', name: 'Full body · 45 min', style: 'Strength + HIIT', items: [
      ['jumping_jacks', 50], ['inchworm', 8], ['db_goblet_squat', 12, 12, 10], ['db_romanian_deadlift', 12, 12, 10], ['pushups', 15, 12, 10],
      ['db_one_arm_row', 12, 12, 12], ['db_shoulder_press', 12, 10, 10], ['db_contralateral_lunge', 12, 12], ['db_hammer_curl_press', 10, 10], ['dips_chair', 12, 12],
      ['calf_raises', 25, 25], ['mountain_climb', 30, 30], ['bicycle_crunch', 30, 30], ['plank', 1, 1], ['burpees', 10]] },
    { id: 'r_fullbody_bare', group: 'full', name: 'Full body · 45 min · no gear', style: 'Strength + HIIT', items: [
      ['jumping_jacks', 50], ['inchworm', 8], ['squats', 20, 20, 15], ['pushups', 15, 12, 10], ['lunge_twist', 16, 16],
      ['reverse_pushups', 12, 12, 12], ['single_leg_bridge', 12, 12], ['pike_pushups', 10, 8], ['leg_biceps_curl', 12, 12], ['floor_dips', 15, 12],
      ['calf_raises', 25, 25], ['mountain_climb', 30, 30], ['windshield_wipers', 10, 10], ['plank', 1, 1], ['burpees', 10, 10]] },

    { id: 'r_chest', group: 'part', part: 'chest', name: 'Chest in 10', style: 'Strength', items: [
      ['pushups', 15, 12], ['db_neutral_press', 12, 10], ['decline_pushups', 10], ['db_flyes', 12, 12]] },
    { id: 'r_back', group: 'part', part: 'back', name: 'Back in 10', style: 'Strength', items: [
      ['db_one_arm_row', 12, 12], ['db_rotational_row', 12], ['db_lying_rear_delt_row', 12, 12], ['superman', 15]] },
    { id: 'r_shoulders', group: 'part', part: 'shoulders', name: 'Shoulders in 10', style: 'Strength', items: [
      ['pike_pushups', 10, 8], ['db_shoulder_press', 12, 10], ['db_lateral_raise', 12], ['db_cuban_press', 12, 12]] },
    { id: 'r_biceps', group: 'part', part: 'biceps', name: 'Biceps in 10', style: 'Strength', items: [
      ['db_bicep_curl', 12, 10], ['db_hammer_curl', 12, 10], ['db_waiter_curl', 10], ['db_high_curl', 12]] },
    { id: 'r_triceps', group: 'part', part: 'triceps', name: 'Triceps in 10', style: 'Strength', items: [
      ['diamond_pushups', 10, 8], ['dips_chair', 15, 12], ['db_overhead_tricep_ext', 12, 10], ['db_bent_over_tricep_ext', 12]] },
    { id: 'r_abs', group: 'part', part: 'abs', name: 'Abs in 10', style: 'HIIT core', items: [
      ['bicycle_crunch', 30, 30], ['windshield_wipers', 10, 10], ['russian_twist', 30], ['plank', 1]] },
    { id: 'r_quads', group: 'part', part: 'quads', name: 'Quads in 10', style: 'HIIT legs', items: [
      ['squats', 20, 20], ['jump_squats', 12, 12], ['split_squats', 12], ['wall_sit', 1]] },
    { id: 'r_hamstrings', group: 'part', part: 'hamstrings', name: 'Hamstrings in 10', style: 'Strength', items: [
      ['nordic_curl', 6, 6], ['hamstring_slide', 12, 12], ['single_leg_bridge', 12, 12], ['standing_leg_curl', 15]] },
    { id: 'r_glutes', group: 'part', part: 'glutes', name: 'Glutes in 10', style: 'Strength', items: [
      ['glute_bridge', 20, 20], ['curtsy_lunge', 16, 16], ['side_leg_raise', 20], ['glute_bridge_march', 20]] },
    { id: 'r_calves', group: 'part', part: 'calves', name: 'Calves in 10', style: 'HIIT', items: [
      ['calf_raises', 25, 25], ['single_leg_calf_raise', 15, 15], ['jumping_jacks', 50, 50]] },
    { id: 'r_cardio', group: 'part', part: 'cardio', name: 'Cardio in 10', style: 'HIIT', items: [
      ['jumping_jacks', 50], ['high_knees', 1.5], ['burpees', 10, 10], ['cross_mountain_climber', 30, 30]] },

    // group 'bare': the same 10 minutes per muscle with no equipment at all: only the floor and a wall (no towel, door, chair or stairs)
    { id: 'r_chest_bare', group: 'bare', part: 'chest', name: 'Chest in 10 · no gear', style: 'Strength', items: [
      ['pushups', 15, 12], ['wide_pushups', 12, 10], ['chest_tap_pushups', 12], ['archer_pushups', 6, 6]] },
    { id: 'r_back_bare', group: 'bare', part: 'back', name: 'Back in 10 · no gear', style: 'Strength', items: [
      ['reverse_pushups', 12, 12], ['superman', 15, 15], ['lower_back_curl', 15], ['swimmer_kicks', 30]] },
    { id: 'r_shoulders_bare', group: 'bare', part: 'shoulders', name: 'Shoulders in 10 · no gear', style: 'Strength', items: [
      ['pike_pushups', 10, 8], ['hindu_pushups', 10], ['inchworm', 8, 8], ['bear_crawl', 1]] },
    { id: 'r_biceps_bare', group: 'bare', part: 'biceps', name: 'Biceps in 10 · no gear', style: 'Strength', items: [
      ['leg_biceps_curl', 12, 12, 12], ['side_biceps_curl', 12, 12, 12], ['reverse_pushups', 12]] },
    { id: 'r_triceps_bare', group: 'bare', part: 'triceps', name: 'Triceps in 10 · no gear', style: 'Strength', items: [
      ['diamond_pushups', 10, 8], ['floor_dips', 15, 12], ['side_pushups', 10, 10], ['kneeling_tricep_ext', 10]] },
    { id: 'r_abs_bare', group: 'bare', part: 'abs', name: 'Abs in 10 · no gear', style: 'Core', items: [
      ['three_quarter_situp', 15, 15], ['tuck_crunch', 15], ['dead_bug', 16, 16], ['elbow_to_knee', 20]] },
    { id: 'r_quads_bare', group: 'bare', part: 'quads', name: 'Quads in 10 · no gear', style: 'HIIT legs', items: [
      ['squats', 20, 20], ['lunge_twist', 16], ['semi_squat_jump', 15], ['wall_march_sit', 20]] },
    { id: 'r_hamstrings_bare', group: 'bare', part: 'hamstrings', name: 'Hamstrings in 10 · no gear', style: 'Strength', items: [
      ['single_leg_bridge', 12, 12], ['standing_leg_curl', 15, 15], ['reverse_plank', 12], ['glute_bridge_march', 20]] },
    { id: 'r_glutes_bare', group: 'bare', part: 'glutes', name: 'Glutes in 10 · no gear', style: 'Strength', items: [
      ['glute_bridge', 20, 20], ['twist_hip_lift', 16], ['curtsy_lunge', 16, 16], ['pelvic_tilt_bridge', 12]] },
    { id: 'r_calves_bare', group: 'bare', part: 'calves', name: 'Calves in 10 · no gear', style: 'HIIT', items: [
      ['calf_raises', 30, 30], ['single_leg_calf_raise', 15, 15], ['jumping_jacks', 50, 50]] },
    { id: 'r_cardio_bare', group: 'bare', part: 'cardio', name: 'Cardio in 10 · no gear', style: 'HIIT', items: [
      ['star_jumps', 30, 30], ['quick_feet', 1], ['scissor_jumps', 20, 20], ['astride_jumps', 12, 12]] },
  ];

  return {
    BODY_PARTS,
    BODY_PART_IDS,
    MUSCLE_IDS,
    FORM_CARDIO_SHARE,
    CARDIO_WEEK_TARGET,
    VIGOROUS_MET,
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
    WEEKLY_QUEST_TEMPLATES,
    READY_PROGRAMS,
    REF_WEIGHT,
    MET,
    RUN_KMH,
    STEP_CARDIO,
    acsmMet,
    cadence,
    ACHIEVEMENTS,
  };
})();
