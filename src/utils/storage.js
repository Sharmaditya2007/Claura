const STORAGE_KEY = 'lario_2_progress_v1';

const DEFAULT_PROGRESS = {
  sessions: [],
  completedLessons: [],
  quizStats: {
    correct: 0,
    incorrect: 0,
  },
  mistakeCounts: {},
  streak: {
    count: 0,
    lastActiveDate: null,
  },
  dailyGoal: {
    target: 3,
    completedToday: 0,
    date: null,
  },
};

function getTodayString() {
  return new Date().toISOString().split('T')[0];
}

function getYesterdayString() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().split('T')[0];
}

export function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw);
    const today = getTodayString();

    const dailyGoal = parsed.dailyGoal || { target: 3, completedToday: 0, date: today };
    if (dailyGoal.date !== today) {
      dailyGoal.completedToday = 0;
      dailyGoal.date = today;
    }

    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      dailyGoal,
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

function updateStreakAndGoal(progress) {
  const today = getTodayString();
  const yesterday = getYesterdayString();
  const streak = { ...progress.streak };

  if (streak.lastActiveDate !== today) {
    if (streak.lastActiveDate === yesterday) {
      streak.count += 1;
    } else {
      streak.count = 1;
    }
    streak.lastActiveDate = today;
  }

  const dailyGoal = { ...progress.dailyGoal };
  if (dailyGoal.date !== today) {
    dailyGoal.completedToday = 1;
    dailyGoal.date = today;
  } else {
    dailyGoal.completedToday += 1;
  }

  return { streak, dailyGoal };
}

export function recordFeedbackSession(analysis) {
  const current = loadProgress();
  const { streak, dailyGoal } = updateStreakAndGoal(current);

  const mistakeCounts = { ...current.mistakeCounts };
  (analysis.mistakes || []).forEach((m) => {
    const cat = m.category || 'Grammar';
    mistakeCounts[cat] = (mistakeCounts[cat] || 0) + 1;
  });

  const newSession = {
    id: Date.now().toString(),
    timestamp: new Date().toISOString(),
    originalSentence: analysis.originalSentence,
    correctedSentence: analysis.correctedSentence,
    naturalAlternative: analysis.naturalAlternative,
    isCorrect: analysis.isCorrect,
    mistakeCount: (analysis.mistakes || []).length,
    recommendedTopic: analysis.recommendedTopic,
    mode: analysis.mode || 'ai',
  };

  const updated = {
    ...current,
    sessions: [newSession, ...current.sessions].slice(0, 50),
    mistakeCounts,
    streak,
    dailyGoal,
  };

  saveProgress(updated);
  return updated;
}

export function recordQuizAnswer(isCorrect) {
  const current = loadProgress();
  const updated = {
    ...current,
    quizStats: {
      correct: current.quizStats.correct + (isCorrect ? 1 : 0),
      incorrect: current.quizStats.incorrect + (isCorrect ? 0 : 1),
    },
  };
  saveProgress(updated);
  return updated;
}

export function markLessonCompleted(lessonId) {
  const current = loadProgress();
  if (current.completedLessons.includes(lessonId)) {
    return current;
  }
  const { streak, dailyGoal } = updateStreakAndGoal(current);
  const updated = {
    ...current,
    completedLessons: [...current.completedLessons, lessonId],
    streak,
    dailyGoal,
  };
  saveProgress(updated);
  return updated;
}

export function resetAllProgress() {
  localStorage.removeItem(STORAGE_KEY);
  return { ...DEFAULT_PROGRESS };
}
