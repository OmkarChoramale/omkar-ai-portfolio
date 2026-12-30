import { useState } from 'react';
import { Command, Layers, Menu, X } from 'lucide-react';
import { CHAPTERS, PROFILE, SCENE_MODES, SceneMode, THEMES, ThemeId } from '../data/portfolio';

interface NavbarProps {
  activeSection: string;
  themeId: ThemeId;
  sceneMode: SceneMode;
  onThemeChange: (id: ThemeId) => void;
  onSceneModeChange: (mode: SceneMode) => void;
  onNavigate: (id: string) => void;
  onOpenCommand: () => void;
}

export default function Navbar({
  activeSection,
  themeId,
  sceneMode,
  onThemeChange,
  onSceneModeChange,
  onNavigate,
  onOpenCommand,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-30 px-4 pt-4 sm:px-6">
      <nav className="glass mx-auto flex max-w-6xl items-center justify-between rounded-2xl px-4 py-2.5 sm:px-5">
        {/* Monogram */}
        <button
          onClick={() => onNavigate('hero')}
          className="group flex items-center gap-2.5 text-left"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-accent/40 bg-accent/10 font-mono text-xs font-bold text-accent transition group-hover:scale-105">
            {PROFILE.monogram}
          </span>
          <span className="hidden font-display text-sm font-semibold tracking-wide text-white sm:inline">
            OMKAR<span className="text-accent">.AI</span>
          </span>
        </button>

        {/* Desktop chapter links */}
        <div className="hidden items-center gap-1 lg:flex">
          {CHAPTERS.slice(1).map((c) => {
            const active = activeSection === c.id;
            return (
              <button
                key={c.id}
                onClick={() => onNavigate(c.id)}
                className={`rounded-xl px-3 py-1.5 font-mono text-[11px] tracking-wider transition ${
                  active
                    ? 'bg-accent/15 text-accent ring-1 ring-accent/35'
                    : 'text-slate-400 hover:bg-white/[0.05] hover:text-white'
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>

        {/* Right Controls: Live 3D Energy Switcher + Ctrl+K */}
        <div className="flex items-center gap-2">
          <div
            className="hidden items-center gap-1 rounded-xl border border-white/10 bg-black/30 p-1 sm:flex"
            aria-label="3D Color Energy Mode"
          >
            {(Object.keys(THEMES) as ThemeId[]).map((id) => {
              const t = THEMES[id];
              const isSelected = themeId === id;
              return (
                <button
                  key={id}
                  onClick={() => onThemeChange(id)}
                  title={`${t.label} 3D Shader Mode`}
                  className={`flex h-6 items-center gap-1.5 rounded-lg px-2 font-mono text-[10px] transition ${
                    isSelected ? 'bg-white/10 text-white' : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: t.accentHex, boxShadow: isSelected ? `0 0 8px ${t.accentHex}` : 'none' }}
                  />
                  <span className="hidden md:inline">{t.label}</span>
                </button>
              );
            })}
          </div>

          <button
            onClick={onOpenCommand}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5 font-mono text-[11px] text-slate-300 transition hover:border-accent/45 hover:text-accent"
            aria-label="Open Command Terminal"
          >
            <Command className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">K</span>
          </button>

          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded-xl border border-white/10 bg-white/[0.04] p-2 text-slate-300 lg:hidden"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="glass-strong mx-auto mt-2 max-w-6xl rounded-2xl p-3 lg:hidden">
          <div className="grid grid-cols-2 gap-1.5">
            {CHAPTERS.map((c) => (
              <button
                key={c.id}
                onClick={() => {
                  onNavigate(c.id);
                  setMobileOpen(false);
                }}
                className={`rounded-xl px-3 py-2 text-left font-mono text-xs transition ${
                  activeSection === c.id
                    ? 'bg-accent/15 text-accent'
                    : 'text-slate-300 hover:bg-white/[0.05]'
                }`}
              >
                <span className="mr-2 opacity-50">{c.code}</span>
                {c.label}
              </button>
            ))}
          </div>
          <div className="mt-3 border-t border-white/10 pt-3">
            <div className="mb-2 font-mono text-[10px] uppercase tracking-widest text-slate-500">
              Color Theme
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {(Object.keys(THEMES) as ThemeId[]).map((id) => (
                <button
                  key={id}
                  onClick={() => onThemeChange(id)}
                  className={`flex items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 font-mono text-[10px] ${
                    themeId === id ? 'border-accent/50 bg-accent/10 text-white' : 'border-white/10 text-slate-400'
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: THEMES[id].accentHex }}
                  />
                  {THEMES[id].label}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-3 border-t border-white/10 pt-3">
            <div className="mb-2 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-slate-500">
              <Layers className="h-3 w-3 text-accent" />
              3D Background Theme
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {SCENE_MODES.map((m) => (
                <button
                  key={m.id}
                  onClick={() => {
                    onSceneModeChange(m.id);
                    setMobileOpen(false);
                  }}
                  className={`rounded-lg border px-2 py-1.5 font-mono text-[10px] ${
                    sceneMode === m.id
                      ? 'border-accent bg-accent text-[#041016] font-semibold'
                      : 'border-white/10 text-slate-300'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
