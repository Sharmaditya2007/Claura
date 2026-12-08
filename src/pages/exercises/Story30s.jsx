import React, { useState, useEffect } from 'react';
import { Timer, Play, RotateCcw, Sparkles, Loader2, Cpu } from 'lucide-react';
import { STORY_30S_PROMPTS } from '../../data/exercises';
import VoiceTextInput from '../../components/VoiceTextInput';
import TiltCard from '../../components/TiltCard';
import MagneticButton from '../../components/MagneticButton';

export default function Story30s({ level, onRecordAttempt }) {
  const prompts = STORY_30S_PROMPTS[level] || STORY_30S_PROMPTS.Beginner;
  const [idx, setIdx] = useState(0);
  const current = prompts[idx % prompts.length];

  const [secondsLeft, setSecondsLeft] = useState(30);
  const [timerRunning, setTimerRunning] = useState(false);
  const [story, setStory] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!timerRunning) return;
    if (secondsLeft <= 0) {
      setTimerRunning(false);
      return;
    }
    const id = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [timerRunning, secondsLeft]);

  const handleEvaluate = async () => {
    if (!story.trim()) {
      setError('Please record or type your story before evaluating.');
      return;
    }
    setTimerRunning(false);
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'story_30s',
          payload: {
            prompt: current.prompt,
            difficulty: level,
            response: story.trim(),
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to evaluate story.');
      setResult(data);

      onRecordAttempt({
        exerciseId: 'story_30s',
        exerciseName: '30s Story',
        level,
        score: data.score,
        skills: {
          fluency: data.metrics.fluency,
          clarity: data.metrics.clarity,
          vocabulary: data.metrics.vocabulary,
          grammar: data.metrics.grammar,
        },
        summary: `30s Story (${level})`,
      });
    } catch (err) {
      setError(err.message || 'Evaluation failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setTimerRunning(false);
    setSecondsLeft(30);
    setStory('');
    setResult(null);
    setError('');
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-white/[0.03] backdrop-blur-xl border border-white/[0.1] p-6 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-[#111111] border border-zinc-800 text-zinc-300">
            30s Story • {level}
          </span>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-black text-xs font-semibold tabular-nums">
              <Timer className="w-3.5 h-3.5" />
              {secondsLeft}s
            </span>
            <button
              onClick={() => {
                setIdx((i) => (i + 1) % prompts.length);
                handleReset();
              }}
              className="text-xs text-zinc-400 hover:text-white cursor-pointer"
            >
              Next Prompt →
            </button>
          </div>
        </div>

        <h2 className="text-xl font-semibold text-white">{current.prompt}</h2>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              setSecondsLeft(30);
              setTimerRunning(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-white text-xs font-medium border border-white/15 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            {timerRunning ? 'Restart 30s Timer' : 'Start 30s Timer'}
          </button>
        </div>

        <VoiceTextInput
          value={story}
          onChange={setStory}
          disabled={loading}
          placeholder="Tell your 30-second story with a beginning, middle, and ending..."
          rows={4}
        />

        {error && (
          <div className="p-3 rounded-xl bg-[#111111] border border-zinc-700 text-xs text-zinc-200">
            {error}
          </div>
        )}

        <div className="flex items-center justify-between">
          <button
            onClick={handleReset}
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
            Evaluate Story
          </MagneticButton>
        </div>
      </div>

      {result && (
        <TiltCard maxTilt={2} className="rounded-3xl bg-[#0A0A0A] border border-white/20 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">Story Score: {result.score}%</h3>
            <span className="inline-flex items-center gap-1.5 text-[11px] text-zinc-400">
              <Cpu className="w-3 h-3" />
              {result.mode === 'ai' ? 'Gemini AI Evaluation' : 'Rule-Based Fallback'}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {Object.entries(result.metrics || {}).map(([k, v]) => (
              <div key={k} className="p-3 rounded-xl bg-[#111111] border border-zinc-800 text-center">
                <div className="text-[11px] text-zinc-400 capitalize">{k}</div>
                <div className="text-base font-semibold text-white tabular-nums">{v}%</div>
              </div>
            ))}
          </div>
          <p className="text-sm text-zinc-300">{result.assessment}</p>
          <p className="text-xs text-zinc-400">{result.suggestion}</p>
        </TiltCard>
      )}
    </div>
  );
}
