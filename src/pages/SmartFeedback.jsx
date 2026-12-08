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
import TiltCard from '../components/TiltCard';
import MagneticButton from '../components/MagneticButton';
import Reveal from '../components/Reveal';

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
    <Reveal>
      <div className="space-y-6 max-w-4xl">
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white text-black text-[11px] font-semibold uppercase tracking-wider">
          Solution 1
        </div>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em] bg-gradient-to-b from-white to-zinc-400 bg-clip-text text-transparent mt-2">
          Smart Feedback
        </h1>
        <p className="text-sm text-zinc-300 mt-1.5 bg-[#111111] border border-zinc-800 rounded-xl px-4 py-2.5">
          This is the solution to the first problem: identifying actual grammar, preposition, and
          phrasing mistakes instead of giving generic praise.
        </p>
      </div>

      {/* Input Card */}
      <TiltCard maxTilt={2} className="rounded-3xl bg-gradient-to-b from-white/[0.05] to-white/[0.015] border border-white/[0.1] border-t-white/25 p-6 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-xs font-medium text-zinc-300">
            Your Sentence / Transcript
          </label>
          <button
            onClick={() => setInput(SAMPLE_SENTENCE)}
            className="text-xs text-zinc-300 hover:text-white underline underline-offset-4 transition cursor-pointer"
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
          className="w-full rounded-xl bg-[#111111] border border-zinc-800 focus:border-white/50 focus:outline-none p-4 text-sm text-white placeholder-zinc-500 resize-y"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-zinc-500">{input.length} / 1000 characters</span>
          <div className="flex items-center gap-2.5">
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-black hover:bg-[#111111] text-white text-sm font-medium border border-white/25 hover:border-white/50 transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
            <MagneticButton
              onClick={handleAnalyze}
              disabled={loading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-zinc-200 disabled:opacity-60 text-black text-sm font-medium shadow-[0_0_24px_rgba(255,255,255,0.14)] transition cursor-pointer"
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
            </MagneticButton>
          </div>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-[#111111] border border-zinc-700 text-zinc-200 text-xs">
            {error}
          </div>
        )}
      </TiltCard>

      {/* Results */}
      {result && (
        <div className="space-y-6">
          {/* Mode & Overall Assessment */}
          <div className="rounded-2xl bg-[#0A0A0A] border border-zinc-800 p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {result.isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-white" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-white" />
                )}
                <h2 className="text-base font-semibold text-white">Overall Assessment</h2>
              </div>

              <span
                className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full border ${
                  result.mode === 'ai'
                    ? 'bg-white text-black border-white'
                    : 'bg-[#111111] text-zinc-300 border-zinc-700'
                }`}
              >
                <Cpu className="w-3 h-3" />
                {result.mode === 'ai' ? 'Gemini AI Analysis' : 'Rule-Based Fallback Mode'}
              </span>
            </div>

            <p className="text-sm text-zinc-300 leading-relaxed">{result.overallAssessment}</p>
          </div>

          {/* Better Way to Say It */}
          <TiltCard maxTilt={2.5} className="rounded-2xl bg-[#111111] border border-white/25 p-6 space-y-3 shadow-[0_12px_40px_rgba(0,0,0,0.6)]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                Better Way to Say It
              </span>
              <button
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black hover:bg-zinc-900 text-white text-xs font-medium border border-white/25 transition cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-white" />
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
              <p className="text-xs text-zinc-400">
                Direct grammatical correction: &ldquo;{result.correctedSentence}&rdquo;
              </p>
            )}
          </TiltCard>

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
                    className="rounded-2xl bg-[#0A0A0A] border border-zinc-800 p-5 space-y-2.5"
                  >
                    <span className="inline-block text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#111111] text-zinc-200 border border-zinc-700">
                      {m.category}
                    </span>
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="line-through text-zinc-500">{m.originalPhrase}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-zinc-500" />
                      <span className="font-medium text-white">{m.correctedPhrase}</span>
                    </div>
                    <p className="text-xs text-zinc-400 leading-relaxed">{m.explanation}</p>
                    {m.suggestedImprovement && (
                      <p className="text-xs text-zinc-300">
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
            <div className="rounded-2xl bg-[#0A0A0A] border border-zinc-800 p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="text-xs font-medium text-zinc-400">Recommended Next Step</div>
                <h3 className="text-base font-semibold text-white">
                  Study: {result.recommendedTopic}
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Reinforce this concept with a structured lesson, rules, examples, and guided
                  exercises.
                </p>
              </div>
              <button
                onClick={() => onOpenRecommendedLesson(result.recommendedTopic)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-black text-sm font-medium transition cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-black" />
                Open Lesson
              </button>
            </div>

            {result.practiceQuestion && (
              <div className="rounded-2xl bg-[#0A0A0A] border border-zinc-800 p-6 space-y-3">
                <div className="text-xs font-medium text-zinc-400">Quick Practice</div>
                <p className="text-sm font-medium text-white">
                  {result.practiceQuestion.question}
                </p>
                <div className="space-y-2">
                  {result.practiceQuestion.options.map((opt, idx) => {
                    const isSelected = selectedOption === idx;
                    const isCorrect = idx === result.practiceQuestion.correctIndex;
                    let btnStyle =
                      'bg-[#111111] border-zinc-800 text-zinc-300 hover:border-zinc-600';
                    if (selectedOption !== null) {
                      if (isCorrect) {
                        btnStyle = 'bg-white border-white text-black font-medium';
                      } else if (isSelected) {
                        btnStyle = 'bg-black border-zinc-600 text-zinc-500 line-through';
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
                  <p className="text-xs text-zinc-300 bg-[#111111] p-3 rounded-xl border border-zinc-800">
                    {result.practiceQuestion.explanation}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
    </Reveal>
  );
}
