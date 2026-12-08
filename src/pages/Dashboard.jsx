import React from 'react';
import {
  Flame,
  Target,
  Mic,
  Sparkles,
  BookOpen,
  ArrowRight,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { LESSONS } from '../data/lessons';

export default function Dashboard({ progress, onNavigate, onOpenLesson }) {
  const { streak, dailyGoal, sessions, completedLessons, quizStats } = progress;
  const goalPercent = Math.min(
    100,
    Math.round((dailyGoal.completedToday / dailyGoal.target) * 100)
  );
  const recentFeedback = sessions.slice(0, 3);
  const recommendedLessons = LESSONS.filter(
    (l) => !completedLessons.includes(l.id)
  ).slice(0, 3);

  const totalQuizzes = quizStats.correct + quizStats.incorrect;
  const accuracy =
    totalQuizzes > 0 ? Math.round((quizStats.correct / totalQuizzes) * 100) : 0;

  return (
    <div className="space-y-8">
      {/* Hero Welcome */}
      <div className="rounded-2xl bg-[#0A0A0A] border border-zinc-800 p-6 sm:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#111111] border border-zinc-800 text-zinc-300 text-xs font-medium">
            <Sparkles className="w-3.5 h-3.5 text-white" />
            Lario 2.0 — Improved English Learning Experience
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Welcome back to your English Studio
          </h1>
          <p className="text-zinc-400 text-sm sm:text-base leading-relaxed">
            Practice speaking with editable transcripts, get accurate grammar &amp; naturalness
            feedback, and master rules through structured lessons.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 shrink-0">
          <button
            onClick={() => onNavigate('speaking')}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-zinc-200 text-black font-medium text-sm transition cursor-pointer"
          >
            <Mic className="w-4 h-4" />
            Start Speaking
          </button>
          <button
            onClick={() => onNavigate('feedback')}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-black hover:bg-[#111111] text-white font-medium text-sm border border-white/25 hover:border-white/50 transition cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-white" />
            Smart Feedback
          </button>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-[#0A0A0A] border border-zinc-800 p-5">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
            <span>Daily Learning Goal</span>
            <Target className="w-4 h-4 text-white" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-white">{dailyGoal.completedToday}</span>
            <span className="text-sm text-zinc-400">/ {dailyGoal.target} activities</span>
          </div>
          <div className="mt-3 h-2 w-full rounded-full bg-zinc-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-white transition-all duration-300"
              style={{ width: `${goalPercent}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl bg-[#0A0A0A] border border-zinc-800 p-5">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
            <span>Learning Streak</span>
            <Flame className="w-4 h-4 text-white" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-white">{streak.count}</span>
            <span className="text-sm text-zinc-400">
              {streak.count === 1 ? 'day' : 'days'}
            </span>
          </div>
          <p className="mt-2 text-xs text-zinc-500">
            {streak.count > 0 ? 'Keep practicing daily to maintain it.' : 'Complete an activity today to start.'}
          </p>
        </div>

        <div className="rounded-2xl bg-[#0A0A0A] border border-zinc-800 p-5">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
            <span>Practice Sessions</span>
            <Clock className="w-4 h-4 text-white" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-white">{sessions.length}</span>
            <span className="text-sm text-zinc-400">analyzed</span>
          </div>
          <p className="mt-2 text-xs text-zinc-500">
            Stored locally in your browser.
          </p>
        </div>

        <div className="rounded-2xl bg-[#0A0A0A] border border-zinc-800 p-5">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
            <span>Lessons &amp; Accuracy</span>
            <CheckCircle2 className="w-4 h-4 text-white" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-white">{completedLessons.length}</span>
            <span className="text-sm text-zinc-400">/ {LESSONS.length} lessons</span>
          </div>
          <p className="mt-2 text-xs text-zinc-500">
            {totalQuizzes > 0 ? `${accuracy}% quiz accuracy (${totalQuizzes} answered)` : 'No quiz answers yet'}
          </p>
        </div>
      </div>

      {/* Two-Column: Recent Feedback & Recommended Lessons */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Feedback */}
        <div className="rounded-2xl bg-[#0A0A0A] border border-zinc-800 p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-white">Recent Feedback</h2>
            <button
              onClick={() => onNavigate('progress')}
              className="text-xs text-zinc-300 hover:text-white flex items-center gap-1 transition cursor-pointer"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentFeedback.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-8 px-4 rounded-xl bg-[#111111] border border-dashed border-zinc-800">
              <Sparkles className="w-6 h-6 text-zinc-500 mb-2" />
              <p className="text-sm text-white font-medium">No feedback sessions yet</p>
              <p className="text-xs text-zinc-400 mt-1 max-w-xs">
                Try Speaking Practice or Smart Feedback to analyze a sentence and see your history here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentFeedback.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-xl bg-[#111111] border border-zinc-800 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${
                        item.isCorrect
                          ? 'bg-white text-black border-white'
                          : 'bg-black text-zinc-200 border-zinc-700'
                      }`}
                    >
                      {item.isCorrect ? 'Accurate' : `${item.mistakeCount} issue(s) found`}
                    </span>
                    <span className="text-[11px] text-zinc-500">{item.recommendedTopic}</span>
                  </div>
                  <p className="text-xs text-zinc-400 line-clamp-1">
                    Original: &ldquo;{item.originalSentence}&rdquo;
                  </p>
                  <p className="text-sm text-white line-clamp-1">
                    Better: &ldquo;{item.naturalAlternative}&rdquo;
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recommended Lessons */}
        <div className="rounded-2xl bg-[#0A0A0A] border border-zinc-800 p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-white">Recommended Lessons</h2>
            <button
              onClick={() => onNavigate('lessons')}
              className="text-xs text-zinc-300 hover:text-white flex items-center gap-1 transition cursor-pointer"
            >
              All lessons <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {(recommendedLessons.length > 0 ? recommendedLessons : LESSONS.slice(0, 3)).map(
              (lesson) => (
                <button
                  key={lesson.id}
                  onClick={() => onOpenLesson(lesson.id)}
                  className="w-full text-left p-4 rounded-xl bg-[#111111] hover:bg-zinc-900 border border-zinc-800 hover:border-white/30 transition flex items-center justify-between gap-4 cursor-pointer"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-medium text-zinc-300">
                        {lesson.category}
                      </span>
                      <span className="text-[11px] text-zinc-500">• {lesson.duration}</span>
                    </div>
                    <div className="text-sm font-medium text-white">{lesson.title}</div>
                  </div>
                  <BookOpen className="w-4 h-4 text-zinc-400 shrink-0" />
                </button>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
