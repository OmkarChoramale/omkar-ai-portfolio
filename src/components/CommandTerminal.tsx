import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Briefcase,
  Code2,
  Copy,
  Layers,
  Mail,
  Palette,
  Search,
  Sparkles,
  Terminal,
  X,
} from 'lucide-react';
import {
  CERTIFICATIONS,
  CHAPTERS,
  PROFILE,
  PROJECTS,
  SCENE_MODES,
  SceneMode,
  THEMES,
  ThemeId,
} from '../data/portfolio';

interface CommandTerminalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (sectionId: string) => void;
  onThemeChange: (id: ThemeId) => void;
  onSceneModeChange: (mode: SceneMode) => void;
  onSelectProject: (projectId: string) => void;
  onCopyEmail: () => void;
}

const PRESET_PROMPTS = [
  { label: 'AI programs completed', reply: 'Omkar completed Microsoft Frontier AI Program, OpenAI Codex API Program, Google Gemini AI Builder & Deployment Program, plus Microsoft Certified: GitHub Copilot (GH-300) and Agentic AI on Google Cloud.' },
  { label: 'Current role', reply: 'Fullstack Developer at Cognizant (Feb 2026 – Present), building Java/Spring Boot microservices, React interfaces, and deploying ML & LLM pipelines.' },
  { label: 'Best AI metrics', reply: '95% plant disease classification accuracy (LeafGuard Vision CNN + Transfer Learning) and 75.0% overall / 83.5% real-gap OOS morning-open accuracy across 1,406 walk-forward days (Market Pro Quant AI).' },
  { label: 'Tech stack', reply: 'AI/ML: TensorFlow, OpenCV, XGBoost, LightGBM, LLMs, Gemini & Codex API. Backend: Java, Spring Boot, Spring Cloud, Python, REST/JWT. Frontend: React, TypeScript, Three.js, Tailwind. Infra: AWS, Docker, GitHub Actions, SQL/MongoDB.' },
];

