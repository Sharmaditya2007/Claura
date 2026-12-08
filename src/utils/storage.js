const STORAGE_KEY = 'lario_2_progress_v1';

export const LEARNING_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

const DEFAULT_PROGRESS = {
  level: 'Beginner',
  sessions: [],
  completedLessons: [],
  quizStats: {
    correct: 0,
    incorrect: 0,
  },
  mistakeCounts: {},
  skillHistory: {
    fluency: [],
    vocabulary: [],
    grammar: [],
    relevance: [],
    clarity: [],
    expression: [],
  },
  exerciseAttempts: [],
  savedExpressions: [],
  rolePlaySessions: [],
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
      skillHistory: {
        ...DEFAULT_PROGRESS.skillHistory,
        ...(parsed.skillHistory || {}),
      },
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

export function setLearningLevel(level) {
  if (!LEARNING_LEVELS.includes(level)) return loadProgress();
  const current = loadProgress();
  const updated = { ...current, level };
  saveProgress(updated);
  return updated;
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

  const grammarScore = analysis.isCorrect ? 95 : Math.max(40, 85 - (analysis.mistakes?.length || 1) * 15);
  const expressionScore = analysis.isCorrect ? 90 : 62;
  const skillHistory = {
    ...current.skillHistory,
    grammar: [...current.skillHistory.grammar, grammarScore].slice(-20),
    expression: [...current.skillHistory.expression, expressionScore].slice(-20),
  };

  const updated = {
    ...current,
    sessions: [newSession, ...current.sessions].slice(0, 50),
    mistakeCounts,
    skillHistory,
    streak,
    dailyGoal,
  };

  saveProgress(updated);
  return updated;
}

export function recordExerciseAttempt({
  exerciseId,
  exerciseName,
  level,
  score,
  skills = {},
  summary = '',
}) {
  const current = loadProgress();
  const { streak, dailyGoal } = updateStreakAndGoal(current);

  const skillHistory = { ...current.skillHistory };
  Object.entries(skills).forEach(([key, val]) => {
    if (skillHistory[key] && typeof val === 'number') {
      skillHistory[key] = [...skillHistory[key], Math.max(0, Math.min(100, Math.round(val)))].slice(-20);
    }
  });

  const attempt = {
    id: Date.now().toString(),
    timestamp: new Date().toISOString(),
    exerciseId,
    exerciseName,
    level: level || current.level,
    score: Math.round(score),
    summary,
  };

  const updated = {
    ...current,
    exerciseAttempts: [attempt, ...current.exerciseAttempts].slice(0, 80),
    skillHistory,
    streak,
    dailyGoal,
  };

  saveProgress(updated);
  return updated;
}

export function saveRolePlaySession(session) {
  const current = loadProgress();
  const updated = {
    ...current,
    rolePlaySessions: [session, ...current.rolePlaySessions].slice(0, 25),
  };
  saveProgress(updated);
  return updated;
}

export function saveExpression({ original, improved, note = '', source = 'Exercise' }) {
  const current = loadProgress();
  const exists = current.savedExpressions.some(
    (e) => e.improved.toLowerCase() === improved.toLowerCase()
  );
  if (exists) return current;

  const entry = {
    id: Date.now().toString(),
    timestamp: new Date().toISOString(),
    original,
    improved,
    note,
    source,
  };
  const updated = {
    ...current,
    savedExpressions: [entry, ...current.savedExpressions].slice(0, 100),
  };
  saveProgress(updated);
  return updated;
}

export function removeSavedExpression(id) {
  const current = loadProgress();
  const updated = {
    ...current,
    savedExpressions: current.savedExpressions.filter((e) => e.id !== id),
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

export function getSkillAverages(progress) {
  const keys = ['fluency', 'vocabulary', 'grammar', 'relevance', 'clarity', 'expression'];
  const result = {};
  keys.forEach((k) => {
    const arr = progress.skillHistory?.[k] || [];
    result[k] = arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : null;
  });
  return result;
}

export function getPersonalizedRecommendations(progress) {
  const avgs = getSkillAverages(progress);
  const recs = [];

  if (avgs.relevance !== null && avgs.relevance < 72) {
    recs.push({
      targetExercise: 'rapid_fire',
      title: 'Practice Rapid Fire',
      reason: `Your Relevance average is ${avgs.relevance}%. Rapid Fire trains direct, on-topic 3-step answers.`,
    });
  }
  if (avgs.grammar !== null && avgs.grammar < 72) {
    recs.push({
      targetExercise: 'say_it_again',
      title: 'Practice Say It Again',
      reason: `Your Grammar & Sentence Formation average is ${avgs.grammar}%. Rephrasing strengthens structure.`,
    });
  }
  if (avgs.fluency !== null && avgs.fluency < 72) {
    recs.push({
      targetExercise: 'role_play',
      title: 'Practice Role Play',
      reason: `Your Fluency average is ${avgs.fluency}%. Multi-turn Role Play builds natural conversation flow.`,
    });
  }
  if (avgs.expression !== null && avgs.expression < 72) {
    recs.push({
      targetExercise: 'boundary_builder',
      title: 'Practice Boundary Builder',
      reason: `Your Expression average is ${avgs.expression}%. Boundary Builder builds assertive, respectful phrasing.`,
    });
  }

  // Automatic difficulty adjustment across multiple attempts (minimum 3 attempts at current level)
  const recentAtLevel = (progress.exerciseAttempts || [])
    .filter((a) => a.level === progress.level)
    .slice(0, 5);

  let levelAdvice = {
    action: 'maintain',
    message: `Complete at least 3 exercises at ${progress.level} level to unlock adaptive difficulty guidance.`,
    suggestedLevel: progress.level,
  };

  if (recentAtLevel.length >= 3) {
    const avg = recentAtLevel.reduce((s, a) => s + a.score, 0) / recentAtLevel.length;
    if (avg >= 82 && progress.level !== 'Advanced') {
      const next = progress.level === 'Beginner' ? 'Intermediate' : 'Advanced';
      levelAdvice = {
        action: 'upgrade',
        message: `Strong consistency (${Math.round(avg)}% avg across ${recentAtLevel.length} attempts). Ready to advance to ${next}!`,
        suggestedLevel: next,
      };
    } else if (avg < 55 && progress.level !== 'Beginner') {
      const prev = progress.level === 'Advanced' ? 'Intermediate' : 'Beginner';
      levelAdvice = {
        action: 'simplify',
        message: `Recent average is ${Math.round(avg)}%. Stepping down to ${prev} with guided hints can build confidence.`,
        suggestedLevel: prev,
      };
    } else {
      levelAdvice = {
        action: 'maintain',
        message: `Steady progress (${Math.round(avg)}% avg across ${recentAtLevel.length} attempts). Keep practicing at ${progress.level}.`,
        suggestedLevel: progress.level,
      };
    }
  }

  return { recs, levelAdvice, skillAverages: avgs };
}

export function resetAllProgress() {
  localStorage.removeItem(STORAGE_KEY);
  return { ...DEFAULT_PROGRESS };
}
