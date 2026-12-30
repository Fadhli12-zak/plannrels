export const TABS = [
  'Today',
  'Workout',
  'Habits',
  'Books',
  'Watchlist',
  'KOL Work',
  'Calendar',
  'Goals',
  'Year',
  'Monthly reset',
  'Money',
  'Social',
  'Vision board',
  'Settings'
];

export const SHORT = {
  'Vision board': 'Vision',
  'KOL Work': 'KOL',
  'Monthly reset': 'Reset'
};

export const ICONS = [
  'M12 7a5 5 0 1 0 0 10a5 5 0 0 0 0-10M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500L19 19M19 5l-1.500 1.500M6.500 17.500L5 19',
  'M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12',
  'M4 6l2 2 3-3M4 13l2 2 3-3M4 20l2 2 3-3M12 6h8M12 13h8M12 20h8',
  'M12 6c-2-2-6-2-8-1v13c2-1 6-1 8 1 2-2 6-2 8-1V5c-2-1-6-1-8 1zM12 6v13',
  'M4 5h16v14H4zM10 9l5 3-5 3z',
  'M4 8h16v11H4zM9 8V5h6v3M4 13h16',
  'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5',
  'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8',
  'M5 5h.01M12 5h.01M19 5h.01M5 12h.01M12 12h.01M19 12h.01M5 19h.01M12 19h.01M19 19h.01',
  'M20 12a8 8 0 1 1-2.500-5.800M20 4v5h-5',
  'M3 7h18v12H3zM3 11h18M16 15h2',
  'M4 19h16M5 15l5-5 3 3 6-7M14 6h5v5',
  'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M9 9h.01',
  'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4'
];

export const MOODS = [
  ['Happy', '#f2b01e'],
  ['Excited', '#ee6c4d'],
  ['Calm', '#43a98c'],
  ['Tired', '#8d7bc0'],
  ['Sad', '#4a78b5']
];

export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export const SCENE_EN = { Pagi: 'Morning', Siang: 'Day', Sore: 'Evening', Malam: 'Night' };

export const SCENES = {
  Pagi: ['#bcd8ff', '#eef6ff', '#8d9fc9', '#6f83ad', '#5f9a7a', '#fff2b0'],
  Siang: ['#8fd0ff', '#e4f6ff', '#8aa6cf', '#6a88b8', '#4f9a6c', '#ffe36e'],
  Sore: ['#3f5fb8', '#f3c4b4', '#7287bd', '#4d649f', '#4d6a5c', '#ffd27a'],
  Malam: ['#111a3d', '#3b4a7d', '#424f7c', '#2e385e', '#22443f', '#f4f1d8']
};

export const THEMES = [
  ['Blue', '#8fc0ff', '#b9d4ff'],
  ['Ocean', '#7fd3e6', '#9dbcf5'],
  ['Lavender', '#c3b2f7', '#b9ccff'],
  ['Blush', '#f6b8d0', '#d6c4f5'],
  ['Mint', '#a8e4cc', '#bfe0f7'],
  ['Peach', '#ffcfae', '#f7bfd0'],
  ['Sunset', '#ffc08f', '#b7a6f0']
];

export const BOOK_ST = [
  ['Mau baca', 'To read'],
  ['Sedang baca', 'Reading'],
  ['Selesai', 'Finished']
];

export const SHOW_ST = [
  ['Mau nonton', 'To watch'],
  ['Sedang nonton', 'Watching'],
  ['Selesai', 'Finished']
];

export const WTYPES = [
  'Run', 'Strength', 'Incline/Stair', 'Yoga', 'Walk', 'Hike',
  'Pilates', 'Boxing', 'Dance', 'Cycling', 'Swim', 'Other'
];

