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
          className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-white transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to All Lessons
        </button>

        {/* Lesson Header */}
        <div className="rounded-2xl bg-[#0B1120] border border-slate-800/80 p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-300 border border-blue-500/20">
              {activeLesson.category}
            </span>
            {isCompleted && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                Completed
              </span>
            )}
          </div>
          <h1 className="text-2xl font-bold text-white">{activeLesson.title}</h1>
          <p className="text-sm text-slate-300 leading-relaxed">{activeLesson.intro}</p>
        </div>

        {/* Rule Explanation */}
        <div className="rounded-2xl bg-gradient-to-r from-blue-600/10 to-violet-600/10 border border-blue-500/25 p-6 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-300">
            <Lightbulb className="w-4 h-4" />
            Core Grammar Rule
          </div>
          <p className="text-sm sm:text-base text-white font-medium leading-relaxed">
            {activeLesson.rule}
          </p>
        </div>

        {/* Examples & Common Mistakes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-[#0B1120] border border-slate-800/80 p-6 space-y-3">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Practical Examples
            </h2>
            <div className="space-y-2.5">
              {activeLesson.examples.map((ex, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-[#0F172A] border border-slate-800/80 space-y-1"
                >
                  <div className="text-sm font-medium text-emerald-300">{ex.correct}</div>
                  <div className="text-xs text-slate-400">{ex.note}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[#0B1120] border border-slate-800/80 p-6 space-y-3">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              Common Mistakes to Avoid
            </h2>
            <div className="space-y-2.5">
              {activeLesson.commonMistakes.map((cm, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-[#0F172A] border border-slate-800/80 space-y-1"
                >
                  <div className="text-xs text-rose-400 line-through">{cm.wrong}</div>
                  <div className="text-sm font-medium text-emerald-300">{cm.right}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Interactive Exercises */}
        <div className="rounded-2xl bg-[#0B1120] border border-slate-800/80 p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-white">Interactive Exercises</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Test your understanding with instant validation and explanations.
            </p>
          </div>

          <div className="space-y-5">
            {activeLesson.exercises.map((ex, qIdx) => {
              const selected = answers[qIdx];
              return (
                <div
                  key={qIdx}
                  className="p-4 rounded-xl bg-[#0F172A] border border-slate-800/80 space-y-3"
                >
                  <div className="text-sm font-medium text-white">
                    {qIdx + 1}. {ex.question}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {ex.options.map((opt, optIdx) => {
                      const isSelected = selected === optIdx;
                      const isCorrect = optIdx === ex.correctIndex;
                      let style =
                        'bg-[#0B1120] border-slate-800 text-slate-300 hover:border-slate-700';

                      if (selected !== undefined) {
                        if (isCorrect) {
                          style = 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200';
                        } else if (isSelected) {
                          style = 'bg-rose-500/15 border-rose-500/40 text-rose-200';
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
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          )}
                          {selected !== undefined && isSelected && !isCorrect && (
                            <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {selected !== undefined && (
                    <div className="text-xs text-slate-300 bg-[#0B1120] p-3 rounded-lg border border-slate-800">
                      <strong className="text-blue-300">Explanation:</strong> {ex.explanation}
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
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 cursor-default'
                  : allAnswered
                  ? 'bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white shadow-lg shadow-blue-600/20'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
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
        <div className="text-xs font-medium text-blue-400 uppercase tracking-wider">
          Solution 2 — Concept-First Teaching
        </div>
        <h1 className="text-2xl font-bold text-white mt-1">Structured Lessons</h1>
        <p className="text-sm text-slate-400 mt-1">
          Learn grammar rules, sentence formation, and natural phrasing with clear examples and
          interactive validation.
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
                  ? 'bg-blue-600/20 border-blue-500/40 text-blue-200'
                  : 'bg-[#0B1120] border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Lesson Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredLessons.map((lesson) => {
          const isCompleted = completedLessons.includes(lesson.id);
          return (
            <button
              key={lesson.id}
              onClick={() => {
                setActiveLessonId(lesson.id);
                setAnswers({});
              }}
              className="text-left rounded-2xl bg-[#0B1120] hover:bg-[#0F172A] border border-slate-800/80 hover:border-blue-500/35 p-6 transition flex flex-col justify-between space-y-4 cursor-pointer"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-blue-400">{lesson.category}</span>
                  {isCompleted ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Completed
                    </span>
                  ) : (
                    <span className="text-[11px] text-slate-500">{lesson.duration}</span>
                  )}
                </div>
                <h2 className="text-base font-semibold text-white">{lesson.title}</h2>
                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  {lesson.intro}
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                <BookOpen className="w-3.5 h-3.5 text-violet-400" />
                <span>{lesson.exercises.length} interactive exercise(s)</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
