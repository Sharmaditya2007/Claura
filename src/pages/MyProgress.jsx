import React from 'react';
import {
  CheckCircle2,
  XCircle,
  Flame,
  BookOpen,
  History,
  AlertCircle,
  Trash2,
  Compass,
  TrendingUp,
} from 'lucide-react';
import { LESSONS } from '../data/lessons';
import { getPersonalizedRecommendations } from '../utils/storage';
import TiltCard from '../components/TiltCard';
import Reveal from '../components/Reveal';

export default function MyProgress({ progress, onResetProgress, onLaunchExercise }) {
  const {
    sessions,
    completedLessons,
    quizStats,
    mistakeCounts,
    streak,
    exerciseAttempts = [],
    level,
  } = progress;

  const totalQuizzes = quizStats.correct + quizStats.incorrect;
  const accuracy =
    totalQuizzes > 0 ? Math.round((quizStats.correct / totalQuizzes) * 100) : 0;

  const sortedMistakes = Object.entries(mistakeCounts).sort((a, b) => b[1] - a[1]);
  const { recs, levelAdvice, skillAverages } = getPersonalizedRecommendations(progress);

  const scoredSkills = Object.entries(skillAverages).filter(([, v]) => v !== null);
  const sortedSkills = [...scoredSkills].sort((a, b) => b[1] - a[1]);
  const strongest = sortedSkills[0];
  const weakest = sortedSkills[sortedSkills.length - 1];

  return (
    <Reveal>
      <div className="space-y-6 max-w-5xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
              Skill-Wise Analytics &amp; Recommendations
            </div>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em] bg-gradient-to-b from-white to-zinc-400 bg-clip-text text-transparent mt-1">
              My Progress
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              All metrics reflect your actual exercise attempts, lessons, and quiz answers.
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

          <TiltCard className="rounded-2xl bg-white/[0.03] border border-white/[0.1] hover:border-white/25 p-5">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Exercise Attempts</span>
              <History className="w-4 h-4 text-white" />
            </div>
            <div className="mt-2 text-2xl font-bold text-white tabular-nums">
              {exerciseAttempts.length + sessions.length}
            </div>
            <div className="mt-1 text-xs text-zinc-500">Current level: {level}</div>
          </TiltCard>

          <TiltCard className="rounded-2xl bg-white/[0.03] border border-white/[0.1] hover:border-white/25 p-5">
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

          <TiltCard className="rounded-2xl bg-white/[0.03] border border-white/[0.1] hover:border-white/25 p-5">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Learning Streak</span>
              <Flame className="w-4 h-4 text-white" />
            </div>
            <div className="mt-2 text-2xl font-bold text-white tabular-nums">
              {streak.count} <span className="text-sm font-normal text-zinc-500">days</span>
            </div>
          </TiltCard>
        </div>

        {/* Skill-Wise Tracking Chart + Adaptive Level Guidance */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-3xl bg-[#0A0A0A] border border-zinc-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-white" />
                Skill-Wise Performance
              </h2>
              {strongest && weakest && (
                <span className="text-[11px] text-zinc-400">
                  Strongest: <strong className="text-white capitalize">{strongest[0]}</strong> •
                  Focus: <strong className="text-white capitalize">{weakest[0]}</strong>
                </span>
              )}
            </div>

            <div className="space-y-3">
              {Object.entries(skillAverages).map(([skill, val]) => (
                <div key={skill} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="capitalize text-zinc-300 font-medium">{skill}</span>
                    <span className="text-zinc-400 tabular-nums">
                      {val !== null ? `${val}%` : 'No data yet'}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-zinc-900 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-white transition-all duration-500"
                      style={{ width: `${val ?? 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 rounded-3xl bg-[#0A0A0A] border border-zinc-800 p-6 space-y-4">
            <h2 className="text-base font-semibold text-white flex items-center gap-2">
              <Compass className="w-4 h-4 text-white" />
              Adaptive Recommendations
            </h2>

            <div className="p-3.5 rounded-2xl bg-[#111111] border border-zinc-800 space-y-1">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                Difficulty Guidance ({level})
              </div>
              <p className="text-xs text-zinc-200 leading-relaxed">{levelAdvice.message}</p>
            </div>

            {recs.length === 0 ? (
              <p className="text-xs text-zinc-500">
                Complete exercises across Role Play, Rapid Fire, Say It Again, or Boundary Builder to unlock personalized weak-skill recommendations.
              </p>
            ) : (
              <div className="space-y-2.5">
                {recs.map((r) => (
                  <button
                    key={r.targetExercise}
                    onClick={() => onLaunchExercise(r.targetExercise)}
                    className="w-full text-left p-3.5 rounded-2xl bg-[#111111] hover:bg-zinc-900 border border-zinc-800 hover:border-white/30 transition cursor-pointer"
                  >
                    <div className="text-xs font-semibold text-white">{r.title} →</div>
                    <p className="text-[11px] text-zinc-400 mt-0.5">{r.reason}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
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

        {/* Recent Exercise Attempts & Feedback History */}
        <div className="rounded-2xl bg-[#0A0A0A] border border-zinc-800 p-6 space-y-4">
          <h2 className="text-base font-semibold text-white">Recent Exercise &amp; Feedback History</h2>

          {exerciseAttempts.length === 0 && sessions.length === 0 ? (
            <p className="text-xs text-zinc-500">
              Your exercise attempts and analyzed sentences will appear here.
            </p>
          ) : (
            <div className="space-y-3">
              {exerciseAttempts.slice(0, 8).map((a) => (
                <div
                  key={a.id}
                  className="p-4 rounded-xl bg-[#111111] border border-zinc-800 flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-sm font-medium text-white">
                      {a.exerciseName} <span className="text-xs text-zinc-500">• {a.level}</span>
                    </div>
                    <div className="text-xs text-zinc-400">{a.summary}</div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-white text-black text-xs font-semibold tabular-nums">
                    {a.score}%
                  </span>
                </div>
              ))}
              {sessions.slice(0, 5).map((s) => (
                <div
                  key={s.id}
                  className="p-4 rounded-xl bg-[#111111] border border-zinc-800 space-y-1.5"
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
