import React, { useState } from 'react';
import {
  Zap,
  Loader2,
  RotateCcw,
  BookmarkCheck,
  Cpu,
  Lightbulb,
  BookOpen,
} from 'lucide-react';
import { RAPID_FIRE_QUESTIONS } from '../../data/exercises';
import VoiceTextInput from '../../components/VoiceTextInput';
import TiltCard from '../../components/TiltCard';
import MagneticButton from '../../components/MagneticButton';

const CLASS_LABELS = {
  relevant: 'RELEVANT',
  partially_relevant: 'PARTIALLY RELEVANT',
  off_topic: 'OFF-TOPIC',
};

export default function RapidFire({ level, onRecordAttempt, onSaveExpression }) {
  const questions = RAPID_FIRE_QUESTIONS[level] || RAPID_FIRE_QUESTIONS.Beginner;
  const [qIdx, setQIdx] = useState(0);
  const currentQ = questions[qIdx % questions.length];

  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [showGuide, setShowGuide] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleEvaluate = async () => {
    if (!answer.trim()) {
      setError('Please record or type an answer first.');
      return;
    }
    setLoading(true);
    setError('');
    setSaved(false);

    try {
      const res = await fetch('/api/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'rapid_fire',
          payload: {
            question: currentQ.question,
            keywords: currentQ.keywords,
            difficulty: level,
            answer: answer.trim(),
            sampleAnswer: currentQ.sampleAnswer,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Evaluation failed.');
      setResult(data);

      onRecordAttempt({
        exerciseId: 'rapid_fire',
        exerciseName: 'Rapid Fire',
        level,
        score: data.contentScore,
        skills: {
          relevance: data.contentBreakdown?.relevance ?? data.contentScore,
          fluency: data.speakingBreakdown?.fluency ?? data.speakingScore,
          clarity: data.speakingBreakdown?.clarity ?? data.speakingScore,
        },
        summary: `${currentQ.category}: ${CLASS_LABELS[data.classification] || data.classification}`,
      });
    } catch (err) {
      setError(err.message || 'Could not evaluate response.');
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    setQIdx((i) => (i + 1) % questions.length);
    setAnswer('');
    setResult(null);
    setError('');
    setSaved(false);
  };

  return (
    <div className="space-y-6">
      {/* 3-Step Answer Method Guide */}
      <div className="rounded-2xl bg-[#0A0A0A] border border-zinc-800 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-xs font-semibold text-white flex items-center gap-2">
            <BookOpen className="w-4 h-4" />
            The 3-Step Answer Method
          </div>
          <button
            onClick={() => setShowGuide(!showGuide)}
            className="text-xs text-zinc-400 hover:text-white cursor-pointer"
          >
            {showGuide ? 'Hide' : 'Show'}
          </button>
        </div>

        {showGuide && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
            <div className="p-3.5 rounded-xl bg-[#111111] border border-zinc-800">
              <div className="text-[11px] font-semibold text-white">STEP 1: DIRECT ANSWER</div>
              <p className="text-xs text-zinc-400 mt-1">
                Answer the question clearly in your first sentence.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#111111] border border-zinc-800">
              <div className="text-[11px] font-semibold text-white">STEP 2: EXPLANATION</div>
              <p className="text-xs text-zinc-400 mt-1">
                Explain why or how your main point works.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#111111] border border-zinc-800">
              <div className="text-[11px] font-semibold text-white">STEP 3: EXAMPLE</div>
              <p className="text-xs text-zinc-400 mt-1">
                Support your point with one concrete example.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Question Card */}
      <div className="rounded-3xl bg-white/[0.03] backdrop-blur-xl border border-white/[0.1] p-6 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-[#111111] border border-zinc-800 text-zinc-300">
            {currentQ.category} • {level}
          </span>
          <button
            onClick={handleNext}
            className="text-xs text-zinc-400 hover:text-white cursor-pointer"
          >
            Next Question →
          </button>
        </div>

        <h2 className="text-xl sm:text-2xl font-semibold text-white">{currentQ.question}</h2>

        <VoiceTextInput
          value={answer}
          onChange={setAnswer}
          disabled={loading}
          placeholder="Give a direct, structured answer..."
        />

        {error && (
          <div className="p-3 rounded-xl bg-[#111111] border border-zinc-700 text-xs text-zinc-200">
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => {
              setAnswer('');
              setResult(null);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-black hover:bg-[#111111] text-zinc-300 text-xs font-medium border border-zinc-700 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Retry
          </button>

          <MagneticButton
            onClick={handleEvaluate}
            disabled={loading}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-zinc-200 disabled:opacity-50 text-black text-sm font-medium transition cursor-pointer"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
            Evaluate Relevance
          </MagneticButton>
        </div>
      </div>

      {/* Result */}
      {result && (
        <TiltCard maxTilt={2} className="rounded-3xl bg-[#0A0A0A] border border-white/20 p-6 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`text-xs font-semibold px-3 py-1 rounded-full border ${
                result.classification === 'relevant'
                  ? 'bg-white text-black border-white'
                  : 'bg-[#111111] text-zinc-200 border-zinc-700'
              }`}
            >
              {CLASS_LABELS[result.classification] || result.classification}
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px] text-zinc-400">
              <Cpu className="w-3 h-3" />
              {result.mode === 'ai' ? 'Gemini AI Evaluation' : 'Rule-Based Fallback'}
            </span>
          </div>

          {/* Separate Content vs Speaking Scores */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-[#111111] border border-zinc-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-400">Content Evaluation</span>
                <span className="text-xl font-bold text-white tabular-nums">
                  {result.contentScore}%
                </span>
              </div>
              <p className="text-[11px] text-zinc-500">
                Relevance, completeness, organization &amp; examples
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#111111] border border-zinc-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-400">Speaking Evaluation</span>
                <span className="text-xl font-bold text-white tabular-nums">
                  {result.speakingScore}%
                </span>
              </div>
              <p className="text-[11px] text-zinc-500">
                Fluency, clarity &amp; speech continuity
              </p>
            </div>
          </div>

          <div className="space-y-2 text-sm text-zinc-300">
            <p>{result.explanation}</p>
            <p className="text-xs text-zinc-400">
              <strong className="text-white">How to improve:</strong> {result.improvement}
            </p>
            <p className="text-xs text-zinc-400 flex items-center gap-1.5">
              <Lightbulb className="w-3.5 h-3.5 text-white shrink-0" />
              <span>Hint: {result.hint}</span>
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#111111] border border-zinc-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-400">Better Sample Answer</span>
              <button
                onClick={() => {
                  onSaveExpression({
                    original: currentQ.question,
                    improved: result.sampleAnswer,
                    note: `Rapid Fire (${currentQ.category})`,
                    source: 'Rapid Fire',
                  });
                  setSaved(true);
                }}
                className="inline-flex items-center gap-1 text-xs text-zinc-300 hover:text-white cursor-pointer"
              >
                <BookmarkCheck className="w-3.5 h-3.5" />
                {saved ? 'Saved!' : 'Save Sample'}
              </button>
            </div>
            <p className="text-sm text-white leading-relaxed">{result.sampleAnswer}</p>
          </div>
        </TiltCard>
      )}
    </div>
  );
}
