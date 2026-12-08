import React from 'react';
import {
  CheckCircle2,
  XCircle,
  Flame,
  BookOpen,
  History,
  AlertCircle,
  Trash2,
} from 'lucide-react';
import { LESSONS } from '../data/lessons';

export default function MyProgress({ progress, onResetProgress }) {
  const { sessions, completedLessons, quizStats, mistakeCounts, streak } = progress;
  const totalQuizzes = quizStats.correct + quizStats.incorrect;
  const accuracy =
    totalQuizzes > 0 ? Math.round((quizStats.correct / totalQuizzes) * 100) : 0;

  const sortedMistakes = Object.entries(mistakeCounts).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-emerald-400 uppercase tracking-wider">
            Real LocalStorage Analytics
          </div>
          <h1 className="text-2xl font-bold text-white mt-1">My Progress</h1>
          <p className="text-sm text-slate-400 mt-1">
            All metrics reflect your actual practice sessions, lessons, and quiz answers.
          </p>
        </div>

        <button
          onClick={onResetProgress}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800/80 hover:bg-rose-500/15 text-slate-300 hover:text-rose-300 text-xs font-medium border border-slate-700/80 hover:border-rose-500/30 transition cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Reset Progress
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-[#0B1120] border border-slate-800/80 p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Completed Lessons</span>
            <BookOpen className="w-4 h-4 text-blue-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white">
            {completedLessons.length}{' '}
            <span className="text-sm font-normal text-slate-500">/ {LESSONS.length}</span>
          </div>
        </div>

        <div className="rounded-2xl bg-[#0B1120] border border-slate-800/80 p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Practice Sessions</span>
            <History className="w-4 h-4 text-violet-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white">{sessions.length}</div>
        </div>

        <div className="rounded-2xl bg-[#0B1120] border border-slate-800/80 p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Quiz Accuracy</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white">{accuracy}%</div>
          <div className="mt-1 text-xs text-slate-500 flex items-center gap-3">
            <span className="text-emerald-400">{quizStats.correct} correct</span>
            <span className="text-rose-400 flex items-center gap-1">
              <XCircle className="w-3 h-3" /> {quizStats.incorrect} wrong
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-[#0B1120] border border-slate-800/80 p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Learning Streak</span>
            <Flame className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white">
            {streak.count} <span className="text-sm font-normal text-slate-500">days</span>
          </div>
        </div>
      </div>

      {/* Frequently Identified Mistakes */}
      <div className="rounded-2xl bg-[#0B1120] border border-slate-800/80 p-6 space-y-4">
        <h2 className="text-base font-semibold text-white flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-amber-400" />
          Frequently Identified Mistake Categories
        </h2>

        {sortedMistakes.length === 0 ? (
          <p className="text-xs text-slate-500">
            No mistake patterns recorded yet. Analyze sentences in Smart Feedback to see your
            focus areas.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {sortedMistakes.map(([category, count]) => (
              <div
                key={category}
                className="p-3.5 rounded-xl bg-[#0F172A] border border-slate-800 flex items-center justify-between"
              >
                <span className="text-xs font-medium text-slate-200">{category}</span>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20">
                  {count}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Feedback History */}
      <div className="rounded-2xl bg-[#0B1120] border border-slate-800/80 p-6 space-y-4">
        <h2 className="text-base font-semibold text-white">Recent Feedback History</h2>

        {sessions.length === 0 ? (
          <p className="text-xs text-slate-500">
            Your analyzed sentences and improvements will appear here.
          </p>
        ) : (
          <div className="space-y-3">
            {sessions.map((s) => (
              <div
                key={s.id}
                className="p-4 rounded-xl bg-[#0F172A] border border-slate-800/80 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                  <span>{new Date(s.timestamp).toLocaleString()}</span>
                  <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                    {s.recommendedTopic}
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  <strong className="text-slate-300">Original:</strong> {s.originalSentence}
                </p>
                <p className="text-sm text-emerald-300">
                  <strong className="text-emerald-400">Improved:</strong> {s.naturalAlternative}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
