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
    { id: 'jump_squats', name: 'Jump Squats', type: 'bodyweight', unit: 'reps', calPerUnit: 0.9, muscles: { quads: 0.45, glutes: 0.30, calves: 0.15, hamstrings: 0.10 } },
    { id: 'curtsy_lunge', name: 'Curtsy Lunge', type: 'bodyweight', unit: 'reps', calPerUnit: 0.5, muscles: { glutes: 0.45, quads: 0.40, hamstrings: 0.15 } },
    { id: 'split_squats', name: 'Split Squats', type: 'bodyweight', unit: 'reps', calPerUnit: 0.5, muscles: { quads: 0.50, glutes: 0.35, hamstrings: 0.15 } },
    { id: 'walking_lunges', name: 'Walking Lunges', type: 'bodyweight', unit: 'reps', calPerUnit: 0.55, muscles: { quads: 0.40, glutes: 0.35, hamstrings: 0.15, calves: 0.10 } },
    { id: 'jump_lunges', name: 'Jump Lunges', type: 'bodyweight', unit: 'reps', calPerUnit: 0.9, muscles: { quads: 0.45, glutes: 0.30, calves: 0.15, hamstrings: 0.10 } },
    { id: 'pistol_squat', name: 'Pistol Squat', type: 'bodyweight', unit: 'reps', calPerUnit: 0.8, muscles: { quads: 0.55, glutes: 0.30, abs: 0.10, calves: 0.05 } },
    { id: 'sissy_squat', name: 'Sissy Squat', type: 'bodyweight', unit: 'reps', calPerUnit: 0.5, muscles: { quads: 0.85, abs: 0.15 } },
    { id: 'glute_bridge_march', name: 'Glute Bridge March', type: 'bodyweight', unit: 'reps', calPerUnit: 0.3, muscles: { glutes: 0.55, hamstrings: 0.30, abs: 0.15 } },
    { id: 'single_leg_bridge', name: 'Single-leg Glute Bridge', type: 'bodyweight', unit: 'reps', calPerUnit: 0.35, muscles: { glutes: 0.60, hamstrings: 0.30, abs: 0.10 } },
    { id: 'side_leg_raise', name: 'Side-lying Leg Raise', type: 'bodyweight', unit: 'reps', calPerUnit: 0.2, muscles: { glutes: 0.85, abs: 0.15 } },
    { id: 'side_plank_abduction', name: 'Side Plank Hip Abduction', type: 'bodyweight', unit: 'reps', calPerUnit: 0.3, muscles: { glutes: 0.50, abs: 0.40, shoulders: 0.10 } },
    { id: 'single_leg_calf_raise', name: 'Single-leg Calf Raise', type: 'bodyweight', unit: 'reps', calPerUnit: 0.25, muscles: { calves: 0.90, quads: 0.10 } },
    { id: 'stair_calf_raise', name: 'Calf Raise on Stairs', type: 'bodyweight', unit: 'reps', calPerUnit: 0.25, muscles: { calves: 0.95, quads: 0.05 } },
    { id: 'donkey_calf_raise', name: 'Donkey Calf Raise', type: 'bodyweight', unit: 'reps', calPerUnit: 0.25, muscles: { calves: 0.90, hamstrings: 0.10 } },

    // ── Cardio ──
    { id: 'walking',        name: 'Walking',               type: 'cardio', unit: 'min', calPerUnit: 4.5,  muscles: { quads: 0.25, calves: 0.30, glutes: 0.25, hamstrings: 0.20 } },
    { id: 'running',        name: 'Running',               type: 'cardio', unit: 'min', calPerUnit: 11.0, muscles: { quads: 0.30, hamstrings: 0.25, calves: 0.25, glutes: 0.20 } },
    { id: 'cycling',        name: 'Cycling',               type: 'cardio', unit: 'min', calPerUnit: 8.0,  muscles: { quads: 0.40, hamstrings: 0.25, calves: 0.20, glutes: 0.15 } },
    { id: 'treadmill',      name: 'Treadmill',             type: 'cardio', unit: 'min', calPerUnit: 4.5,  muscles: { quads: 0.25, calves: 0.30, glutes: 0.25, hamstrings: 0.20 } },

    // ── Cardio (extended set, no equipment) ──
    { id: 'jumping_jacks', name: 'Jumping Jacks', type: 'cardio', unit: 'reps', calPerUnit: 0.2, muscles: { calves: 0.35, shoulders: 0.25, quads: 0.25, glutes: 0.15 } },
    { id: 'star_jumps', name: 'Star Jumps', type: 'cardio', unit: 'reps', calPerUnit: 0.4, muscles: { quads: 0.35, calves: 0.25, shoulders: 0.20, glutes: 0.20 } },
    { id: 'high_knees', name: 'High Knees', type: 'cardio', unit: 'min', calPerUnit: 9, muscles: { quads: 0.35, abs: 0.25, calves: 0.25, glutes: 0.15 } },
    { id: 'jack_burpees', name: 'Jack Burpees', type: 'cardio', unit: 'reps', calPerUnit: 1.2, muscles: { quads: 0.25, chest: 0.20, shoulders: 0.20, abs: 0.15, glutes: 0.10, calves: 0.10 } },
    { id: 'skater_hops', name: 'Skater Hops', type: 'cardio', unit: 'reps', calPerUnit: 0.5, muscles: { glutes: 0.40, quads: 0.35, calves: 0.25 } },
    { id: 'ski_step', name: 'Ski Steps', type: 'cardio', unit: 'min', calPerUnit: 8, muscles: { quads: 0.35, glutes: 0.30, calves: 0.25, abs: 0.10 } },
    { id: 'back_forth_step', name: 'Back and Forth Step', type: 'cardio', unit: 'min', calPerUnit: 6.5, muscles: { quads: 0.35, calves: 0.30, glutes: 0.25, abs: 0.10 } },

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

    // ── Dumbbells (extended set) ──
    { id: 'db_pullover', name: 'DB Pullover', type: 'weights', unit: 'reps', calPerUnit: 0.5, muscles: { chest: 0.45, back: 0.40, triceps: 0.15 } },
    { id: 'db_floor_press', name: 'DB Hammer Floor Press', type: 'weights', unit: 'reps', calPerUnit: 0.6, muscles: { chest: 0.50, triceps: 0.35, shoulders: 0.15 } },
    { id: 'db_arnold_press', name: 'Arnold Press', type: 'weights', unit: 'reps', calPerUnit: 0.6, muscles: { shoulders: 0.70, triceps: 0.20, chest: 0.10 } },
    { id: 'db_overhead_press', name: 'DB Standing Overhead Press', type: 'weights', unit: 'reps', calPerUnit: 0.6, muscles: { shoulders: 0.65, triceps: 0.25, abs: 0.10 } },
    { id: 'db_upright_row', name: 'DB Upright Row', type: 'weights', unit: 'reps', calPerUnit: 0.5, muscles: { shoulders: 0.60, back: 0.25, biceps: 0.15 } },
    { id: 'db_rear_fly', name: 'DB Rear Fly', type: 'weights', unit: 'reps', calPerUnit: 0.4, muscles: { shoulders: 0.60, back: 0.40 } },
    { id: 'db_lateral_front_raise', name: 'Lateral to Front Raise', type: 'weights', unit: 'reps', calPerUnit: 0.45, muscles: { shoulders: 0.90, back: 0.10 } },
    { id: 'db_push_press', name: 'DB Push Press', type: 'weights', unit: 'reps', calPerUnit: 0.8, muscles: { shoulders: 0.45, quads: 0.25, triceps: 0.20, glutes: 0.10 } },
    { id: 'db_alt_curl', name: 'Alternating Bicep Curl', type: 'weights', unit: 'reps', calPerUnit: 0.35, muscles: { biceps: 0.85, shoulders: 0.15 } },
    { id: 'db_concentration_curl', name: 'Concentration Curl', type: 'weights', unit: 'reps', calPerUnit: 0.35, muscles: { biceps: 0.95, shoulders: 0.05 } },
    { id: 'db_zottman_curl', name: 'Zottman Curl', type: 'weights', unit: 'reps', calPerUnit: 0.4, muscles: { biceps: 0.85, shoulders: 0.15 } },
    { id: 'db_cross_hammer_curl', name: 'Cross-body Hammer Curl', type: 'weights', unit: 'reps', calPerUnit: 0.4, muscles: { biceps: 0.85, shoulders: 0.15 } },
    { id: 'db_reverse_curl', name: 'DB Reverse Curl', type: 'weights', unit: 'reps', calPerUnit: 0.35, muscles: { biceps: 0.90, shoulders: 0.10 } },
    { id: 'db_overhead_tricep_ext', name: 'Overhead Triceps Extension', type: 'weights', unit: 'reps', calPerUnit: 0.4, muscles: { triceps: 0.85, shoulders: 0.15 } },
    { id: 'db_one_arm_tricep_ext', name: 'One-arm Overhead Extension', type: 'weights', unit: 'reps', calPerUnit: 0.35, muscles: { triceps: 0.90, shoulders: 0.10 } },
    { id: 'db_close_grip_press', name: 'DB Close-grip Press', type: 'weights', unit: 'reps', calPerUnit: 0.55, muscles: { triceps: 0.55, chest: 0.35, shoulders: 0.10 } },
    { id: 'db_tate_press', name: 'Tate Press', type: 'weights', unit: 'reps', calPerUnit: 0.45, muscles: { triceps: 0.80, chest: 0.20 } },
    { id: 'db_one_arm_row', name: 'One-arm DB Row', type: 'weights', unit: 'reps', calPerUnit: 0.5, muscles: { back: 0.60, biceps: 0.25, shoulders: 0.15 } },
    { id: 'db_rear_delt_row', name: 'Rear Delt Row', type: 'weights', unit: 'reps', calPerUnit: 0.45, muscles: { back: 0.50, shoulders: 0.40, biceps: 0.10 } },
    { id: 'db_squat', name: 'DB Squat', type: 'weights', unit: 'reps', calPerUnit: 0.7, muscles: { quads: 0.50, glutes: 0.35, hamstrings: 0.15 } },
    { id: 'db_romanian_deadlift', name: 'DB Romanian Deadlift', type: 'weights', unit: 'reps', calPerUnit: 0.7, muscles: { hamstrings: 0.50, glutes: 0.35, back: 0.15 } },
    { id: 'db_single_leg_deadlift', name: 'Single-leg DB Deadlift', type: 'weights', unit: 'reps', calPerUnit: 0.6, muscles: { hamstrings: 0.45, glutes: 0.40, abs: 0.15 } },
    { id: 'db_rear_lunge', name: 'DB Reverse Lunge', type: 'weights', unit: 'reps', calPerUnit: 0.65, muscles: { glutes: 0.40, quads: 0.40, hamstrings: 0.20 } },
    { id: 'db_bulgarian_split_squat', name: 'Bulgarian Split Squat (chair)', type: 'weights', unit: 'reps', calPerUnit: 0.7, muscles: { quads: 0.50, glutes: 0.35, hamstrings: 0.15 } },
    { id: 'db_sumo_pull_through', name: 'DB Sumo Pull-through', type: 'weights', unit: 'reps', calPerUnit: 0.6, muscles: { glutes: 0.50, hamstrings: 0.35, back: 0.15 } },
    { id: 'db_single_calf_raise', name: 'Single-leg DB Calf Raise', type: 'weights', unit: 'reps', calPerUnit: 0.3, muscles: { calves: 0.95, quads: 0.05 } },
    { id: 'db_side_bend', name: 'DB Side Bend', type: 'weights', unit: 'reps', calPerUnit: 0.3, muscles: { abs: 0.85, back: 0.15 } },
    { id: 'db_spell_caster', name: 'Spell Caster', type: 'weights', unit: 'reps', calPerUnit: 0.4, muscles: { abs: 0.70, shoulders: 0.30 } },
    { id: 'db_clean', name: 'DB Clean', type: 'weights', unit: 'reps', calPerUnit: 0.9, muscles: { glutes: 0.25, hamstrings: 0.20, back: 0.20, quads: 0.15, shoulders: 0.10, biceps: 0.10 } },
    { id: 'db_snatch', name: 'One-arm DB Snatch', type: 'weights', unit: 'reps', calPerUnit: 1, muscles: { shoulders: 0.30, glutes: 0.25, hamstrings: 0.20, quads: 0.15, back: 0.10 } },
    { id: 'db_burpee', name: 'DB Burpee', type: 'weights', unit: 'reps', calPerUnit: 1.3, muscles: { quads: 0.25, chest: 0.20, shoulders: 0.20, glutes: 0.15, abs: 0.10, triceps: 0.10 } },
    { id: 'db_farmers_walk', name: "Farmer's Walk", type: 'weights', unit: 'min', calPerUnit: 7, muscles: { back: 0.30, abs: 0.25, calves: 0.20, shoulders: 0.15, quads: 0.10 } },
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
