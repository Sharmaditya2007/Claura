import React, { useEffect, useState } from 'react';

const SOLUTION_INTROS = {
  feedback: {
    badge: 'Solution 01',
    problem: 'Irrelevant & Inaccurate Feedback',
    subtitle: 'This is the solution to the first problem.',
  },
  lessons: {
    badge: 'Solution 02',
    problem: 'Lack of Structured Lessons',
    subtitle: 'This is the solution to the second problem.',
  },
  speaking: {
    badge: 'Solution 03',
    problem: 'Speech Recognition Problems',
    subtitle: 'This is the solution to the third problem.',
  },
  exercises: {
    badge: 'Solution 04',
    problem: 'Adaptive Communication Exercises',
    subtitle: 'Role Play, Rapid Fire, 30s Story, Say It Again, Finish Sentence & Boundary Builder.',
  },
};

export default function SolutionIntro({ tab }) {
  const info = SOLUTION_INTROS[tab];
  const [phase, setPhase] = useState('enter'); // 'enter' | 'exit' | 'done'

  useEffect(() => {
    if (!info) return;
    setPhase('enter');

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const holdMs = prefersReducedMotion ? 250 : 1450;
    const exitTimer = setTimeout(() => setPhase('exit'), holdMs);
    const doneTimer = setTimeout(() => setPhase('done'), holdMs + 650);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, [tab, info]);

  if (!info || phase === 'done') return null;

  return (
    <div
      onClick={() => setPhase('exit')}
      className={`fixed inset-0 z-[9990] bg-black/95 backdrop-blur-2xl flex items-center justify-center px-6 cursor-pointer transition-all duration-700 ease-out ${
        phase === 'exit'
          ? 'opacity-0 -translate-y-8 pointer-events-none'
          : 'opacity-100 translate-y-0'
      }`}
      role="status"
      aria-live="polite"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute w-[420px] h-[420px] rounded-full bg-white/[0.06] blur-3xl"
      />
      <div className="relative z-10 text-center max-w-2xl space-y-4">
        <div className="inline-flex items-center px-3.5 py-1 rounded-full bg-white text-black text-xs font-semibold uppercase tracking-[0.2em]">
          {info.badge}
        </div>
        <h2 className="text-3xl sm:text-5xl font-semibold tracking-[-0.03em] bg-gradient-to-b from-white via-white to-zinc-400 bg-clip-text text-transparent">
          {info.problem}
        </h2>
        <p className="text-sm sm:text-base text-zinc-400">{info.subtitle}</p>
      </div>
    </div>
  );
}
