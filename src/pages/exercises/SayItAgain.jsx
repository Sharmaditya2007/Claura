import React, { useState } from 'react';
import { RefreshCw, RotateCcw, Loader2, BookmarkCheck, Cpu, ArrowRight } from 'lucide-react';
import { SAY_IT_AGAIN_ITEMS } from '../../data/exercises';
import VoiceTextInput from '../../components/VoiceTextInput';
import TiltCard from '../../components/TiltCard';
import MagneticButton from '../../components/MagneticButton';

const CLASS_BADGES = {
  exact_repetition: 'Exact Repetition',
  minor_word_changes: 'Minor Word Changes',
  correct_rephrasing: 'Correct Rephrasing',
  meaning_changed: 'Meaning Changed',
  incorrect_or_unclear: 'Incorrect or Unclear',
};

export default function SayItAgain({ level, onRecordAttempt, onSaveExpression }) {
  const items = SAY_IT_AGAIN_ITEMS[level] || SAY_IT_AGAIN_ITEMS.Beginner;
  const [idx, setIdx] = useState(0);
  const current = items[idx % items.length];

  const [attempt, setAttempt] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [savedAlt, setSavedAlt] = useState(null);

  const handleEvaluate = async () => {
    if (!attempt.trim()) {
      setError('Please record or type your rephrased sentence first.');
      return;
    }
    setLoading(true);
    setError('');
    setSavedAlt(null);

    try {
      const res = await fetch('/api/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'say_it_again',
          payload: {
            original: current.original,
            attempt: attempt.trim(),
            difficulty: level,
            alternatives: current.alternatives,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Evaluation failed.');
      setResult(data);

      onRecordAttempt({
        exerciseId: 'say_it_again',
        exerciseName: 'Say It Again',
        level,
        score: data.score,
        skills: {
          vocabulary: data.score,
          grammar: data.score,
          expression: data.score,
        },
        summary: CLASS_BADGES[data.classification] || data.classification,
      });
    } catch (err) {
      setError(err.message || 'Could not evaluate rephrasing.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-white/[0.03] backdrop-blur-xl border border-white/[0.1] p-6 sm:p-7 space-y-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-[#111111] border border-zinc-800 text-zinc-300">
            Say It Again • {level}
          </span>
          <button
            onClick={() => {
              setIdx((i) => (i + 1) % items.length);
              setAttempt('');
              setResult(null);
              setError('');
            }}
            className="text-xs text-zinc-400 hover:text-white cursor-pointer"
          >
            Next Sentence →
          </button>
        </div>

        <div className="space-y-1.5">
          <div className="text-xs text-zinc-400">
            Express the same meaning below using different words:
          </div>
          <div className="p-4 rounded-2xl bg-[#111111] border border-zinc-800 text-lg font-medium text-white">
            &ldquo;{current.original}&rdquo;
          </div>
        </div>

        <VoiceTextInput
          value={attempt}
          onChange={setAttempt}
          disabled={loading}
          placeholder="Rephrase the sentence in your own words..."
          rows={3}
        />

        {error && (
          <div className="p-3 rounded-xl bg-[#111111] border border-zinc-700 text-xs text-zinc-200">
            {error}
          </div>
        )}

        <div className="flex items-center justify-between">
          <button
            onClick={() => {
              setAttempt('');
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
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-zinc-200 disabled:opacity-50 text-black text-sm font-medium cursor-pointer"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            Check Rephrasing
          </MagneticButton>
        </div>
      </div>

      {result && (
        <TiltCard maxTilt={2} className="rounded-3xl bg-[#0A0A0A] border border-white/20 p-6 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span
                className={`text-xs font-semibold px-3 py-1 rounded-full border ${
                  result.classification === 'correct_rephrasing'
                    ? 'bg-white text-black border-white'
                    : 'bg-[#111111] text-zinc-200 border-zinc-700'
                }`}
              >
                {CLASS_BADGES[result.classification] || result.classification}
              </span>
              <span className="text-sm font-semibold text-white tabular-nums">
                Score: {result.score}%
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[11px] text-zinc-400">
              <Cpu className="w-3 h-3" />
              {result.mode === 'ai' ? 'Gemini AI Evaluation' : 'Rule-Based Fallback'}
            </span>
          </div>

          <p className="text-sm text-zinc-200 leading-relaxed">{result.feedback}</p>

          {result.vocabularyHighlight && (
            <div className="p-4 rounded-2xl bg-[#111111] border border-zinc-800 space-y-2">
              <div className="text-xs font-semibold text-white">Vocabulary Improvement</div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-zinc-400 line-through">
                  {result.vocabularyHighlight.original}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-zinc-500" />
                <span className="text-white font-medium">
                  {result.vocabularyHighlight.improved}
                </span>
              </div>
              <p className="text-xs text-zinc-400">{result.vocabularyHighlight.explanation}</p>
            </div>
          )}

          <div className="space-y-2">
            <div className="text-xs font-semibold text-zinc-300">Alternative Expressions</div>
            <div className="space-y-2">
              {(result.alternatives || []).map((alt, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-xl bg-[#111111] border border-zinc-800 flex items-center justify-between gap-3"
                >
                  <span className="text-sm text-white">{alt}</span>
                  <button
                    onClick={() => {
                      onSaveExpression({
                        original: current.original,
                        improved: alt,
                        note: 'Say It Again alternative',
                        source: 'Say It Again',
                      });
                      setSavedAlt(i);
                    }}
                    className="inline-flex items-center gap-1 text-xs text-zinc-300 hover:text-white shrink-0 cursor-pointer"
                  >
                    <BookmarkCheck className="w-3.5 h-3.5" />
                    {savedAlt === i ? 'Saved!' : 'Save'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </TiltCard>
      )}
    </div>
  );
}
