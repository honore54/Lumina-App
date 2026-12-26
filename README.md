# ✦ LUMINA — AI Life Coach App
## Your React Native + Expo Production App

---

## 🚀 Quick Setup (10 minutes)

### 1. Prerequisites
- Node.js 18+ installed → https://nodejs.org
- Expo CLI: `npm install -g expo-cli`
- EAS CLI (for publishing): `npm install -g eas-cli`

### 2. Install & Run
```bash
# Navigate to app folder
cd lumina-app

# Install all dependencies
npm install

# Start the dev server
expo start

# Scan QR code with Expo Go app on your phone
```

### 3. Add Your API Key
Open `src/utils/api.js` and replace:
```javascript
const ANTHROPIC_API_KEY = 'YOUR_API_KEY_HERE';
```
Get your key at → https://console.anthropic.com

---

## 📱 What's Built

### 5 Full Screens:
| Screen | Features |
|--------|---------|
| **Home** | Personalized greeting, daily quote, stats, mood check-in, quick actions |
| **Journal** | Friendly AI prompts, mood tags, AI reflection, entry history |
| **Habits** | 100+ preset habits, custom creation, daily tracking, AI advice, weekly dots |
| **Coach** | Real-time AI life coaching chat, conversation history |
| **Insights** | Habit completion charts, mood breakdown, life balance score, AI weekly summary |

### Habit System Features:
- ✅ **10 categories**: Health, Mind, Fitness, Nutrition, Sleep, Career, Finance, Relationships, Creativity, Personal
- ✅ **100+ preset habits** with icons and targets
- ✅ **Custom habit creation** with icon picker, category, tracking type
- ✅ **3 tracking types**: Yes/No, Count (e.g. 8 glasses), Duration (e.g. 30 min)
- ✅ **Weekly dots** showing last 7 days performance per habit
- ✅ **Streak tracking** per habit
- ✅ **AI advice** based on actual performance data
- ✅ **Full persistence** with AsyncStorage

### Journal Features:
- ✅ **Daily rotating prompts** (12 friendly, conversational prompts)
- ✅ **Quick starters** ("I'm grateful for...", "Today I felt...", etc.)
- ✅ **9 moods** with emoji (Amazing, Happy, Good, Meh, Tired, Anxious, Sad, Frustrated, Grateful)
- ✅ **8 tags** (Reflection, Gratitude, Goals, Challenge, Win, Love, Learning, Venting)
- ✅ **Real AI reflection** using Claude — responds like a warm friend, not a therapist
- ✅ **Entry history** with expandable AI replies

---

## 📦 Publishing to Google Play Store

### Step 1: Set up EAS
```bash
eas login
eas build:configure
```

### Step 2: Build Android APK/AAB
```bash
# Build for Play Store (AAB format)
eas build --platform android --profile production
```

### Step 3: Submit to Play Store
```bash
eas submit --platform android
```

### Or manual upload:
1. Go to https://play.google.com/console
2. Create new app → "Lumina — AI Life Coach"
3. Upload the .aab file from EAS build
4. Fill in: description, screenshots, category (Health & Fitness)
5. Set pricing: Free (monetize via in-app purchase for Pro)

---

## 💰 Monetization Plan

### Freemium Model:
| Feature | Free | Pro ($4.99/month) |
|---------|------|-------------------|
| Journals | 5/month | Unlimited |
| Habits | Up to 5 | Unlimited |
| AI Reflections | 3/day | Unlimited |
| AI Coach | 10 messages/day | Unlimited |
| Insights | Basic | Advanced |
| AI Weekly Insight | ✗ | ✓ |

### Implementation:
- Use `expo-in-app-purchases` for subscriptions
- RevenueCat (revenuecat.com) makes subscription management easy
- Google Play manages the payment

---

## 🎨 Customizing

### Change colors → `src/theme.js`
### Add habits → `src/data/habits.js` (add to PRESET_HABITS)
### Change AI personality → `src/utils/api.js` (edit system prompts)
### Add screens → `App.js` (add to Tab.Navigator)

---

## 📁 Project Structure
```
lumina-app/
├── App.js                    ← Navigation & tabs
├── app.json                  ← Expo config (app name, icon, etc.)
├── package.json              ← Dependencies
├── src/
│   ├── theme.js              ← Colors, fonts, spacing
│   ├── screens/
│   │   ├── HomeScreen.js     ← Dashboard
│   │   ├── JournalScreen.js  ← AI Journal
│   │   ├── HabitsScreen.js   ← Full habit manager
│   │   ├── CoachScreen.js    ← AI chat
│   │   └── InsightsScreen.js ← Charts & progress
│   ├── data/
│   │   └── habits.js         ← 100+ habits, prompts, moods
│   └── utils/
│       ├── api.js            ← All Anthropic API calls
│       └── storage.js        ← AsyncStorage helpers
```

---

## 🔑 Need Help?
- Expo docs: https://docs.expo.dev
- React Navigation: https://reactnavigation.org
- Anthropic API: https://docs.anthropic.com
- Play Console: https://play.google.com/console

**You've got this. Lumina is ready to change lives. 🚀**
