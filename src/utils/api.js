const LUMINA_API_URL =
  "https://lumina-ai-api.honoremugisha54.workers.dev/api/ai";

async function callAI(task, payload) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);

  try {
    const response = await fetch(LUMINA_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ task, ...payload }),
      signal: controller.signal,
    });

    const data = await response.json();

    if (!response.ok) {
      console.warn("[Lumina AI] Request failed:", response.status);
      return null;
    }

    return typeof data.reply === "string" && data.reply.trim()
      ? data.reply.trim()
      : null;

  } catch (error) {
    console.warn(
      "[Lumina AI] Connection unavailable:",
      error.name === "AbortError" ? "Request timed out" : "Network error"
    );
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

// JOURNAL REFLECTION
export async function getJournalReflection(entryText, mood, tag) {
  return (
    await callAI("journal_reflection", {
      text: entryText,
      mood,
      tag,
    })
  ) || getOfflineJournalReply(mood);
}

// HABIT ADVICE
export async function getHabitAdvice(habitData) {
  return (
    await callAI("habit_advice", { habitData })
  ) || getOfflineHabitAdvice(habitData);
}

// GOAL ADVICE
export async function getGoalAdvice(goal, progress, daysLeft) {
  return (
    await callAI("goal_advice", {
      goal,
      progress,
      daysLeft,
    })
  ) || `You're at ${progress}% with ${daysLeft} days left — keep pushing! 💪`;
}

// COACH CONVERSATION
export async function getCoachReply(messages) {
  return (
    await callAI("coach_reply", { messages })
  ) || getOfflineCoachReply(messages);
}

// WEEKLY INSIGHT
export async function getWeeklyInsight(weekData) {
  return (
    await callAI("weekly_insight", { weekData })
  ) || getOfflineWeeklyInsight(weekData);
}

// DAILY LUMINA MESSAGE
export async function getDailyLuminaMessage(userData) {
  return await callAI("daily_message", { userData });
}

// ─── OFFLINE FALLBACKS ─────────────────────────────

let coachIndex = 0;

function getOfflineCoachReply(messages) {
  const userMessages = messages.filter(m => m.role === "user");
  const lastMsg = userMessages[userMessages.length - 1]?.content || "";
  const prevMsg = userMessages[userMessages.length - 2]?.content || "";
  const context = (prevMsg + " " + lastMsg).toLowerCase();

  if (context.includes("drug") || context.includes("quit") || context.includes("addict")) {
    const replies = [
      "Wanting to quit takes real courage — what made you decide NOW is the time to change? 💙",
      "The fact that you can see a better version of yourself is everything. What's your first step? 🌱",
    ];
    return replies[coachIndex++ % replies.length];
  }

  if (context.includes("normal") || context.includes("better life") || context.includes("different")) {
    const replies = [
      "That vision of a peaceful life — hold onto it 🌅 What would feel most different?",
      "What's the ONE thing standing between you and that life right now?",
    ];
    return replies[coachIndex++ % replies.length];
  }

  if (context.includes("stuck")) {
    const replies = [
      "Stuck usually means you're between who you were and who you're becoming 🌱 What does moving forward look like?",
      "What's the one thing you know you should do but keep avoiding?",
    ];
    return replies[coachIndex++ % replies.length];
  }

  if (context.includes("anxi") || context.includes("worried") || context.includes("scared")) {
    return "Name the real fear out loud. What's the specific thing you're most afraid of right now? 💙";
  }

  if (context.includes("sad") || context.includes("depress") || context.includes("cry") || context.includes("hurt")) {
    return "You don't have to be okay right now. What do you need most in this moment? 🤍";
  }

  if (context.includes("motivat") || context.includes("lazy") || context.includes("cant") || context.includes("can't")) {
    return "Motivation comes after starting, not before ⚡ What's the smallest first action you can take?";
  }

  if (context.includes("relationship") || context.includes("love") || context.includes("lonely") || context.includes("breakup")) {
    return "What kind of connection are you really craving right now? ❤️";
  }

  if (context.includes("money") || context.includes("job") || context.includes("career") || context.includes("work")) {
    return "What skill do you have right now that someone would pay for? 💰";
  }

  const generic = [
    "That's real — what's the feeling underneath what you just said? 💭",
    "Something in what you said matters. What do you think you should do about it?",
    "What would the bravest version of you do right now? 🦁",
    "What's one thing you could do in the next 24 hours to move this forward?",
  ];

  return generic[coachIndex++ % generic.length];
}

function getOfflineJournalReply(mood) {
  const replies = {
    amazing: "That energy is REAL 🌟 What made today feel this good?",
    happy: "Love seeing you here 😊 What's creating this happiness?",
    good: "Good is underrated — what small thing made today solid? 💛",
    meh: "Meh days are valid 💛 What would have made today better?",
    tired: "Your body may be asking for rest 😴 What would help you recharge?",
    anxious: "What specifically keeps coming back to your mind? 💙",
    sad: "You showed up and wrote this — that takes courage 🤍 What do you need most?",
    angry: "That frustration is real 😤 What's at the core of what's bothering you?",
    grateful: "What surprised you most about what you're grateful for? 🙏",
  };

  return replies[mood] ||
    "Real talk — glad you wrote this 💛 What's one thing you want to do differently tomorrow?";
}

function getOfflineHabitAdvice(habitData) {
  if (!habitData?.length) {
    return "Start with ONE habit for 7 days straight. One consistent habit beats ten random ones. You've got this! 💪";
  }

  const best = habitData.reduce((a, b) =>
    a.completionRate > b.completionRate ? a : b
  );

  const worst = habitData.reduce((a, b) =>
    a.completionRate < b.completionRate ? a : b
  );

  return `You're crushing "${best.name}" at ${best.completionRate}% 🔥 For "${worst.name}", stack it after something you already do daily. Small consistent action compounds into massive change. Keep going! 🌱`;
}

function getOfflineWeeklyInsight(weekData) {
  return `${weekData.streak} days in a row — that's you choosing yourself every single day 🔥 With ${weekData.journalCount} journal entries this week, you're building real self-awareness. Next week: pick your hardest habit and make it non-negotiable. 🌱`;
}
