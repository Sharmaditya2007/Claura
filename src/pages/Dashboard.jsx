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
  MessageSquare,
  Zap,
  Timer,
  RefreshCw,
  PenLine,
  Shield,
} from 'lucide-react';
import { LESSONS } from '../data/lessons';
import TiltCard from '../components/TiltCard';
import MagneticButton from '../components/MagneticButton';
import Reveal from '../components/Reveal';
import WordReveal from '../components/WordReveal';

const ChromeSculpture3D = lazy(() => import('../components/ChromeSculpture3D'));

const QUICK_EXERCISES = [
  { id: 'role_play', name: 'Roleplay', icon: MessageSquare },
  { id: 'rapid_fire', name: 'Rapidfire', icon: Zap },
  { id: 'story_30s', name: 'Story', icon: Timer },
  { id: 'say_it_again', name: 'Rephrase', icon: RefreshCw },
  { id: 'finish_sentence', name: 'Complete', icon: PenLine },
  { id: 'boundary_builder', name: 'Boundary', icon: Shield },
];

export default function Dashboard({ progress, onNavigate, onOpenLesson, onLaunchExercise }) {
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
    <div className="space-y-8">
      {/* Ultra-Minimal 3D Hero Card */}
      <Reveal>
        <TiltCard
          maxTilt={2}
          className="rounded-3xl bg-gradient-to-b from-[#121212] via-[#070707] to-black border border-white/[0.12] border-t-white/25 p-6 sm:p-8 lg:px-10 lg:py-8"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 right-10 w-80 h-80 rounded-full bg-white/[0.05] blur-3xl"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 w-full relative z-10">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.05] backdrop-blur-xl border border-white/[0.14] text-[#BFC3C8] text-xs font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                {level}
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-semibold tracking-[-0.035em] leading-[1.05] text-white">
                <WordReveal text="Clario" />
              </h1>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <MagneticButton
                  onClick={() => onNavigate('feedback')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-zinc-200 text-black font-medium text-sm shadow-[0_0_30px_rgba(255,255,255,0.22)] transition cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  Feedback
                </MagneticButton>
                <MagneticButton
                  onClick={() => onNavigate('exercises')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] text-white font-medium text-sm border border-white/20 hover:border-white/45 backdrop-blur-xl transition cursor-pointer"
                >
                  <Mic className="w-4 h-4 text-white" />
                  Exercises
                </MagneticButton>
              </div>
            </div>

            <div className="lg:col-span-6 h-52 sm:h-60 lg:h-[260px] relative flex items-center justify-center">
              <Suspense
                fallback={
                  <div className="w-32 h-32 rounded-full border border-white/15 bg-white/[0.03] animate-pulse" />
                }
              >
                <ChromeSculpture3D />
              </Suspense>
            </div>
          </div>
        </TiltCard>
      </Reveal>

      {/* Metrics Grid — 4 Minimal 3D Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Reveal delay={50}>
          <TiltCard
            maxTilt={7}
            className="h-full rounded-2xl bg-gradient-to-b from-white/[0.05] to-white/[0.015] border border-white/[0.1] border-t-white/25 hover:border-white/35 p-5 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
              <span>Goal</span>
              <div className="w-8 h-8 rounded-lg bg-white/[0.07] border border-white/15 flex items-center justify-center clario-float-3d">
                <Target className="w-4 h-4 text-white" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-1.5 tabular-nums">
              <span className="text-3xl font-semibold text-white tracking-tight">
                {dailyGoal.completedToday}
              </span>
              <span className="text-sm text-zinc-500">/{dailyGoal.target}</span>
            </div>
            <div className="mt-3 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-white transition-all duration-300"
                style={{ width: `${goalPercent}%` }}
              />
            </div>
          </TiltCard>
        </Reveal>

        <Reveal delay={100}>
          <TiltCard
            maxTilt={7}
            className="h-full rounded-2xl bg-gradient-to-b from-white/[0.05] to-white/[0.015] border border-white/[0.1] border-t-white/25 hover:border-white/35 p-5 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
              <span>Streak</span>
              <div className="w-8 h-8 rounded-lg bg-white/[0.07] border border-white/15 flex items-center justify-center clario-float-3d">
                <Flame className="w-4 h-4 text-white" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-1.5 tabular-nums">
              <span className="text-3xl font-semibold text-white tracking-tight">
                {streak.count}
              </span>
              <span className="text-sm text-zinc-500">d</span>
            </div>
          </TiltCard>
        </Reveal>

        <Reveal delay={150}>
          <TiltCard
            maxTilt={7}
            className="h-full rounded-2xl bg-gradient-to-b from-white/[0.05] to-white/[0.015] border border-white/[0.1] border-t-white/25 hover:border-white/35 p-5 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
              <span>Sessions</span>
              <div className="w-8 h-8 rounded-lg bg-white/[0.07] border border-white/15 flex items-center justify-center clario-float-3d">
                <Clock className="w-4 h-4 text-white" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-1.5 tabular-nums">
              <span className="text-3xl font-semibold text-white tracking-tight">
                {sessions.length + exerciseAttempts.length}
              </span>
            </div>
          </TiltCard>
        </Reveal>

        <Reveal delay={200}>
          <TiltCard
            maxTilt={7}
            className="h-full rounded-2xl bg-gradient-to-b from-white/[0.05] to-white/[0.015] border border-white/[0.1] border-t-white/25 hover:border-white/35 p-5 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
              <span>Lessons</span>
              <div className="w-8 h-8 rounded-lg bg-white/[0.07] border border-white/15 flex items-center justify-center clario-float-3d">
                <CheckCircle2 className="w-4 h-4 text-white" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-1.5 tabular-nums">
              <span className="text-3xl font-semibold text-white tracking-tight">
                {completedLessons.length}
              </span>
              <span className="text-sm text-zinc-500">/{LESSONS.length}</span>
              {totalQuizzes > 0 && (
                <span className="text-xs text-zinc-400 ml-auto">{accuracy}%</span>
              )}
            </div>
          </TiltCard>
        </Reveal>
      </div>

      {/* 6 Interactive Exercise 3D Cards */}
      <Reveal delay={120}>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-white tracking-tight">Exercises</h2>
            <button
              onClick={() => onNavigate('exercises')}
              className="text-xs text-zinc-400 hover:text-white flex items-center gap-1 transition cursor-pointer"
            >
              All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {QUICK_EXERCISES.map((ex) => {
              const Icon = ex.icon;
              const count = exerciseAttempts.filter((a) => a.exerciseId === ex.id).length;
              return (
                <TiltCard
                  key={ex.id}
                  maxTilt={6}
                  onClick={() => onLaunchExercise(ex.id)}
                  className="w-full text-left rounded-2xl bg-gradient-to-b from-white/[0.05] to-white/[0.015] border border-white/[0.1] border-t-white/25 hover:border-white/35 p-5 flex items-center justify-between gap-4 cursor-pointer group"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-white/[0.07] border border-white/15 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                    <div className="text-sm font-semibold text-white">{ex.name}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-zinc-500 tabular-nums">{count}</span>
                    <ArrowRight className="w-4 h-4 text-zinc-500 group-hover:text-white group-hover:translate-x-0.5 transition shrink-0" />
                  </div>
                </TiltCard>
              );
            })}
          </div>
        </div>
      </Reveal>

      {/* Asymmetric Two-Column Bento: Recent & Lessons */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Reveal delay={140} className="lg:col-span-7">
          <div className="h-full rounded-3xl bg-gradient-to-b from-white/[0.04] to-white/[0.01] backdrop-blur-xl border border-white/[0.1] border-t-white/20 p-6 flex flex-col shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-white tracking-tight">Recent</h2>
              <button
                onClick={() => onNavigate('progress')}
                className="text-xs text-zinc-400 hover:text-white flex items-center gap-1 transition cursor-pointer"
              >
                All <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {recentFeedback.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-10 px-4 rounded-2xl bg-white/[0.02] border border-dashed border-white/15">
                <Sparkles className="w-6 h-6 text-zinc-500 mb-2" />
                <p className="text-xs text-zinc-400">Empty</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentFeedback.map((item) => (
                  <TiltCard
                    key={item.id}
                    maxTilt={4}
                    className="p-4 rounded-2xl bg-[#0E0E0E]/90 border border-white/[0.08] hover:border-white/25 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${
                          item.isCorrect
                            ? 'bg-white text-black border-white'
                            : 'bg-black text-zinc-200 border-zinc-700'
                        }`}
                      >
                        {item.isCorrect ? 'Accurate' : `${item.mistakeCount}`}
                      </span>
                      <span className="text-[11px] text-zinc-500">{item.recommendedTopic}</span>
                    </div>
                    <p className="text-sm text-white font-medium line-clamp-1">
                      {item.naturalAlternative}
                    </p>
                  </TiltCard>
                ))}
              </div>
            )}
          </div>
        </Reveal>

        <Reveal delay={180} className="lg:col-span-5">
          <div className="h-full rounded-3xl bg-gradient-to-b from-white/[0.04] to-white/[0.01] backdrop-blur-xl border border-white/[0.1] border-t-white/20 p-6 flex flex-col shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-white tracking-tight">Lessons</h2>
              <button
                onClick={() => onNavigate('lessons')}
                className="text-xs text-zinc-400 hover:text-white flex items-center gap-1 transition cursor-pointer"
              >
                All <ArrowRight className="w-3.5 h-3.5" />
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
                    <div className="text-sm font-medium text-white line-clamp-1">{lesson.title}</div>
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
