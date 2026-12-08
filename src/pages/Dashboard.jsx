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
import Interactive3DOrb from '../components/Interactive3DOrb';
import TiltCard from '../components/TiltCard';
import MagneticButton from '../components/MagneticButton';
import Reveal from '../components/Reveal';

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
      {/* Interactive 3D Hero Section */}
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-[#161616] via-[#0B0B0B] to-[#050505] border border-zinc-800/90 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08),0_24px_60px_rgba(0,0,0,0.8)] p-6 sm:p-9">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6">
            <div className="lg:col-span-8 space-y-4 relative z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] backdrop-blur-md border border-zinc-800 text-zinc-300 text-xs font-medium">
                <Sparkles className="w-3.5 h-3.5 text-white" />
                Lario 2.0 — Improved English Learning Experience
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold text-white tracking-tight leading-[1.12]">
                Welcome back to your English Studio
              </h1>
              <p className="text-zinc-400 text-sm sm:text-base leading-relaxed max-w-2xl">
                Practice speaking with editable transcripts, get accurate grammar &amp; naturalness
                feedback, and master rules through structured lessons.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <MagneticButton
                  onClick={() => onNavigate('speaking')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-zinc-200 text-black font-medium text-sm shadow-[0_0_30px_rgba(255,255,255,0.18)] transition cursor-pointer"
                >
                  <Mic className="w-4 h-4" />
                  Start Speaking
                </MagneticButton>
                <MagneticButton
                  onClick={() => onNavigate('feedback')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-black/80 hover:bg-[#141414] text-white font-medium text-sm border border-zinc-700 hover:border-white/50 backdrop-blur-md transition cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-white" />
                  Smart Feedback
                </MagneticButton>
              </div>
            </div>

            {/* Interactive 3D Geodesic Orb */}
            <div className="lg:col-span-4 h-48 sm:h-56 lg:h-64 relative flex items-center justify-center">
              <Interactive3DOrb />
            </div>
          </div>
        </div>
      </Reveal>

      {/* Metrics Grid with 3D Tilt Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Reveal delay={60}>
          <TiltCard className="h-full rounded-2xl bg-[#0A0A0A] border border-zinc-800/90 hover:border-zinc-600 shadow-[0_8px_30px_rgba(0,0,0,0.4)] p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
              <span>Daily Learning Goal</span>
              <div className="w-8 h-8 rounded-lg bg-[#141414] border border-zinc-800 flex items-center justify-center">
                <Target className="w-4 h-4 text-white" />
              </div>
            </div>
            <div className="mt-4 flex items-baseline gap-2 tabular-nums">
              <span className="text-3xl font-semibold text-white tracking-tight">
                {dailyGoal.completedToday}
              </span>
              <span className="text-sm text-zinc-500">/ {dailyGoal.target} activities</span>
            </div>
            <div className="mt-3.5 h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-white transition-all duration-300"
                style={{ width: `${goalPercent}%` }}
              />
            </div>
          </TiltCard>
        </Reveal>

        <Reveal delay={120}>
          <TiltCard className="h-full rounded-2xl bg-[#0A0A0A] border border-zinc-800/90 hover:border-zinc-600 shadow-[0_8px_30px_rgba(0,0,0,0.4)] p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
              <span>Learning Streak</span>
              <div className="w-8 h-8 rounded-lg bg-[#141414] border border-zinc-800 flex items-center justify-center">
                <Flame className="w-4 h-4 text-white" />
              </div>
            </div>
            <div className="mt-4 flex items-baseline gap-2 tabular-nums">
              <span className="text-3xl font-semibold text-white tracking-tight">
                {streak.count}
              </span>
              <span className="text-sm text-zinc-500">
                {streak.count === 1 ? 'day' : 'days'}
              </span>
            </div>
            <p className="mt-2.5 text-xs text-zinc-500">
              {streak.count > 0 ? 'Keep practicing daily to maintain it.' : 'Complete an activity today to start.'}
            </p>
          </TiltCard>
        </Reveal>

        <Reveal delay={180}>
          <TiltCard className="h-full rounded-2xl bg-[#0A0A0A] border border-zinc-800/90 hover:border-zinc-600 shadow-[0_8px_30px_rgba(0,0,0,0.4)] p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
              <span>Practice Sessions</span>
              <div className="w-8 h-8 rounded-lg bg-[#141414] border border-zinc-800 flex items-center justify-center">
                <Clock className="w-4 h-4 text-white" />
              </div>
            </div>
            <div className="mt-4 flex items-baseline gap-2 tabular-nums">
              <span className="text-3xl font-semibold text-white tracking-tight">
                {sessions.length}
              </span>
              <span className="text-sm text-zinc-500">analyzed</span>
            </div>
            <p className="mt-2.5 text-xs text-zinc-500">
              Stored locally in your browser.
            </p>
          </TiltCard>
        </Reveal>

        <Reveal delay={240}>
          <TiltCard className="h-full rounded-2xl bg-[#0A0A0A] border border-zinc-800/90 hover:border-zinc-600 shadow-[0_8px_30px_rgba(0,0,0,0.4)] p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
              <span>Lessons &amp; Accuracy</span>
              <div className="w-8 h-8 rounded-lg bg-[#141414] border border-zinc-800 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4 text-white" />
              </div>
            </div>
            <div className="mt-4 flex items-baseline gap-2 tabular-nums">
              <span className="text-3xl font-semibold text-white tracking-tight">
                {completedLessons.length}
              </span>
              <span className="text-sm text-zinc-500">/ {LESSONS.length} lessons</span>
            </div>
            <p className="mt-2.5 text-xs text-zinc-500">
              {totalQuizzes > 0 ? `${accuracy}% quiz accuracy (${totalQuizzes} answered)` : 'No quiz answers yet'}
            </p>
          </TiltCard>
        </Reveal>
      </div>

      {/* Two-Column: Recent Feedback & Recommended Lessons */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Feedback */}
        <Reveal delay={120}>
          <div className="h-full rounded-2xl bg-[#0A0A0A] border border-zinc-800/90 p-6 flex flex-col">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-semibold text-white tracking-tight">Recent Feedback</h2>
              <button
                onClick={() => onNavigate('progress')}
                className="text-xs text-zinc-400 hover:text-white flex items-center gap-1 transition cursor-pointer"
              >
                View all <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {recentFeedback.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-10 px-4 rounded-xl bg-[#111111] border border-dashed border-zinc-800">
                <Sparkles className="w-6 h-6 text-zinc-500 mb-2.5" />
                <p className="text-sm text-white font-medium">No feedback sessions yet</p>
                <p className="text-xs text-zinc-400 mt-1 max-w-xs leading-relaxed">
                  Try Speaking Practice or Smart Feedback to analyze a sentence and see your history here.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentFeedback.map((item) => (
                  <TiltCard
                    key={item.id}
                    maxTilt={3}
                    className="p-4 rounded-xl bg-[#111111] border border-zinc-800/90 hover:border-zinc-600 space-y-2"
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
                    <p className="text-sm text-white font-medium line-clamp-1">
                      Better: &ldquo;{item.naturalAlternative}&rdquo;
                    </p>
                  </TiltCard>
                ))}
              </div>
            )}
          </div>
        </Reveal>

        {/* Recommended Lessons */}
        <Reveal delay={180}>
          <div className="h-full rounded-2xl bg-[#0A0A0A] border border-zinc-800/90 p-6 flex flex-col">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-semibold text-white tracking-tight">Recommended Lessons</h2>
              <button
                onClick={() => onNavigate('lessons')}
                className="text-xs text-zinc-400 hover:text-white flex items-center gap-1 transition cursor-pointer"
              >
                All lessons <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {(recommendedLessons.length > 0 ? recommendedLessons : LESSONS.slice(0, 3)).map(
                (lesson) => (
                  <TiltCard
                    key={lesson.id}
                    maxTilt={3}
                    onClick={() => onOpenLesson(lesson.id)}
                    className="w-full text-left p-4 rounded-xl bg-[#111111] hover:bg-[#171717] border border-zinc-800/90 hover:border-zinc-600 transition-all duration-150 flex items-center justify-between gap-4 cursor-pointer group"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-medium text-zinc-400 group-hover:text-zinc-200 transition">
                          {lesson.category}
                        </span>
                        <span className="text-[11px] text-zinc-600">• {lesson.duration}</span>
                      </div>
                      <div className="text-sm font-medium text-white">{lesson.title}</div>
                    </div>
                    <div className="w-8 h-8 rounded-lg bg-black border border-zinc-800 group-hover:border-zinc-600 flex items-center justify-center shrink-0 transition">
                      <BookOpen className="w-4 h-4 text-zinc-400 group-hover:text-white transition" />
                    </div>
                  </TiltCard>
                )
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
