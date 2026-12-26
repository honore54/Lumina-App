// src/data/habits.js — Complete Habit & Goal Library

export const HABIT_CATEGORIES = [
  { id: 'health',        label: 'Health & Body',    icon: '💪', color: '#5cb87a' },
  { id: 'mind',          label: 'Mind & Soul',       icon: '🧘', color: '#9b8ff5' },
  { id: 'fitness',       label: 'Fitness & Sport',   icon: '🏃', color: '#fd79a8' },
  { id: 'nutrition',     label: 'Nutrition',          icon: '🥗', color: '#55efc4' },
  { id: 'sleep',         label: 'Sleep & Rest',       icon: '😴', color: '#a29bfe' },
  { id: 'career',        label: 'Career & Learning', icon: '🎯', color: '#4faee8' },
  { id: 'finance',       label: 'Finance',            icon: '💰', color: '#f2c94c' },
  { id: 'relationships', label: 'Relationships',      icon: '❤️',  color: '#e8708a' },
  { id: 'creativity',    label: 'Creativity',         icon: '🎨', color: '#ff9f43' },
  { id: 'personal',      label: 'Personal Growth',   icon: '🌱', color: '#ffeaa7' },
];

// Create a color map for easy lookup
export const CATEGORY_COLORS = HABIT_CATEGORIES.reduce((acc, cat) => {
  acc[cat.id] = cat.color;
  return acc;
}, {});

// Habit types:
//  boolean  → simple yes/no completion
//  count    → complete N times (e.g. 8 glasses of water)
//  duration → do for N minutes

