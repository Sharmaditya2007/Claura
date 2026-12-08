import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  Lightbulb,
  AlertTriangle,
  Award,
} from 'lucide-react';
import { LESSONS, LESSON_CATEGORIES } from '../data/lessons';
import TiltCard from '../components/TiltCard';
import Reveal from '../components/Reveal';

export default function StructuredLessons({
  completedLessons,
  initialLessonId,
  onCompleteLesson,
  onQuizAnswered,
}) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeLessonId, setActiveLessonId] = useState(initialLessonId || null);
  const [answers, setAnswers] = useState({});

  useEffect(() => {
    if (initialLessonId) {
      setActiveLessonId(initialLessonId);
      setAnswers({});
    }
  }, [initialLessonId]);

  const activeLesson = LESSONS.find((l) => l.id === activeLessonId);

  const filteredLessons =
    selectedCategory === 'All'
      ? LESSONS
      : LESSONS.filter((l) => l.category === selectedCategory);

  const handleSelectOption = (qIndex, optIndex, correctIndex) => {
    if (answers[qIndex] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [qIndex]: optIndex }));
    onQuizAnswered(optIndex === correctIndex);
  };

  if (activeLesson) {
    const isCompleted = completedLessons.includes(activeLesson.id);
    const allAnswered =
      Object.keys(answers).length === activeLesson.exercises.length;

    return (
      <div className="space-y-6 max-w-4xl">
        <button
          onClick={() => {
            setActiveLessonId(null);
            setAnswers({});
          }}
          className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 hover:text-white transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to All Lessons
        </button>

        {/* Lesson Header */}
        <div className="rounded-3xl bg-gradient-to-b from-white/[0.05] to-white/[0.015] backdrop-blur-xl border border-white/[0.1] border-t-white/25 p-6 space-y-3 shadow-[0_20px_50px_rgba(0,0,0,0.7)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-[#111111] text-zinc-200 border border-zinc-800">
              {activeLesson.category}
            </span>
            {isCompleted && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-white">
                <CheckCircle2 className="w-4 h-4" />
                Completed
              </span>
            )}
          </div>
          <h1 className="text-2xl font-bold text-white">{activeLesson.title}</h1>
          <p className="text-sm text-zinc-300 leading-relaxed">{activeLesson.intro}</p>
          {activeLesson.objective && (
            <div className="pt-2 border-t border-zinc-800/80 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-zinc-500">Learning Objective: </span>
                <span className="text-zinc-200">{activeLesson.objective}</span>
              </div>
              {activeLesson.skills && (
                <div>
                  <span className="text-zinc-500">Skills Covered: </span>
                  <span className="text-zinc-200">{activeLesson.skills.join(', ')}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Rule Explanation */}
        <div className="rounded-2xl bg-[#111111] border border-white/25 p-6 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-300">
            <Lightbulb className="w-4 h-4 text-white" />
            Core Grammar Rule
          </div>
          <p className="text-sm sm:text-base text-white font-medium leading-relaxed">
            {activeLesson.rule}
          </p>
        </div>

        {/* Examples & Common Mistakes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-[#0A0A0A] border border-zinc-800 p-6 space-y-3">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-white" />
              Practical Examples
            </h2>
            <div className="space-y-2.5">
              {activeLesson.examples.map((ex, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-[#111111] border border-zinc-800 space-y-1"
                >
                  <div className="text-sm font-medium text-white">{ex.correct}</div>
                  <div className="text-xs text-zinc-400">{ex.note}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[#0A0A0A] border border-zinc-800 p-6 space-y-3">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-white" />
              Common Mistakes to Avoid
            </h2>
            <div className="space-y-2.5">
              {activeLesson.commonMistakes.map((cm, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-[#111111] border border-zinc-800 space-y-1"
                >
                  <div className="text-xs text-zinc-500 line-through">{cm.wrong}</div>
                  <div className="text-sm font-medium text-white">{cm.right}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Interactive Exercises */}
        <div className="rounded-3xl bg-gradient-to-b from-white/[0.04] to-white/[0.01] backdrop-blur-xl border border-white/[0.1] border-t-white/20 p-6 space-y-5 shadow-[0_20px_50px_rgba(0,0,0,0.7)]">
          <div>
            <h2 className="text-base font-semibold text-white">Interactive Exercises</h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Test your understanding with instant validation and explanations.
            </p>
          </div>

          <div className="space-y-5">
            {activeLesson.exercises.map((ex, qIdx) => {
              const selected = answers[qIdx];
              return (
                <div
                  key={qIdx}
                  className="p-4 rounded-xl bg-[#111111] border border-zinc-800 space-y-3"
                >
                  <div className="text-sm font-medium text-white">
                    {qIdx + 1}. {ex.question}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {ex.options.map((opt, optIdx) => {
                      const isSelected = selected === optIdx;
                      const isCorrect = optIdx === ex.correctIndex;
                      let style =
                        'bg-black border-zinc-800 text-zinc-300 hover:border-zinc-600';

                      if (selected !== undefined) {
                        if (isCorrect) {
                          style = 'bg-white border-white text-black font-medium';
                        } else if (isSelected) {
                          style = 'bg-black border-zinc-700 text-zinc-500 line-through';
                        }
                      }

                      return (
                        <button
                          key={optIdx}
                          onClick={() => handleSelectOption(qIdx, optIdx, ex.correctIndex)}
                          className={`text-left px-3.5 py-2.5 rounded-xl border text-xs transition flex items-center justify-between gap-2 cursor-pointer ${style}`}
                        >
                          <span>{opt}</span>
                          {selected !== undefined && isCorrect && (
                            <CheckCircle2 className="w-4 h-4 text-black shrink-0" />
                          )}
                          {selected !== undefined && isSelected && !isCorrect && (
                            <XCircle className="w-4 h-4 text-zinc-500 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {selected !== undefined && (
                    <div className="text-xs text-zinc-300 bg-black p-3 rounded-lg border border-zinc-800">
                      <strong className="text-white">Explanation:</strong> {ex.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-end pt-2">
            <button
              onClick={() => onCompleteLesson(activeLesson.id)}
              disabled={isCompleted}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                isCompleted
                  ? 'bg-[#111111] text-zinc-300 border border-zinc-700 cursor-default'
                  : allAnswered
                  ? 'bg-white hover:bg-zinc-200 text-black'
                  : 'bg-black hover:bg-[#111111] text-white border border-white/25 hover:border-white/50'
              }`}
            >
              <Award className="w-4 h-4" />
              {isCompleted ? 'Lesson Completed' : 'Mark Lesson Complete'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white text-black text-[11px] font-semibold uppercase tracking-wider">
          Solution 2
        </div>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em] bg-gradient-to-b from-white to-zinc-400 bg-clip-text text-transparent mt-2">
          Structured Lessons
        </h1>
        <p className="text-sm text-zinc-300 mt-1.5 bg-[#111111] border border-zinc-800 rounded-xl px-4 py-2.5">
          This is the solution to the second problem: teaching core grammar rules, practical
          examples, and guided exercises instead of only asking to rephrase.
        </p>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {['All', ...LESSON_CATEGORIES].map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
                active
                  ? 'bg-white border-white text-black'
                  : 'bg-[#0A0A0A] border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Lesson Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredLessons.map((lesson, idx) => {
          const isCompleted = completedLessons.includes(lesson.id);
          return (
            <Reveal key={lesson.id} delay={idx * 60}>
              <TiltCard
                maxTilt={3.5}
                onClick={() => {
                  setActiveLessonId(lesson.id);
                  setAnswers({});
                }}
                className="w-full h-full text-left rounded-3xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.1] hover:border-white/30 p-6 transition flex flex-col justify-between space-y-4 cursor-pointer"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-zinc-300">{lesson.category}</span>
                    {isCompleted ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-white">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Completed
                      </span>
                    ) : (
                      <span className="text-[11px] text-zinc-500">{lesson.duration}</span>
                    )}
                  </div>
                  <h2 className="text-base font-semibold text-white">{lesson.title}</h2>
                  <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                    {lesson.intro}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-300">
                  <BookOpen className="w-3.5 h-3.5 text-white" />
                  <span>{lesson.exercises.length} interactive exercise(s)</span>
                </div>
              </TiltCard>
            </Reveal>
          );
        })}
      </div>
    </div>
  );
}
