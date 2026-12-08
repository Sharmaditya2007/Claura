import React, { useState, useEffect } from 'react';
import {
  MessageSquare,
  Zap,
  Timer,
  RefreshCw,
  PenLine,
  Shield,
  ArrowLeft,
} from 'lucide-react';
import { LEARNING_LEVELS } from '../utils/storage';
import TiltCard from '../components/TiltCard';
import Reveal from '../components/Reveal';
import RolePlay from './exercises/RolePlay';
import RapidFire from './exercises/RapidFire';
import Story30s from './exercises/Story30s';
import SayItAgain from './exercises/SayItAgain';
import FinishSentence from './exercises/FinishSentence';
import BoundaryBuilder from './exercises/BoundaryBuilder';

const EXERCISES = [
  {
    id: 'role_play',
    name: 'Role Play',
    icon: MessageSquare,
    desc: 'Context-aware multi-turn conversations across interviews, meetings, and daily life.',
  },
  {
    id: 'rapid_fire',
    name: 'Rapid Fire',
    icon: Zap,
    desc: 'Answer relevance evaluation with the 3-Step Method and separate content vs. speaking scores.',
  },
  {
    id: 'story_30s',
    name: '30s Story',
    icon: Timer,
    desc: 'Timed 30-second storytelling prompts to build fluency and narrative clarity.',
  },
  {
    id: 'say_it_again',
    name: 'Say It Again',
    icon: RefreshCw,
    desc: 'Rephrase sentences without repeating words; get vocabulary upgrades and alternatives.',
  },
  {
    id: 'finish_sentence',
    name: 'Finish Sentence',
    icon: PenLine,
    desc: 'Complete adaptive sentence stems to sharpen grammar, coherence, and expression.',
  },
  {
    id: 'boundary_builder',
    name: 'Boundary Builder',
    icon: Shield,
    desc: 'Practice Polite, Direct, and Firm communication for real-life boundaries.',
  },
];

export default function ExercisesHub({
  level,
  initialExerciseId,
  attempts,
  onChangeLevel,
  onRecordAttempt,
  onSaveSession,
  onSaveExpression,
}) {
  const [activeId, setActiveId] = useState(initialExerciseId || null);

  useEffect(() => {
    if (initialExerciseId) {
      setActiveId(initialExerciseId);
    }
  }, [initialExerciseId]);

  const activeMeta = EXERCISES.find((e) => e.id === activeId);

  return (
    <Reveal>
      <div className="space-y-6 max-w-5xl">
        {/* Header + Level Selector */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white text-black text-[11px] font-semibold uppercase tracking-wider">
              Solution 4 — Adaptive Exercises
            </div>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em] bg-gradient-to-b from-white to-zinc-400 bg-clip-text text-transparent mt-2">
              {activeMeta ? activeMeta.name : 'Communication Exercises'}
            </h1>
            <p className="text-sm text-zinc-300 mt-1.5 bg-[#111111] border border-zinc-800 rounded-xl px-4 py-2.5">
              This is the solution to context-aware Role Play, Rapid Fire relevance, 30s Story
              fluency, Say It Again rephrasing, Finish Sentence structure, and Boundary Builder.
            </p>
          </div>

          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#0A0A0A] border border-zinc-800">
            {LEARNING_LEVELS.map((lvl) => (
              <button
                key={lvl}
                onClick={() => onChangeLevel(lvl)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                  level === lvl
                    ? 'bg-white text-black'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        {activeId ? (
          <div className="space-y-5">
            <button
              onClick={() => setActiveId(null)}
              className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 hover:text-white transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              All 6 Exercises
            </button>

            {activeId === 'role_play' && (
              <RolePlay
                level={level}
                onRecordAttempt={onRecordAttempt}
                onSaveSession={onSaveSession}
              />
            )}
            {activeId === 'rapid_fire' && (
              <RapidFire
                level={level}
                onRecordAttempt={onRecordAttempt}
                onSaveExpression={onSaveExpression}
              />
            )}
            {activeId === 'story_30s' && (
              <Story30s level={level} onRecordAttempt={onRecordAttempt} />
            )}
            {activeId === 'say_it_again' && (
              <SayItAgain
                level={level}
                onRecordAttempt={onRecordAttempt}
                onSaveExpression={onSaveExpression}
              />
            )}
            {activeId === 'finish_sentence' && (
              <FinishSentence level={level} onRecordAttempt={onRecordAttempt} />
            )}
            {activeId === 'boundary_builder' && (
              <BoundaryBuilder
                level={level}
                onRecordAttempt={onRecordAttempt}
                onSaveExpression={onSaveExpression}
              />
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {EXERCISES.map((ex, i) => {
              const Icon = ex.icon;
              const count = attempts.filter((a) => a.exerciseId === ex.id).length;
              return (
                <Reveal key={ex.id} delay={i * 50}>
                  <TiltCard
                    maxTilt={4}
                    onClick={() => setActiveId(ex.id)}
                    className="w-full h-full text-left rounded-3xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.1] hover:border-white/30 p-6 flex flex-col justify-between space-y-5 cursor-pointer group"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="w-10 h-10 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center">
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-[11px] text-zinc-400">
                          {count} {count === 1 ? 'attempt' : 'attempts'}
                        </span>
                      </div>
                      <h2 className="text-lg font-semibold text-white">{ex.name}</h2>
                      <p className="text-xs text-zinc-400 leading-relaxed">{ex.desc}</p>
                    </div>
                    <div className="text-xs font-medium text-white group-hover:translate-x-1 transition-transform">
                      Launch {level} Mode →
                    </div>
                  </TiltCard>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>
    </Reveal>
  );
}
