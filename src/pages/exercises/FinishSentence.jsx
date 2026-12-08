import React, { useState } from 'react';
import { PenLine, RotateCcw, Sparkles, Loader2, Cpu } from 'lucide-react';
import { FINISH_SENTENCE_ITEMS } from '../../data/exercises';
import VoiceTextInput from '../../components/VoiceTextInput';
import TiltCard from '../../components/TiltCard';
import MagneticButton from '../../components/MagneticButton';

export default function FinishSentence({ level, onRecordAttempt }) {
  const items = FINISH_SENTENCE_ITEMS[level] || FINISH_SENTENCE_ITEMS.Beginner;
  const [idx, setIdx] = useState(0);
  const current = items[idx % items.length];

  const [completion, setCompletion] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleEvaluate = async () => {
    if (!completion.trim()) {
      setError('Please complete the sentence before evaluating.');
      return;
    }
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'finish_sentence',
          payload: {
            prompt: current.stem,
            difficulty: level,
            response: `${current.stem.replace(/\.\.\.$/, '')} ${completion.trim()}`,
            sampleCompletion: current.sampleCompletion,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Evaluation failed.');
      setResult(data);

      onRecordAttempt({
        exerciseId: 'finish_sentence',
        exerciseName: 'Finish Sentence',
        level,
        score: data.score,
        skills: {
          grammar: data.metrics.grammar,
          clarity: data.metrics.clarity,
          vocabulary: data.metrics.vocabulary,
        },
        summary: `Finish Sentence (${level})`,
      });
    } catch (err) {
      setError(err.message || 'Could not evaluate sentence completion.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-white/[0.03] backdrop-blur-xl border border-white/[0.1] p-6 sm:p-7 space-y-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-[#111111] border border-zinc-800 text-zinc-300">
            Finish Sentence • {level}
          </span>
          <button
            onClick={() => {
              setIdx((i) => (i + 1) % items.length);
              setCompletion('');
              setResult(null);
              setError('');
            }}
            className="text-xs text-zinc-400 hover:text-white cursor-pointer"
          >
            Next Prompt →
          </button>
        </div>

        <div className="p-4 rounded-2xl bg-[#111111] border border-zinc-800 flex items-start gap-3">
          <PenLine className="w-4 h-4 text-white shrink-0 mt-1" />
          <span className="text-lg font-medium text-white">{current.stem}</span>
        </div>

        <VoiceTextInput
          value={completion}
          onChange={setCompletion}
          disabled={loading}
          placeholder="Complete the sentence naturally..."
          rows={2}
        />

        {error && (
          <div className="p-3 rounded-xl bg-[#111111] border border-zinc-700 text-xs text-zinc-200">
            {error}
          </div>
        )}

        <div className="flex items-center justify-between">
          <button
            onClick={() => {
              setCompletion('');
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
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            Evaluate Completion
          </MagneticButton>
        </div>
      </div>

      {result && (
        <TiltCard maxTilt={2} className="rounded-3xl bg-[#0A0A0A] border border-white/20 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">Completion Score: {result.score}%</h3>
            <span className="inline-flex items-center gap-1.5 text-[11px] text-zinc-400">
              <Cpu className="w-3 h-3" />
              {result.mode === 'ai' ? 'Gemini AI Evaluation' : 'Rule-Based Fallback'}
            </span>
          </div>
          <p className="text-sm text-zinc-300">{result.assessment}</p>
          <p className="text-xs text-zinc-400">{result.suggestion}</p>
        </TiltCard>
      )}
    </div>
  );
}
