import React from 'react';
import {
  LayoutDashboard,
  Mic,
  Sparkles,
  BookOpen,
  BarChart3,
  Menu,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'speaking', label: 'Speaking Practice', icon: Mic },
  { id: 'feedback', label: 'Smart Feedback', icon: Sparkles },
  { id: 'lessons', label: 'Structured Lessons', icon: BookOpen },
  { id: 'progress', label: 'My Progress', icon: BarChart3 },
];

export default function Sidebar({ activeTab, onSelectTab, mobileOpen, setMobileOpen }) {
  return (
    <>
      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-40 h-16 bg-[#0B1120]/90 backdrop-blur-md border-b border-slate-800/80 px-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center font-bold text-white text-sm shadow-lg shadow-blue-500/20">
            L2
          </div>
          <span className="font-semibold text-white tracking-tight">Lario 2.0</span>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/70 transition"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-30 bg-black/60 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-40 h-full w-64 bg-[#0B1120] border-r border-slate-800/80 flex flex-col transition-transform duration-200 ease-out lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-6 flex items-center gap-3 border-b border-slate-800/80">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center font-bold text-white shadow-lg shadow-blue-500/25">
            L2
          </div>
          <div>
            <div className="font-semibold text-white tracking-tight leading-none">Lario 2.0</div>
            <div className="text-[11px] text-slate-400 mt-1">AI English Coach</div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectTab(item.id);
                  setMobileOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600/20 to-violet-600/15 text-white border border-blue-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-blue-400' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800/80">
          <div className="rounded-xl bg-[#0F172A] border border-slate-800 p-3.5">
            <div className="text-xs font-medium text-slate-300">Connected Learning</div>
            <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
              Speak → Review Transcript → Smart Feedback → Structured Lesson
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