export const PRESET_HABITS = {
  health: [
    { name: 'Drink 8 glasses of water',   icon: '💧', type: 'count',    target: 8,    unit: 'glasses' },
    { name: 'Take vitamins / supplements', icon: '💊', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Cold shower',                 icon: '🚿', type: 'boolean',  target: 1,    unit: '' },
    { name: 'No alcohol today',            icon: '🚫', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Brush teeth twice',           icon: '🦷', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Stretch for 10 minutes',      icon: '🤸', type: 'duration', target: 10,   unit: 'min' },
    { name: 'No smoking',                  icon: '🚭', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Good posture check',          icon: '🧍', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Drink herbal tea',            icon: '🍵', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Foam roll or massage',        icon: '🎾', type: 'duration', target: 10,   unit: 'min' },
    { name: 'Sunlight / go outside',       icon: '☀️', type: 'duration', target: 15,   unit: 'min' },
    { name: 'Wash face morning & night',   icon: '🌊', type: 'boolean',  target: 1,    unit: '' },
  ],
  mind: [
    { name: 'Morning meditation',          icon: '🧘', type: 'duration', target: 10,   unit: 'min' },
    { name: 'Write 3 gratitudes',          icon: '🙏', type: 'count',    target: 3,    unit: 'things' },
    { name: 'Breathing exercises',         icon: '🌬️', type: 'duration', target: 5,    unit: 'min' },
    { name: 'Daily affirmations',          icon: '💬', type: 'boolean',  target: 1,    unit: '' },
    { name: 'No phone first 30 min',       icon: '📵', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Mindful eating (no screens)', icon: '🍽️', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Evening reflection',          icon: '🌙', type: 'duration', target: 5,    unit: 'min' },
    { name: 'Pray or connect spiritually', icon: '✨', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Read spiritual / wisdom text',icon: '📖', type: 'duration', target: 15,   unit: 'min' },
    { name: 'Digital detox hour',          icon: '🔕', type: 'duration', target: 60,   unit: 'min' },
    { name: 'Practice forgiveness',        icon: '🕊️', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Visualize your goals',        icon: '🌅', type: 'duration', target: 5,    unit: 'min' },
  ],
  fitness: [
    { name: 'Full workout session',        icon: '🏋️', type: 'duration', target: 45,   unit: 'min' },
    { name: '10,000 steps today',          icon: '👟', type: 'count',    target: 10000, unit: 'steps' },
    { name: 'Morning run or jog',          icon: '🏃', type: 'duration', target: 20,   unit: 'min' },
    { name: 'Yoga session',                icon: '🧘', type: 'duration', target: 20,   unit: 'min' },
    { name: 'Push-ups',                    icon: '💪', type: 'count',    target: 30,   unit: 'reps' },
    { name: 'Squats',                      icon: '🦵', type: 'count',    target: 50,   unit: 'reps' },
    { name: 'Cycling',                     icon: '🚴', type: 'duration', target: 30,   unit: 'min' },
    { name: 'Swimming',                    icon: '🏊', type: 'duration', target: 30,   unit: 'min' },
    { name: 'Jump rope',                   icon: '🪢', type: 'count',    target: 200,  unit: 'jumps' },
    { name: 'Strength training',           icon: '🏋️', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Walk after dinner',           icon: '🌆', type: 'duration', target: 15,   unit: 'min' },
    { name: 'Stretch after workout',       icon: '🤸', type: 'boolean',  target: 1,    unit: '' },
  ],
  nutrition: [
    { name: 'Eat a healthy breakfast',     icon: '🍳', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Eat 5 fruits & vegetables',   icon: '🥦', type: 'count',    target: 5,    unit: 'servings' },
    { name: 'No fast food today',          icon: '🍔', type: 'boolean',  target: 1,    unit: '' },
    { name: 'No sugar today',              icon: '🍬', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Intermittent fasting',        icon: '⏱️', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Cook a meal at home',         icon: '🍳', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Eat slowly, no distractions', icon: '🧘', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Take probiotics',             icon: '💊', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Meal prep done',              icon: '📦', type: 'boolean',  target: 1,    unit: '' },
    { name: 'No snacking after 8pm',       icon: '🌙', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Eat protein with every meal', icon: '🥩', type: 'boolean',  target: 1,    unit: '' },
    { name: 'No caffeine after 2pm',       icon: '☕', type: 'boolean',  target: 1,    unit: '' },
  ],
  sleep: [
    { name: 'Sleep 7-8 hours',             icon: '😴', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Bed by 10:30pm',              icon: '🌙', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Wake up at target time',      icon: '⏰', type: 'boolean',  target: 1,    unit: '' },
    { name: 'No screens 1hr before bed',   icon: '📵', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Evening wind-down routine',   icon: '🛁', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Dark, cool room for sleep',   icon: '🌑', type: 'boolean',  target: 1,    unit: '' },
    { name: 'No alarm snoozing',           icon: '⏰', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Consistent sleep schedule',   icon: '📅', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Read (not scroll) in bed',    icon: '📚', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Write a to-do for tomorrow',  icon: '📝', type: 'boolean',  target: 1,    unit: '' },
  ],
  career: [
    { name: 'Deep work session',           icon: '🎯', type: 'duration', target: 90,   unit: 'min' },
    { name: 'Learn something new',         icon: '🧠', type: 'duration', target: 30,   unit: 'min' },
    { name: 'Review goals & priorities',   icon: '📋', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Reach out / network',         icon: '🤝', type: 'boolean',  target: 1,    unit: '' },
    { name: 'No social media at work',     icon: '📱', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Plan tomorrow\'s 3 tasks',    icon: '📅', type: 'count',    target: 3,    unit: 'tasks' },
    { name: 'Complete online lesson',      icon: '💻', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Practice a skill',            icon: '⚡', type: 'duration', target: 20,   unit: 'min' },
    { name: 'Read an industry article',    icon: '📰', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Clear email inbox',           icon: '📧', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Work on side project',        icon: '🚀', type: 'duration', target: 30,   unit: 'min' },
    { name: 'Ask for feedback',            icon: '💬', type: 'boolean',  target: 1,    unit: '' },
  ],
  finance: [
    { name: 'Track all expenses',          icon: '💰', type: 'boolean',  target: 1,    unit: '' },
    { name: 'No impulse purchase',         icon: '🛍️', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Transfer to savings',         icon: '🏦', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Review budget',               icon: '📊', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Cook instead of eating out',  icon: '🍳', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Read about finance 15 min',   icon: '📚', type: 'duration', target: 15,   unit: 'min' },
    { name: 'Check investment portfolio',  icon: '📈', type: 'boolean',  target: 1,    unit: '' },
    { name: 'No unnecessary subscriptions',icon: '✂️', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Apply 24-hour rule before buy',icon: '⏳', type: 'boolean', target: 1,    unit: '' },
    { name: 'Set a financial goal today',  icon: '🎯', type: 'boolean',  target: 1,    unit: '' },
  ],
  relationships: [
    { name: 'Call or text a loved one',    icon: '📞', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Express gratitude to someone',icon: '💌', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Quality time with family',    icon: '👨‍👩‍👧', type: 'duration', target: 30, unit: 'min' },
    { name: 'Random act of kindness',      icon: '🌟', type: 'boolean',  target: 1,    unit: '' },
    { name: 'No gossip or negativity',     icon: '🤐', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Listen fully (no phone)',     icon: '👂', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Compliment someone sincerely',icon: '😊', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Check in with a friend',      icon: '💬', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Write a thoughtful message',  icon: '💌', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Spend time with no phone',    icon: '🤝', type: 'duration', target: 60,   unit: 'min' },
  ],
  creativity: [
    { name: 'Draw or sketch',             icon: '✏️', type: 'duration', target: 15,   unit: 'min' },
    { name: 'Write creatively',            icon: '📝', type: 'duration', target: 20,   unit: 'min' },
    { name: 'Play or practice music',      icon: '🎵', type: 'duration', target: 20,   unit: 'min' },
    { name: 'Photography walk',            icon: '📷', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Cook a new recipe',           icon: '🍳', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Learn a creative skill',      icon: '🎨', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Brain dump 10 ideas',         icon: '💡', type: 'count',    target: 10,   unit: 'ideas' },
    { name: 'Read a novel or story',       icon: '📚', type: 'duration', target: 20,   unit: 'min' },
    { name: 'Watch an inspiring film',     icon: '🎬', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Dance or move freely',        icon: '💃', type: 'duration', target: 10,   unit: 'min' },
  ],
  personal: [
    { name: 'Read for 30 minutes',         icon: '📚', type: 'duration', target: 30,   unit: 'min' },
    { name: 'Morning pages (3 pages)',      icon: '📝', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Learn a language (10 min)',   icon: '🌍', type: 'duration', target: 10,   unit: 'min' },
    { name: 'Review personal goals',       icon: '🎯', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Declutter or organize',       icon: '🗂️', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Help someone today',          icon: '🤝', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Do one thing that scares you',icon: '🦁', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Practice self-compassion',    icon: '💕', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Spend time in nature',        icon: '🌳', type: 'duration', target: 20,   unit: 'min' },
    { name: 'Listen to a podcast',         icon: '🎧', type: 'duration', target: 30,   unit: 'min' },
    { name: 'Review life vision',          icon: '🔭', type: 'boolean',  target: 1,    unit: '' },
    { name: 'Celebrate a small win',       icon: '🏆', type: 'boolean',  target: 1,    unit: '' },
  ],
};

// Friendly journal prompts — rotate daily
export const JOURNAL_PROMPTS = [
  "Hey! Talk to me — how's your day actually going? 😊",
  "Okay, real talk — what's been on your mind lately? 💭",
  "What's one thing that happened today you want to remember?",
  "Tell me about a moment today that surprised you 👀",
  "What are you feeling right now? No filter needed 💛",
  "What's something you're proud of today, even if it's tiny?",
  "If today was a movie, what genre would it be? 🎬",
  "What's one thing bothering you? Get it out — I'm listening 🤍",
  "Hey you. How are you REALLY doing? 🌟",
  "What do you want to be different tomorrow?",
  "Something or someone you're grateful for today? 🙏",
  "What's the bravest thing you did today?",
];

// Quick journal starters
export const JOURNAL_STARTERS = [
  { label: "I'm grateful for...",    emoji: "🙏", text: "Today I'm grateful for " },
  { label: "Today I felt...",         emoji: "💭", text: "Today I felt " },
  { label: "I'm proud that...",       emoji: "🏆", text: "I'm proud that " },
  { label: "I'm worried about...",    emoji: "💙", text: "Something on my mind is " },
  { label: "I want to remember...",   emoji: "⭐", text: "I want to remember that " },
  { label: "Something I learned...", emoji: "💡", text: "Something I learned today: " },
];

// Mood options
export const MOODS = [
  { key: 'amazing',  label: 'Amazing',  emoji: '🌟', color: '#f2c94c' },
  { key: 'happy',    label: 'Happy',    emoji: '😄', color: '#5cb87a' },
  { key: 'good',     label: 'Good',     emoji: '😊', color: '#4faee8' },
  { key: 'meh',      label: 'Meh',      emoji: '😐', color: '#9994a8' },
  { key: 'tired',    label: 'Tired',    emoji: '😴', color: '#a29bfe' },
  { key: 'anxious',  label: 'Anxious',  emoji: '😰', color: '#ff9f43' },
  { key: 'sad',      label: 'Sad',      emoji: '😔', color: '#4faee8' },
  { key: 'angry',    label: 'Frustrated',emoji: '😤', color: '#e8708a' },
  { key: 'grateful', label: 'Grateful', emoji: '🙏', color: '#55efc4' },
];

// Achievement badges
export const ACHIEVEMENTS = [
  { id: 'first_habit',  title: 'First Step',       desc: 'Added your first habit',         icon: '🌱', threshold: 1 },
  { id: 'streak_7',     title: 'Week Warrior',      desc: '7-day streak achieved',           icon: '🔥', threshold: 7 },
  { id: 'streak_30',    title: 'Monthly Master',    desc: '30-day streak achieved',          icon: '🏆', threshold: 30 },
  { id: 'journals_10',  title: 'Deep Thinker',      desc: 'Wrote 10 journal entries',        icon: '📝', threshold: 10 },
  { id: 'perfect_week', title: 'Perfect Week',      desc: 'All habits done 7 days in a row', icon: '⭐', threshold: 7 },
  { id: 'habits_5',     title: 'Habit Stack',       desc: 'Added 5 habits',                  icon: '💪', threshold: 5 },
];
