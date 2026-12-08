import React from 'react';
import {
  LayoutDashboard,
  Dumbbell,
  Mic,
  Sparkles,
  BookOpen,
  BarChart3,
  Bookmark,
  Menu,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'exercises', label: '6 Exercises', icon: Dumbbell },
  { id: 'speaking', label: 'Speaking Practice', icon: Mic },
  { id: 'feedback', label: 'Smart Feedback', icon: Sparkles },
  { id: 'lessons', label: 'Structured Lessons', icon: BookOpen },
  { id: 'progress', label: 'My Progress', icon: BarChart3 },
  { id: 'saved', label: 'Saved & Profile', icon: Bookmark },
];

export default function Sidebar({ activeTab, onSelectTab, mobileOpen, setMobileOpen }) {
  return (
    <>
      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-40 h-16 bg-black/75 backdrop-blur-2xl border-b border-zinc-800/80 px-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center font-bold text-black text-xs tracking-tight shadow-[0_0_16px_rgba(255,255,255,0.18)]">
            CL
          </div>
          <span className="font-semibold text-white tracking-tight">Clario</span>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-lg text-zinc-300 hover:text-white hover:bg-white/10 transition cursor-pointer"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-30 bg-black/75 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-40 h-full w-64 bg-[#050505]/90 backdrop-blur-2xl border-r border-zinc-800/80 flex flex-col transition-transform duration-200 ease-out lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center gap-3 border-b border-zinc-800/80">
          <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center font-bold text-black text-sm tracking-tight shadow-[0_0_24px_rgba(255,255,255,0.18)]">
            CL
          </div>
          <div>
            <div className="font-semibold text-white tracking-tight leading-none">Clario</div>
            <div className="text-[11px] text-zinc-500 mt-1">AI Communication Studio</div>
          </div>
        </div>

        <nav className="flex-1 p-3.5 space-y-1.5 overflow-y-auto">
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
                className={`group w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-white text-black shadow-[0_2px_18px_rgba(255,255,255,0.18)]'
                    : 'text-zinc-400 hover:text-white hover:bg-white/[0.06] border border-transparent hover:border-zinc-800/80'
                }`}
              >
                <Icon
                  className={`w-4 h-4 transition-transform duration-200 group-hover:scale-110 ${
                    isActive ? 'text-black' : 'text-zinc-400 group-hover:text-white'
                  }`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3.5 border-t border-zinc-800/80">
          <div className="rounded-xl bg-white/[0.03] backdrop-blur-md border border-zinc-800/80 p-3.5">
            <div className="text-xs font-medium text-white">Prototype Mode</div>
            <p className="text-[11px] text-zinc-500 mt-1 leading-relaxed">
              6 Exercises • 3 Adaptive Levels • Local Progress
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
