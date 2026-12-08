import React, { useState } from 'react';
import { Shield, RotateCcw, Loader2, Cpu, BookmarkCheck } from 'lucide-react';
import { BOUNDARY_SCENARIOS } from '../../data/exercises';
import VoiceTextInput from '../../components/VoiceTextInput';
import TiltCard from '../../components/TiltCard';
import MagneticButton from '../../components/MagneticButton';

export default function BoundaryBuilder({ level, onRecordAttempt, onSaveExpression }) {
  const scenarios = BOUNDARY_SCENARIOS[level] || BOUNDARY_SCENARIOS.Beginner;
  const [idx, setIdx] = useState(0);
  const current = scenarios[idx % scenarios.length];

  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [savedStyle, setSavedStyle] = useState(null);

  const handleEvaluate = async () => {
    if (!response.trim()) {
      setError('Please record or type your boundary response first.');
      return;
    }
    setLoading(true);
    setError('');
    setSavedStyle(null);

    try {
      const res = await fetch('/api/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'boundary_builder',
          payload: {
            scenario: current.title,
            context: current.context,
            response: response.trim(),
            styles: current.styles,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Evaluation failed.');
      setResult(data);

      onRecordAttempt({
        exerciseId: 'boundary_builder',
        exerciseName: 'Boundary Builder',
        level,
        score: data.overallScore,
        skills: {
          clarity: data.metrics.clarity,
          relevance: data.metrics.relevance,
          expression: data.metrics.assertiveness,
        },
        summary: `${current.category}: ${data.overallScore}%`,
      });
    } catch (err) {
      setError(err.message || 'Could not evaluate boundary response.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-white/[0.03] backdrop-blur-xl border border-white/[0.1] p-6 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-[#111111] border border-zinc-800 text-zinc-300">
            {current.category} • {level}
          </span>
          {scenarios.length > 1 && (
            <button
              onClick={() => {
                setIdx((i) => (i + 1) % scenarios.length);
                setResponse('');
                setResult(null);
              }}
              className="text-xs text-zinc-400 hover:text-white cursor-pointer"
            >
              Next Scenario →
            </button>
          )}
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-semibold text-white">{current.title}</h2>
          <p className="text-sm text-zinc-300 leading-relaxed bg-[#111111] p-4 rounded-2xl border border-zinc-800">
            {current.context}
          </p>
        </div>

        <VoiceTextInput
          value={response}
          onChange={setResponse}
          disabled={loading}
          placeholder="How would you set a clear, respectful boundary here?"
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
              setResponse('');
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
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4" />}
            Evaluate Boundary
          </MagneticButton>
        </div>
      </div>

      {result && (
        <TiltCard maxTilt={2} className="rounded-3xl bg-[#0A0A0A] border border-white/20 p-6 sm:p-7 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">
              Boundary Score: {result.overallScore}%
            </h3>
            <span className="inline-flex items-center gap-1.5 text-[11px] text-zinc-400">
              <Cpu className="w-3 h-3" />
              {result.mode === 'ai' ? 'Gemini AI Evaluation' : 'Rule-Based Fallback'}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {Object.entries(result.metrics || {}).map(([k, v]) => (
              <div key={k} className="p-3 rounded-xl bg-[#111111] border border-zinc-800 text-center">
                <div className="text-[11px] text-zinc-400 capitalize">{k}</div>
                <div className="text-base font-semibold text-white tabular-nums">{v}%</div>
              </div>
            ))}
          </div>

          <p className="text-sm text-zinc-300">{result.assessment}</p>
          <p className="text-xs text-zinc-400">
            <strong className="text-white">Improvement tip:</strong> {result.improvement}
          </p>

          {/* Compare Three Communication Styles */}
          <div className="space-y-3 pt-2">
            <div className="text-xs font-semibold text-white uppercase tracking-wider">
              Compare Three Communication Styles
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {Object.entries(current.styles).map(([styleName, text]) => (
                <div
                  key={styleName}
                  className="p-4 rounded-2xl bg-[#111111] border border-zinc-800 flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                      {styleName}
                    </div>
                    <p className="text-xs text-white leading-relaxed">&ldquo;{text}&rdquo;</p>
                  </div>
                  <button
                    onClick={() => {
                      onSaveExpression({
                        original: current.title,
                        improved: text,
                        note: `Boundary Builder (${styleName})`,
                        source: 'Boundary Builder',
                      });
                      setSavedStyle(styleName);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-white cursor-pointer"
                  >
                    <BookmarkCheck className="w-3 h-3" />
                    {savedStyle === styleName ? 'Saved!' : 'Save phrase'}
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
