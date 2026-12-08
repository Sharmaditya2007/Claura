import React from 'react';
import { Bookmark, Trash2, Copy, Check, User, Layers } from 'lucide-react';
import { LEARNING_LEVELS } from '../utils/storage';
import TiltCard from '../components/TiltCard';
import Reveal from '../components/Reveal';

export default function SavedExpressions({
  progress,
  onChangeLevel,
  onRemoveExpression,
}) {
  const [copiedId, setCopiedId] = React.useState(null);
  const { savedExpressions = [], level } = progress;

  const handleCopy = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <Reveal>
      <div className="space-y-8 max-w-5xl">
        <div>
          <div className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
            Personal Library &amp; Learning Profile
          </div>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em] bg-gradient-to-b from-white to-zinc-400 bg-clip-text text-transparent mt-1">
            Saved Expressions &amp; Profile
          </h1>
        </div>

        {/* Prototype Profile & Level Card */}
        <TiltCard maxTilt={2} className="rounded-3xl bg-white/[0.03] border border-white/[0.1] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/[0.08] border border-white/15 flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-sm font-semibold text-white">Local Prototype Mode</div>
                <div className="text-xs text-zinc-400">
                  Progress &amp; expressions are stored locally in your browser (no login required).
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-zinc-400" />
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0A0A0A] border border-zinc-800">
                {LEARNING_LEVELS.map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => onChangeLevel(lvl)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                      level === lvl
                        ? 'bg-white text-black'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </TiltCard>

        {/* Saved Expressions List */}
        <div className="rounded-3xl bg-[#0A0A0A] border border-zinc-800 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-white flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-white" />
              Saved Expressions ({savedExpressions.length})
            </h2>
          </div>

          {savedExpressions.length === 0 ? (
            <div className="py-10 text-center rounded-2xl bg-[#111111] border border-dashed border-zinc-800">
              <p className="text-sm text-zinc-300 font-medium">No saved expressions yet</p>
              <p className="text-xs text-zinc-500 mt-1">
                Save useful phrases from Say It Again, Boundary Builder, or Rapid Fire to review them here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {savedExpressions.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl bg-[#111111] border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-[11px] text-zinc-500">
                      <span className="px-2 py-0.5 rounded-full bg-black border border-zinc-700 text-zinc-300">
                        {item.source}
                      </span>
                      {item.note && <span>{item.note}</span>}
                    </div>
                    <div className="text-sm font-medium text-white">&ldquo;{item.improved}&rdquo;</div>
                    {item.original && (
                      <div className="text-xs text-zinc-500">From: {item.original}</div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleCopy(item.id, item.improved)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-black border border-zinc-700 text-xs text-zinc-200 hover:text-white cursor-pointer"
                    >
                      {copiedId === item.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedId === item.id ? 'Copied' : 'Copy'}
                    </button>
                    <button
                      onClick={() => onRemoveExpression(item.id)}
                      className="p-1.5 rounded-lg bg-black border border-zinc-800 text-zinc-400 hover:text-white cursor-pointer"
                      aria-label="Remove expression"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Reveal>
  );
}
