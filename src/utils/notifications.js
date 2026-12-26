import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// How notifications behave when app is open
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Ask user for permission
export async function requestPermission() {
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

// Cancel all existing so we don't duplicate
export async function cancelAll() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

// Schedule all daily reminders
export async function scheduleAllReminders(settings = {}) {
  await cancelAll();
  const granted = await requestPermission();
  if (!granted) return false;

  const {
    morningHour    = 8,
    morningMinute  = 0,
    eveningHour    = 20,
    eveningMinute  = 0,
    habitHour      = 12,
    habitMinute    = 0,
    weeklyDay      = 0, // 0 = Sunday
    weeklyHour     = 18,
    weeklyMinute   = 0,
    name           = 'Friend',
  } = settings;

  // 1. Morning check-in
  await Notifications.scheduleNotificationAsync({
    content: {
      title: `Good morning, ${name} ✦`,
      body: "Your habits are waiting. Let's make today count 🌅",
      sound: true,
    },
    trigger: {
      hour: morningHour,
      minute: morningMinute,
      repeats: true,
    },
  });

  // 2. Journal reminder (evening)
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'How was your day? 📝',
      body: "Take 2 minutes to write it down. Lumina is listening.",
      sound: true,
    },
    trigger: {
      hour: eveningHour,
      minute: eveningMinute,
      repeats: true,
    },
  });

  // 3. Midday habit nudge
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Habit check-in ✅",
      body: "You're halfway through the day — how are your habits going? 🔥",
      sound: true,
    },
    trigger: {
      hour: habitHour,
      minute: habitMinute,
      repeats: true,
    },
  });

  // 4. Weekly summary (Sunday evening)
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Your weekly review is ready 🌟",
      body: "Come see how far you've come this week. You might surprise yourself.",
      sound: true,
    },
    trigger: {
      weekday: weeklyDay + 1, // expo uses 1-7
      hour: weeklyHour,
      minute: weeklyMinute,
      repeats: true,
    },
  });

  return true;
}

// Streak at-risk notification (call this when app opens if no habits done by 9pm)
export async function scheduleStreakAlert(streakCount) {
  if (streakCount < 1) return;
  await Notifications.scheduleNotificationAsync({
    content: {
      title: `Your ${streakCount}-day streak is at risk! 🔥`,
      body: "Don't let it break tonight — just do one habit. That's all it takes.",
      sound: true,
    },
    trigger: {
      hour: 21,
      minute: 0,
      repeats: false, // one time tonight only
    },
  });
}

// Instant notification (for testing)
export async function sendTestNotification() {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Lumina is set up! 🎉",
      body: "Your daily reminders are now active. We've got your back.",
      sound: true,
    },
    trigger: { seconds: 3 },
  });
}