export const MYPLAN = [
  { k: 'tr', d: 1, type: 'Run', min: 30, name: 'Easy run 30 min', info: 'Morning · outdoor' },
  { k: 'tl', d: 1, type: 'Strength', min: 45, name: 'Lower body strength', info: 'After office · glutes, quads, hamstrings, calves' },
  { k: 'wc', d: 2, type: 'Incline/Stair', min: 15, name: 'Incline treadmill or StairClimber', info: 'Gym · treadmill 15–25 min or StairClimber 10–15 min, pick one' },
  { k: 'wy', d: 2, type: 'Yoga', min: 60, name: 'Yoga class', info: 'Evening · Will Fitness, 19:15' },
  { k: 'fr', d: 4, type: 'Run', min: 30, name: 'Easy run 30 min', info: 'Morning · outdoor' },
  { k: 'fu', d: 4, type: 'Strength', min: 45, name: 'Upper body strength', info: 'After office · back, chest, shoulders, arms, core' },
  { k: 'sa', d: 5, type: 'Run', min: 35, name: 'Easy 5K', info: 'Relaxed pace, no pressure for a PB' },
  { k: 'su', d: 6, type: 'Run', min: 50, name: 'Long easy run', info: 'Start at 6K, build to 7–10K. Cut it short or recover if Saturday felt heavy.' }
];

export const FOCUS = [
  [1, 7, 'Week 1 · Adaptation', 'Settle into the new schedule. Don’t rush distance.'],
  [8, 14, 'Week 2 · Consistency', '4 runs, 2 strength, 1 yoga if recovery is good.'],
  [15, 21, 'Week 3 · Endurance', 'See if the long run can grow a little.'],
  [22, 31, 'Week 4 · Evaluation', 'Check easy-run effort, leg strength and readiness for hiking Malabar.']
];

export const CLASSES = [
  ['Yoga', 'Weekly priority · Wednesday 19:15'],
  ['Boxing cardio', 'Now and then instead of another cardio session. Can be quite intense.'],
  ['Zumba / Zedfit Dance', '1–2 times a month, fun cardio'],
  ['Mat Pilates', '1–2 times a month, core and stability'],
  ['Poundfit / Ladies Style', 'Occasionally, depending on how your legs feel']
];

export const POOL = {
  'Stay active': [
    ['Walk', 'Brisk walk'], ['Strength', 'Full body basics'], ['Yoga', 'Easy flow'],
    ['Cycling', 'Relaxed ride'], ['Dance', 'Dance it out']
  ],
  'Build strength': [
    ['Strength', 'Lower body: squats, lunges, bridges'], ['Strength', 'Upper body: push-ups, rows, press'],
    ['Pilates', 'Core control'], ['Strength', 'Full body circuit'], ['Walk', 'Easy recovery walk']
  ],
  'Improve stamina': [
    ['Run', 'Easy run or run-walk'], ['Cycling', 'Steady ride'], ['Strength', 'Legs and core support'],
    ['Swim', 'Relaxed laps'], ['Run', 'Short intervals']
  ],
  'Get flexible': [
    ['Yoga', 'Hips and hamstrings'], ['Pilates', 'Posture and core'], ['Yoga', 'Shoulders and back'],
    ['Walk', 'Walk plus stretching'], ['Yoga', 'Slow full body']
  ]
};

export const DAYSETS = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 4, 5] };

export const RESETQ = [
  ['high', 'Highlight · best moment this month'],
  ['grateful', 'Things I am grateful for'],
  ['lesson', 'Lessons, or what to improve'],
  ['focus', 'Main focus for next month']
];

export const RESETDEF = [
  'Tidy up phone gallery',
  'Check bills and budget',
  'Review goals',
  'Plan next month’s content'
].map((title, i) => ({ id: 'def' + i, title }));

export const MYHABITS = [
  ['Workout', { per: 5 }],
  ['Drink water', { per: 7, min: 8, unit: 'glasses', src: 'water' }],
  ['Sleep 7–8 hours', { per: 7, min: 7, unit: 'hours' }],
  ['Reading', { per: 7, min: 10, unit: 'minutes' }],
  ['Study a skill or language', { per: 3, unit: '' }],
  ['Meditate', { per: 7, min: 5, unit: 'minutes' }],
  ['Planning', { per: 7 }]
];

export const CATS = {
  out: ['Food & drink', 'Transport', 'Shopping', 'Bills', 'Health & fitness', 'Entertainment', 'Self care', 'Work', 'Other'],
  in: ['Salary', 'KOL freelance', 'Gift', 'Other']
};

export const SETUP_QUESTIONS = [
  ['name', 'What is your name?', 'Nickname'],
  ['word', 'One word for your 2027?', 'Word'],
  ['goals', 'Your 3 biggest goals?', 'Goal'],
  ['habits', '4 habits to check daily?', 'Habit']
];
