import React, { useState } from 'react';
import {
  Send,
  Flag,
  RotateCcw,
  Loader2,
  Cpu,
  MessageSquare,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { ROLEPLAY_SCENARIOS } from '../../data/exercises';
import { LEARNING_LEVELS } from '../../utils/storage';
import VoiceTextInput from '../../components/VoiceTextInput';
import TiltCard from '../../components/TiltCard';
import MagneticButton from '../../components/MagneticButton';

export default function RolePlay({ level, onRecordAttempt, onSaveSession }) {
  const [scenarioId, setScenarioId] = useState(ROLEPLAY_SCENARIOS[0].id);
  const scenario = ROLEPLAY_SCENARIOS.find((s) => s.id === scenarioId) || ROLEPLAY_SCENARIOS[0];

  const [aiRole, setAiRole] = useState(scenario.aiRoles[0]);
  const [userRole, setUserRole] = useState(scenario.userRoles[0]);
  const [difficulty, setDifficulty] = useState(level || 'Beginner');

  const [started, setStarted] = useState(false);
  const [history, setHistory] = useState([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');

  const handleScenarioChange = (id) => {
    const next = ROLEPLAY_SCENARIOS.find((s) => s.id === id) || ROLEPLAY_SCENARIOS[0];
    setScenarioId(id);
    setAiRole(next.aiRoles[0]);
    setUserRole(next.userRoles[0]);
  };

  const handleStart = () => {
    const opener = scenario.openers[difficulty] || scenario.openers.Beginner;
    setHistory([{ sender: 'ai', text: opener }]);
    setStarted(true);
    setSummary(null);
    setDraft('');
    setError('');
  };

  const handleSendTurn = async () => {
    const msg = draft.trim();
    if (!msg || loading) return;

    const updatedHistory = [...history, { sender: 'user', text: msg }];
    setHistory(updatedHistory);
    setDraft('');
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'roleplay_turn',
          payload: {
            scenario: scenario.name,
            aiRole,
            userRole,
            difficulty,
            history: updatedHistory,
            userMessage: msg,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to continue conversation.');
      setHistory([...updatedHistory, { sender: 'ai', text: data.reply }]);
    } catch (err) {
      setError(err.message || 'Could not get AI reply.');
    } finally {
      setLoading(false);
    }
  };

  const handleEndSession = async () => {
    if (history.filter((m) => m.sender === 'user').length === 0) {
      setError('Send at least one reply before ending the session.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'roleplay_summary',
          payload: {
            scenario: scenario.name,
            aiRole,
            userRole,
            difficulty,
            history,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate assessment.');
      setSummary(data);

      onRecordAttempt({
        exerciseId: 'role_play',
        exerciseName: 'Role Play',
        level: difficulty,
        score: data.overallScore,
        skills: {
          fluency: data.metrics.fluency,
          vocabulary: data.metrics.vocabulary,
          grammar: data.metrics.grammar,
          relevance: data.metrics.relevance,
          clarity: data.metrics.clarity,
          expression: data.metrics.confidence,
        },
        summary: `${scenario.name} (${aiRole} / ${userRole})`,
      });

      onSaveSession({
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        scenario: scenario.name,
        difficulty,
        overallScore: data.overallScore,
        history,
      });
    } catch (err) {
      setError(err.message || 'Could not evaluate session.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setStarted(false);
    setHistory([]);
    setSummary(null);
    setDraft('');
    setError('');
  };

  return (
    <div className="space-y-6">
      {!started ? (
        <div className="rounded-3xl bg-white/[0.03] backdrop-blur-xl border border-white/[0.1] p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-white">Configure Role Play Session</h2>
            <p className="text-xs text-zinc-400 mt-1">
              Context-aware multi-turn conversation simulator. The AI remembers your previous
              answers and stays in character.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-medium text-zinc-300">Scenario</label>
              <select
                value={scenarioId}
                onChange={(e) => handleScenarioChange(e.target.value)}
                className="w-full rounded-xl bg-[#111111] border border-zinc-800 p-3 text-sm text-white focus:outline-none focus:border-white/50"
              >
                {ROLEPLAY_SCENARIOS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-zinc-300">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full rounded-xl bg-[#111111] border border-zinc-800 p-3 text-sm text-white focus:outline-none focus:border-white/50"
              >
                {LEARNING_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-zinc-300">AI Role</label>
              <select
                value={aiRole}
                onChange={(e) => setAiRole(e.target.value)}
                className="w-full rounded-xl bg-[#111111] border border-zinc-800 p-3 text-sm text-white focus:outline-none focus:border-white/50"
              >
                {scenario.aiRoles.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-zinc-300">Your Role</label>
              <select
                value={userRole}
                onChange={(e) => setUserRole(e.target.value)}
                className="w-full rounded-xl bg-[#111111] border border-zinc-800 p-3 text-sm text-white focus:outline-none focus:border-white/50"
              >
                {scenario.userRoles.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <MagneticButton
            onClick={handleStart}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-zinc-200 text-black text-sm font-medium transition cursor-pointer"
          >
            <MessageSquare className="w-4 h-4" />
            Start Role Play
          </MagneticButton>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Active Session Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#0A0A0A] border border-zinc-800 p-4">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-2.5 py-1 rounded-full bg-white text-black font-medium">
                {scenario.name}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#111111] border border-zinc-700 text-zinc-300">
                AI: {aiRole} • You: {userRole}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#111111] border border-zinc-800 text-zinc-400">
                {difficulty}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {!summary && (
                <button
                  onClick={handleEndSession}
                  disabled={loading}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-zinc-200 text-black text-xs font-medium transition cursor-pointer disabled:opacity-50"
                >
                  <Flag className="w-3.5 h-3.5" />
                  End Session &amp; Assess
                </button>
              )}
              <button
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-black hover:bg-[#111111] text-zinc-300 text-xs font-medium border border-zinc-700 transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                New Scenario
              </button>
            </div>
          </div>

          {/* Conversation Transcript */}
          <div className="rounded-3xl bg-white/[0.025] border border-white/[0.1] p-5 sm:p-6 space-y-4 max-h-[420px] overflow-y-auto">
            {history.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${
                  msg.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <span className="text-[11px] text-zinc-500 mb-1">
                  {msg.sender === 'ai' ? aiRole : userRole}
                </span>
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-white text-black font-medium'
                      : 'bg-[#111111] border border-zinc-800 text-zinc-100'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                {aiRole} is thinking...
              </div>
            )}
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-[#111111] border border-zinc-700 text-xs text-zinc-200">
              {error}
            </div>
          )}

          {/* Reply Composer */}
          {!summary && (
            <div className="rounded-2xl bg-[#0A0A0A] border border-zinc-800 p-5 space-y-4">
              <VoiceTextInput
                value={draft}
                onChange={setDraft}
                disabled={loading}
                placeholder={`Reply as ${userRole}...`}
                rows={2}
              />
              <div className="flex justify-end">
                <MagneticButton
                  onClick={handleSendTurn}
                  disabled={loading || !draft.trim()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-zinc-200 disabled:opacity-50 text-black text-sm font-medium transition cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  Send Reply
                </MagneticButton>
              </div>
            </div>
          )}

          {/* Session Assessment */}
          {summary && (
            <TiltCard maxTilt={2} className="rounded-3xl bg-[#0A0A0A] border border-white/20 p-6 sm:p-7 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs text-zinc-400 uppercase tracking-wider">
                    Session Assessment
                  </div>
                  <h3 className="text-xl font-semibold text-white mt-0.5">
                    Overall Score: {summary.overallScore}%
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-full bg-[#111111] border border-zinc-700 text-zinc-300">
                  <Cpu className="w-3 h-3" />
                  {summary.mode === 'ai' ? 'Gemini AI Assessment' : 'Rule-Based Fallback'}
                </span>
              </div>

              <p className="text-sm text-zinc-300 leading-relaxed">{summary.overallPerformance}</p>

              {/* 7-Metric Breakdown */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
                {Object.entries(summary.metrics || {}).map(([key, val]) => (
                  <div
                    key={key}
                    className="p-3 rounded-xl bg-[#111111] border border-zinc-800 text-center"
                  >
                    <div className="text-[11px] text-zinc-400 capitalize">
                      {key.replace(/([A-Z])/g, ' $1')}
                    </div>
                    <div className="text-lg font-semibold text-white mt-1 tabular-nums">
                      {val}%
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-[#111111] border border-zinc-800 space-y-2">
                  <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Strengths
                  </div>
                  <ul className="text-xs text-zinc-300 space-y-1 list-disc list-inside">
                    {(summary.strengths || []).map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-2xl bg-[#111111] border border-zinc-800 space-y-2">
                  <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Areas to Improve
                  </div>
                  <ul className="text-xs text-zinc-300 space-y-1 list-disc list-inside">
                    {(summary.mistakes || []).map((m, i) => (
                      <li key={i}>{m}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </TiltCard>
          )}
        </div>
      )}
    </div>
  );
}
