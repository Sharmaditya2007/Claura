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
import TiltCard from '../components/TiltCard';
import Reveal from '../components/Reveal';

export default function MyProgress({ progress, onResetProgress }) {
  const { sessions, completedLessons, quizStats, mistakeCounts, streak } = progress;
  const totalQuizzes = quizStats.correct + quizStats.incorrect;
  const accuracy =
    totalQuizzes > 0 ? Math.round((quizStats.correct / totalQuizzes) * 100) : 0;

  const sortedMistakes = Object.entries(mistakeCounts).sort((a, b) => b[1] - a[1]);

  return (
    <Reveal>
      <div className="space-y-6 max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
            Real LocalStorage Analytics
          </div>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em] bg-gradient-to-b from-white to-zinc-400 bg-clip-text text-transparent mt-1">
            My Progress
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            All metrics reflect your actual practice sessions, lessons, and quiz answers.
          </p>
        </div>

        <button
          onClick={onResetProgress}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-black hover:bg-[#111111] text-white text-xs font-medium border border-white/25 hover:border-white/50 transition cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Reset Progress
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <TiltCard className="rounded-2xl bg-white/[0.03] border border-white/[0.1] hover:border-white/25 p-5">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Completed Lessons</span>
            <BookOpen className="w-4 h-4 text-white" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white tabular-nums">
            {completedLessons.length}{' '}
            <span className="text-sm font-normal text-zinc-500">/ {LESSONS.length}</span>
          </div>
        </TiltCard>

        <TiltCard className="rounded-2xl bg-[#0A0A0A] border border-zinc-800 hover:border-zinc-600 p-5">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Practice Sessions</span>
            <History className="w-4 h-4 text-white" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white tabular-nums">{sessions.length}</div>
        </TiltCard>

        <TiltCard className="rounded-2xl bg-[#0A0A0A] border border-zinc-800 hover:border-zinc-600 p-5">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Quiz Accuracy</span>
            <CheckCircle2 className="w-4 h-4 text-white" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white tabular-nums">{accuracy}%</div>
          <div className="mt-1 text-xs text-zinc-500 flex items-center gap-3">
            <span className="text-zinc-200">{quizStats.correct} correct</span>
            <span className="text-zinc-400 flex items-center gap-1">
              <XCircle className="w-3 h-3" /> {quizStats.incorrect} wrong
            </span>
          </div>
        </TiltCard>

        <TiltCard className="rounded-2xl bg-[#0A0A0A] border border-zinc-800 hover:border-zinc-600 p-5">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Learning Streak</span>
            <Flame className="w-4 h-4 text-white" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white tabular-nums">
            {streak.count} <span className="text-sm font-normal text-zinc-500">days</span>
          </div>
        </TiltCard>
      </div>

      {/* Frequently Identified Mistakes */}
      <div className="rounded-2xl bg-[#0A0A0A] border border-zinc-800 p-6 space-y-4">
        <h2 className="text-base font-semibold text-white flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-white" />
          Frequently Identified Mistake Categories
        </h2>

        {sortedMistakes.length === 0 ? (
          <p className="text-xs text-zinc-500">
            No mistake patterns recorded yet. Analyze sentences in Smart Feedback to see your
            focus areas.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {sortedMistakes.map(([category, count]) => (
              <div
                key={category}
                className="p-3.5 rounded-xl bg-[#111111] border border-zinc-800 flex items-center justify-between"
              >
                <span className="text-xs font-medium text-zinc-200">{category}</span>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white text-black">
                  {count}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Feedback History */}
      <div className="rounded-2xl bg-[#0A0A0A] border border-zinc-800 p-6 space-y-4">
        <h2 className="text-base font-semibold text-white">Recent Feedback History</h2>

        {sessions.length === 0 ? (
          <p className="text-xs text-zinc-500">
            Your analyzed sentences and improvements will appear here.
          </p>
        ) : (
          <div className="space-y-3">
            {sessions.map((s) => (
              <div
                key={s.id}
                className="p-4 rounded-xl bg-[#111111] border border-zinc-800 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500">
                  <span>{new Date(s.timestamp).toLocaleString()}</span>
                  <span className="px-2 py-0.5 rounded-full bg-black border border-zinc-700 text-zinc-300">
                    {s.recommendedTopic}
                  </span>
                </div>
                <p className="text-xs text-zinc-400">
                  <strong className="text-zinc-200">Original:</strong> {s.originalSentence}
                </p>
                <p className="text-sm text-white">
                  <strong className="text-zinc-300">Improved:</strong> {s.naturalAlternative}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
    </Reveal>
  );
}
