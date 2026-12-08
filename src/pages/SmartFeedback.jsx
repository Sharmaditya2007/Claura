import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  RotateCcw,
  Copy,
  Check,
  AlertTriangle,
  BookOpen,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Cpu,
} from 'lucide-react';

const SAMPLE_SENTENCE =
  'I don\'t know what you are speaking and I am not interested to answer this question.';

export default function SmartFeedback({
  initialText,
  onAnalysisComplete,
  onOpenRecommendedLesson,
  onQuizAnswered,
}) {
  const [input, setInput] = useState(initialText || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);

  useEffect(() => {
    if (initialText) {
      setInput(initialText);
    }
  }, [initialText]);

  const handleAnalyze = async () => {
    const trimmed = input.trim();
    if (!trimmed) {
      setError('Please enter or record a sentence to analyze.');
      return;
    }

    setLoading(true);
    setError('');
    setSelectedOption(null);

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sentence: trimmed }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to analyze sentence.');
      }

      setResult(data);
      onAnalysisComplete(data);
    } catch (err) {
      setError(err.message || 'Something went wrong while analyzing.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setInput('');
    setResult(null);
    setError('');
    setSelectedOption(null);
  };

  const handleCopy = () => {
    if (!result?.naturalAlternative) return;
    navigator.clipboard.writeText(result.naturalAlternative);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSelectQuiz = (idx) => {
    if (selectedOption !== null) return;
    setSelectedOption(idx);
    const isCorrect = idx === result.practiceQuestion.correctIndex;
    onQuizAnswered(isCorrect);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <div className="text-xs font-medium text-violet-400 uppercase tracking-wider">
          Solution 1 — Accurate, Actionable Feedback
        </div>
        <h1 className="text-2xl font-bold text-white mt-1">Smart Feedback</h1>
        <p className="text-sm text-slate-400 mt-1">
          Identifies real grammar, preposition, and phrasing mistakes—never generic praise for
          incorrect sentences.
        </p>
      </div>

      {/* Input Card */}
      <div className="rounded-2xl bg-[#0B1120] border border-slate-800/80 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-xs font-medium text-slate-300">
            Your Sentence / Transcript
          </label>
          <button
            onClick={() => setInput(SAMPLE_SENTENCE)}
            className="text-xs text-blue-400 hover:text-blue-300 cursor-pointer"
          >
            Load Hackathon Example
          </button>
        </div>

        <textarea
          rows={3}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={1000}
          placeholder="Type or paste an English sentence to analyze..."
          className="w-full rounded-xl bg-[#0F172A] border border-slate-800 focus:border-blue-500/60 focus:outline-none p-4 text-sm text-white placeholder-slate-500 resize-y"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-500">{input.length} / 1000 characters</span>
          <div className="flex items-center gap-2.5">
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-300 text-sm font-medium border border-slate-700/80 transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
            <button
              onClick={handleAnalyze}
              disabled={loading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 disabled:opacity-60 text-white text-sm font-medium shadow-lg shadow-blue-600/20 transition cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Analyze Response
                </>
              )}
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-200 text-xs">
            {error}
          </div>
        )}
      </div>

      {/* Results */}
      {result && (
        <div className="space-y-6">
          {/* Mode & Overall Assessment */}
          <div className="rounded-2xl bg-[#0B1120] border border-slate-800/80 p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {result.isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-amber-400" />
                )}
                <h2 className="text-base font-semibold text-white">Overall Assessment</h2>
              </div>

              <span
                className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full border ${
                  result.mode === 'ai'
                    ? 'bg-blue-500/10 text-blue-300 border-blue-500/20'
                    : 'bg-slate-800 text-slate-300 border-slate-700'
                }`}
              >
                <Cpu className="w-3 h-3" />
                {result.mode === 'ai' ? 'Gemini AI Analysis' : 'Rule-Based Fallback Mode'}
              </span>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">{result.overallAssessment}</p>
          </div>

          {/* Better Way to Say It */}
          <div className="rounded-2xl bg-gradient-to-br from-blue-600/15 via-[#0F172A] to-violet-600/15 border border-blue-500/30 p-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-300">
                Better Way to Say It
              </span>
              <button
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-800 text-slate-200 text-xs font-medium border border-slate-700 transition cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy
                  </>
                )}
              </button>
            </div>
            <p className="text-lg font-medium text-white leading-relaxed">
              &ldquo;{result.naturalAlternative}&rdquo;
            </p>
            {result.correctedSentence && result.correctedSentence !== result.naturalAlternative && (
              <p className="text-xs text-slate-400">
                Direct grammatical correction: &ldquo;{result.correctedSentence}&rdquo;
              </p>
            )}
          </div>

          {/* Identified Mistakes */}
          {result.mistakes && result.mistakes.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-white">
                Identified Mistakes ({result.mistakes.length})
              </h3>
              <div className="grid grid-cols-1 gap-3">
                {result.mistakes.map((m, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl bg-[#0B1120] border border-slate-800/80 p-5 space-y-2.5"
                  >
                    <span className="inline-block text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20">
                      {m.category}
                    </span>
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="line-through text-rose-400">{m.originalPhrase}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                      <span className="font-medium text-emerald-400">{m.correctedPhrase}</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{m.explanation}</p>
                    {m.suggestedImprovement && (
                      <p className="text-xs text-blue-300/90">
                        Tip: {m.suggestedImprovement}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Connected Learning: Recommended Lesson & Quick Practice */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl bg-[#0B1120] border border-slate-800/80 p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="text-xs font-medium text-blue-400">Recommended Next Step</div>
                <h3 className="text-base font-semibold text-white">
                  Study: {result.recommendedTopic}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Reinforce this concept with a structured lesson, rules, examples, and guided
                  exercises.
                </p>
              </div>
              <button
                onClick={() => onOpenRecommendedLesson(result.recommendedTopic)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium border border-slate-700 transition cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-blue-400" />
                Open Lesson
              </button>
            </div>

            {result.practiceQuestion && (
              <div className="rounded-2xl bg-[#0B1120] border border-slate-800/80 p-6 space-y-3">
                <div className="text-xs font-medium text-violet-400">Quick Practice</div>
                <p className="text-sm font-medium text-white">
                  {result.practiceQuestion.question}
                </p>
                <div className="space-y-2">
                  {result.practiceQuestion.options.map((opt, idx) => {
                    const isSelected = selectedOption === idx;
                    const isCorrect = idx === result.practiceQuestion.correctIndex;
                    let btnStyle =
                      'bg-[#0F172A] border-slate-800 text-slate-300 hover:border-slate-700';
                    if (selectedOption !== null) {
                      if (isCorrect) {
                        btnStyle = 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200';
                      } else if (isSelected) {
                        btnStyle = 'bg-rose-500/15 border-rose-500/40 text-rose-200';
                      }
                    }
                    return (
                      <button
                        key={idx}
                        onClick={() => handleSelectQuiz(idx)}
                        className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs transition cursor-pointer ${btnStyle}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {selectedOption !== null && (
                  <p className="text-xs text-slate-300 bg-[#0F172A] p-3 rounded-xl border border-slate-800">
                    {result.practiceQuestion.explanation}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