export default function CommandTerminal({
  open,
  onClose,
  onNavigate,
  onThemeChange,
  onSceneModeChange,
  onSelectProject,
  onCopyEmail,
}: CommandTerminalProps) {
  const [query, setQuery] = useState('');
  const [aiReply, setAiReply] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setAiReply(null);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  const actions = useMemo(() => {
    const base = [
      ...CHAPTERS.map((c) => ({
        id: `nav-${c.id}`,
        group: 'Jump To',
        label: `${c.code} · ${c.label}`,
        sub: `Scroll to #${c.id}`,
        icon: ArrowRight,
        run: () => {
          onNavigate(c.id);
          onClose();
        },
      })),
      ...PROJECTS.map((p) => ({
        id: `proj-${p.id}`,
        group: 'Projects',
        label: p.title,
        sub: `${p.metricBadge} · ${p.subtitle}`,
        icon: Code2,
        run: () => {
          onSelectProject(p.id);
          onClose();
        },
      })),
      ...SCENE_MODES.map((m) => ({
        id: `scene-${m.id}`,
        group: '3D Background',
        label: `3D Scene: ${m.label}`,
        sub: m.id === 'city' ? 'Futuristic moving colorful neon city' : m.id === 'auto' ? 'Original scroll-morphing 3D neural core' : `Lock 3D formation to ${m.label}`,
        icon: Layers,
        run: () => {
          onSceneModeChange(m.id);
          onClose();
        },
      })),
      ...Object.values(THEMES).map((t) => ({
        id: `theme-${t.id}`,
        group: '3D Energy Theme',
        label: `Switch to ${t.label} palette`,
        sub: `Re-tint WebGL shader & UI tokens`,
        icon: Palette,
        run: () => {
          onThemeChange(t.id);
          onClose();
        },
      })),
      {
        id: 'copy-email',
        group: 'Quick Actions',
        label: 'Copy email address',
        sub: PROFILE.email,
        icon: Copy,
        run: () => {
          onCopyEmail();
          onClose();
        },
      },
      {
        id: 'mail',
        group: 'Quick Actions',
        label: 'Open email composer',
        sub: `mailto:${PROFILE.email}`,
        icon: Mail,
        run: () => {
          window.location.href = `mailto:${PROFILE.email}`;
          onClose();
        },
      },
    ];
    const q = query.trim().toLowerCase();
    if (!q) return base.slice(0, 12);
    return base.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.sub.toLowerCase().includes(q) ||
        a.group.toLowerCase().includes(q)
    );
  }, [query, onNavigate, onClose, onSelectProject, onThemeChange, onSceneModeChange, onCopyEmail]);

  const matchedCerts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    return CERTIFICATIONS.filter(
      (c) => c.name.toLowerCase().includes(q) || c.issuer.toLowerCase().includes(q)
    ).slice(0, 3);
  }, [query]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-[12vh] backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="glass-strong w-full max-w-2xl overflow-hidden rounded-2xl"
          >
            {/* Header input */}
            <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
              <Terminal className="h-4 w-4 text-accent" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setAiReply(null);
                }}
                placeholder="Search projects, certs, jump sections, or ask about Omkar..."
                className="w-full bg-transparent text-sm text-white placeholder-slate-400 outline-none"
              />
              <button
                onClick={onClose}
                className="rounded-lg p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
                aria-label="Close command palette"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Quick AI brief chips */}
            <div className="flex flex-wrap gap-2 border-b border-white/5 px-5 py-3">
              {PRESET_PROMPTS.map((p) => (
                <button
                  key={p.label}
                  onClick={() => setAiReply(p.reply)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-slate-300 transition hover:border-accent/50 hover:text-accent"
                >
                  <Sparkles className="h-3 w-3 text-accent" />
                  {p.label}
                </button>
              ))}
            </div>

            {aiReply && (
              <div className="border-b border-accent/20 bg-accent/[0.06] px-5 py-3.5 text-sm leading-relaxed text-slate-100">
                <div className="mb-1 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-accent">
                  <Briefcase className="h-3 w-3" /> Verified Profile Brief
                </div>
                {aiReply}
              </div>
            )}

            {/* Results */}
            <div className="max-h-[46vh] overflow-y-auto p-2">
              {matchedCerts.length > 0 && (
                <div className="mb-2 px-2">
                  <div className="px-2 py-1.5 font-mono text-[10px] uppercase tracking-widest text-slate-500">
                    Credentials
                  </div>
                  {matchedCerts.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => {
                        onNavigate('certifications');
                        onClose();
                      }}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-white/[0.06]"
                    >
                      <Award className="h-4 w-4 shrink-0 text-accent2" />
                      <div>
                        <div className="text-sm font-medium text-white">{c.name}</div>
                        <div className="text-xs text-slate-400">{c.issuer}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {actions.length > 0 ? (
                actions.map((a) => {
                  const Icon = a.icon;
                  return (
                    <button
                      key={a.id}
                      onClick={a.run}
                      className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-white/[0.06]"
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="h-4 w-4 shrink-0 text-accent" />
                        <div>
                          <div className="text-sm font-medium text-white">{a.label}</div>
                          <div className="text-xs text-slate-400">{a.sub}</div>
                        </div>
                      </div>
                      <span className="rounded bg-white/[0.05] px-2 py-0.5 font-mono text-[10px] uppercase text-slate-400">
                        {a.group}
                      </span>
                    </button>
                  );
                })
              ) : (
                <div className="flex flex-col items-center justify-center py-10 text-center text-slate-400">
                  <Search className="mb-2 h-5 w-5 opacity-50" />
                  <p className="text-sm">No matching commands for “{query}”.</p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-white/10 px-5 py-2.5 font-mono text-[10px] text-slate-500">
              <span>ESC TO CLOSE</span>
              <span>CTRL / ⌘ + K</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
