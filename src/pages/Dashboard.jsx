import React, { Suspense, lazy } from 'react';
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
import TiltCard from '../components/TiltCard';
import MagneticButton from '../components/MagneticButton';
import Reveal from '../components/Reveal';
import WordReveal from '../components/WordReveal';

const ChromeSculpture3D = lazy(() => import('../components/ChromeSculpture3D'));

export default function Dashboard({ progress, onNavigate, onOpenLesson }) {
  const { streak, dailyGoal, sessions, completedLessons, quizStats, level, exerciseAttempts = [] } = progress;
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
    <div className="space-y-12">
      {/* Full-Bleed Spatial 3D Hero Stage */}
      <Reveal>
        <div className="relative rounded-3xl bg-gradient-to-b from-[#0E0E0E] via-[#050505] to-black border border-white/[0.12] border-t-white/25 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.14),0_40px_120px_rgba(0,0,0,0.95)] p-7 sm:p-10 lg:p-12 min-h-[70vh] flex items-center overflow-hidden">
          {/* 3D Perspective Grid Floor */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-56 opacity-25"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.12) 1px, transparent 1px)',
              backgroundSize: '48px 48px',
              transform: 'perspective(500px) rotateX(68deg) scale(1.4)',
              transformOrigin: 'bottom center',
              maskImage: 'linear-gradient(to top, rgba(0,0,0,1), transparent)',
              WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,1), transparent)',
            }}
          />

          {/* Studio Volumetric Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 right-10 w-[460px] h-[460px] rounded-full bg-white/[0.05] blur-3xl"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 w-full relative z-10">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.05] backdrop-blur-xl border border-white/[0.14] text-[#BFC3C8] text-xs font-medium tracking-wide">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                Clario — AI Communication Studio
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-semibold tracking-[-0.035em] leading-[1.04] text-white">
                <WordReveal text="Welcome back to your English Studio" />
              </h1>

              <p className="text-[#BFC3C8]/80 text-sm sm:text-base lg:text-[17px] leading-relaxed max-w-xl">
                Practice speaking with editable transcripts, get accurate grammar &amp; naturalness
                feedback, and master rules through structured lessons.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <MagneticButton
                  onClick={() => onNavigate('exercises')}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white hover:bg-zinc-200 text-black font-medium text-sm shadow-[0_0_40px_rgba(255,255,255,0.28)] transition cursor-pointer"
                >
                  <Mic className="w-4 h-4" />
                  Explore 6 Exercises ({level})
                </MagneticButton>
                <MagneticButton
                  onClick={() => onNavigate('speaking')}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] text-white font-medium text-sm border border-white/20 hover:border-white/45 backdrop-blur-xl transition cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-white" />
                  Speaking &amp; Feedback
                </MagneticButton>
              </div>
            </div>

            {/* Unclipped WebGL Liquid Chrome & Glass 3D Sculpture */}
            <div className="lg:col-span-6 h-80 sm:h-96 lg:h-[460px] relative flex items-center justify-center">
              <Suspense
                fallback={
                  <div className="w-44 h-44 rounded-full border border-white/15 bg-white/[0.03] animate-pulse" />
                }
              >
                <ChromeSculpture3D />
              </Suspense>
            </div>
          </div>
        </div>
      </Reveal>

      {/* Metrics Grid with Tactile 3D Tilt Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <Reveal delay={60}>
          <TiltCard
            maxTilt={7}
            className="h-full rounded-2xl bg-gradient-to-b from-white/[0.05] to-white/[0.015] border border-white/[0.1] border-t-white/25 hover:border-white/35 p-5 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
              <span>Daily Learning Goal</span>
              <div className="w-8 h-8 rounded-lg bg-white/[0.07] border border-white/15 flex items-center justify-center">
                <Target className="w-4 h-4 text-white" />
              </div>
            </div>
            <div className="mt-4 flex items-baseline gap-2 tabular-nums">
              <span className="text-3xl font-semibold text-white tracking-tight">
                {dailyGoal.completedToday}
              </span>
              <span className="text-sm text-zinc-500">/ {dailyGoal.target} activities</span>
            </div>
            <div className="mt-3.5 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-white transition-all duration-300"
                style={{ width: `${goalPercent}%` }}
              />
            </div>
          </TiltCard>
        </Reveal>

        <Reveal delay={120}>
          <TiltCard
            maxTilt={7}
            className="h-full rounded-2xl bg-gradient-to-b from-white/[0.05] to-white/[0.015] border border-white/[0.1] border-t-white/25 hover:border-white/35 p-5 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
              <span>Learning Streak</span>
              <div className="w-8 h-8 rounded-lg bg-white/[0.07] border border-white/15 flex items-center justify-center">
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
          <TiltCard
            maxTilt={7}
            className="h-full rounded-2xl bg-gradient-to-b from-white/[0.05] to-white/[0.015] border border-white/[0.1] border-t-white/25 hover:border-white/35 p-5 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
              <span>Practice Sessions</span>
              <div className="w-8 h-8 rounded-lg bg-white/[0.07] border border-white/15 flex items-center justify-center">
                <Clock className="w-4 h-4 text-white" />
              </div>
            </div>
            <div className="mt-4 flex items-baseline gap-2 tabular-nums">
              <span className="text-3xl font-semibold text-white tracking-tight">
                {sessions.length + exerciseAttempts.length}
              </span>
              <span className="text-sm text-zinc-500">completed</span>
            </div>
            <p className="mt-2.5 text-xs text-zinc-500">
              Stored locally in your browser.
            </p>
          </TiltCard>
        </Reveal>

        <Reveal delay={240}>
          <TiltCard
            maxTilt={7}
            className="h-full rounded-2xl bg-gradient-to-b from-white/[0.05] to-white/[0.015] border border-white/[0.1] border-t-white/25 hover:border-white/35 p-5 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
              <span>Lessons &amp; Accuracy</span>
              <div className="w-8 h-8 rounded-lg bg-white/[0.07] border border-white/15 flex items-center justify-center">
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

      {/* Asymmetric Two-Column Bento: Recent Feedback (7 cols) & Recommended Lessons (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Reveal delay={120} className="lg:col-span-7">
          <div className="h-full rounded-3xl bg-gradient-to-b from-white/[0.04] to-white/[0.01] backdrop-blur-xl border border-white/[0.1] border-t-white/20 p-6 sm:p-7 flex flex-col shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-white tracking-tight">Recent Feedback</h2>
              <button
                onClick={() => onNavigate('progress')}
                className="text-xs text-zinc-400 hover:text-white flex items-center gap-1 transition cursor-pointer"
              >
                View all <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {recentFeedback.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-12 px-4 rounded-2xl bg-white/[0.02] border border-dashed border-white/15">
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
                    maxTilt={4}
                    className="p-4 rounded-2xl bg-[#0E0E0E]/90 border border-white/[0.08] hover:border-white/25 space-y-2"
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

        <Reveal delay={180} className="lg:col-span-5">
          <div className="h-full rounded-3xl bg-gradient-to-b from-white/[0.04] to-white/[0.01] backdrop-blur-xl border border-white/[0.1] border-t-white/20 p-6 sm:p-7 flex flex-col shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-white tracking-tight">Recommended Lessons</h2>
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
                    maxTilt={4}
                    onClick={() => onOpenLesson(lesson.id)}
                    className="w-full text-left p-4 rounded-2xl bg-[#0E0E0E]/90 hover:bg-[#161616] border border-white/[0.08] hover:border-white/25 transition-all duration-150 flex items-center justify-between gap-4 cursor-pointer group"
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
                    <div className="w-8 h-8 rounded-lg bg-white/[0.05] border border-white/10 group-hover:border-white/30 flex items-center justify-center shrink-0 transition">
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
