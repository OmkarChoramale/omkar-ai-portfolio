import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Lenis from 'lenis';
import {
  ArrowDown,
  ArrowUpRight,
  Award,
  Briefcase,
  Check,
  Copy,
  Download,
  ExternalLink,
  Github,
  GraduationCap,
  Layers,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Send,
  Sparkles,
  Terminal,
} from 'lucide-react';
import NeuralStage from './scene/NeuralStage';
import Navbar from './components/Navbar';
import ScrollSpine from './components/ScrollSpine';
import TiltCard from './components/TiltCard';
import ProjectModal from './components/ProjectModal';
import CommandTerminal from './components/CommandTerminal';
import {
  CERTIFICATIONS,
  CertCategory,
  CHAPTERS,
  EDUCATION,
  EXPERIENCE,
  MARQUEE_ITEMS,
  PROFILE,
  PROJECTS,
  ProjectCategory,
  ProjectItem,
  SCENE_MODES,
  SceneMode,
  SKILL_DOMAINS,
  THEMES,
  ThemeId,
} from './data/portfolio';

const reveal = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.16 },
  transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] as const },
};

function SectionHeader({
  code,
  label,
  title,
  accentWord,
  subtitle,
}: {
  code: string;
  label: string;
  title: string;
  accentWord: string;
  subtitle?: string;
}) {
  return (
    <motion.div {...reveal} className="mb-12 max-w-2xl">
      <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/[0.06] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
        <span>{code}</span>
        <span className="opacity-40">/</span>
        <span>{label}</span>
      </div>
      <h2 className="font-display text-3xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl">
        {title} <span className="text-gradient">{accentWord}</span>
      </h2>
      {subtitle && (
        <p className="mt-4 text-[15px] leading-relaxed text-slate-400">{subtitle}</p>
      )}
    </motion.div>
  );
}

export default function App() {
  const [themeId, setThemeId] = useState<ThemeId>(() => {
    try {
      const saved = localStorage.getItem('oc_theme') as ThemeId | null;
      return saved && saved in THEMES ? saved : 'quantum';
    } catch {
      return 'quantum';
    }
  });
  const [sceneMode, setSceneMode] = useState<SceneMode>(() => {
    try {
      const saved = localStorage.getItem('oc_scene_v2') as SceneMode | null;
      return saved && SCENE_MODES.some((m) => m.id === saved) ? saved : 'city';
    } catch {
      return 'city';
    }
  });
  const [activeSection, setActiveSection] = useState<string>('hero');

  useEffect(() => {
    try {
      localStorage.setItem('oc_theme', themeId);
    } catch {}
  }, [themeId]);

  useEffect(() => {
    try {
      localStorage.setItem('oc_scene_v2', sceneMode);
    } catch {}
  }, [sceneMode]);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [projectFilter, setProjectFilter] = useState<ProjectCategory>('ALL');
  const [certFilter, setCertFilter] = useState<CertCategory>('ALL');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [commandOpen, setCommandOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });

  const scrollProgressRef = useRef(0);
  const lenisRef = useRef<Lenis | null>(null);

  const theme = THEMES[themeId];

  // Sync CSS custom properties whenever the user switches 3D energy mode
  useEffect(() => {
    const r = document.documentElement;
    r.style.setProperty('--accent-rgb', theme.accentRgb);
    r.style.setProperty('--accent2-rgb', theme.accent2Rgb);
    r.style.setProperty('--accent3-rgb', theme.accent3Rgb);
  }, [theme]);

  // Lenis inertial smooth scroll + live progress telemetry for Three.js
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    const updateProgress = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, window.scrollY / max));
      scrollProgressRef.current = p;
      setScrollProgress(p);
    };

    lenis.on('scroll', updateProgress);
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);
    updateProgress();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
      lenis.destroy();
    };
  }, []);

  // Track active section with IntersectionObserver
  useEffect(() => {
    const els = CHAPTERS.map((c) => document.getElementById(c.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { threshold: [0.22, 0.45, 0.65], rootMargin: '-12% 0px -25% 0px' }
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  // Global keyboard shortcut: Ctrl+K / Cmd+K
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setCommandOpen(false);
        setSelectedProject(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  }, []);

  const navigate = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -64, duration: 1.1 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const copyText = useCallback(
    async (value: string, label: string) => {
      try {
        await navigator.clipboard.writeText(value);
        showToast(`${label} copied to clipboard`);
      } catch {
        showToast(`${label}: ${value}`);
      }
    },
    [showToast]
  );

  const filteredProjects = useMemo(() => {
    if (projectFilter === 'ALL') return PROJECTS;
    return PROJECTS.filter((p) => p.category === projectFilter);
  }, [projectFilter]);

  const filteredCerts = useMemo(() => {
    if (certFilter === 'ALL') return CERTIFICATIONS;
    return CERTIFICATIONS.filter((c) => c.category === certFilter);
  }, [certFilter]);

  const flagshipPrograms = useMemo(
    () => CERTIFICATIONS.filter((c) => c.category === 'FLAGSHIP_AI'),
    []
  );

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(
      `Portfolio Inquiry from ${contactForm.name || 'Visitor'}`
    );
    const body = encodeURIComponent(
      `${contactForm.message}\n\n— ${contactForm.name} (${contactForm.email})`
    );
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
    showToast('Opening your email client with the message');
  };

  return (
    <div data-scene={sceneMode} className="relative min-h-screen bg-obsidian text-[#e6edf7]">
      {/* Fixed 3D WebGL Neural Core Stage */}
      <NeuralStage theme={theme} sceneMode={sceneMode} scrollProgressRef={scrollProgressRef} />
      <div className="stage-vignette" />
      <div className="grain-overlay" />

      {/* Live 3D Background Geometry Switcher (Bottom-Left, works on mobile & desktop) */}
      <div
        aria-label="3D Background Scene Mode"
        className="glass fixed bottom-4 left-1/2 z-20 flex max-w-[94vw] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-full px-2 py-1.5 lg:bottom-5 lg:left-5 lg:translate-x-0"
      >
        <span className="hidden items-center gap-1 pl-2 pr-1 font-mono text-[10px] uppercase tracking-wider text-slate-400 sm:inline-flex">
          <Layers className="h-3 w-3 text-accent" />
          3D BG
        </span>
        {SCENE_MODES.map((m) => {
          const active = sceneMode === m.id;
          return (
            <button
              key={m.id}
              onClick={() => setSceneMode(m.id)}
              className={`whitespace-nowrap rounded-full px-2.5 py-1 font-mono text-[10px] tracking-wider transition ${
                active
                  ? 'bg-accent text-[#041016] font-semibold'
                  : 'text-slate-400 hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              {m.label}
            </button>
          );
        })}
      </div>

      {/* Top Glass Navigation */}
      <Navbar
        activeSection={activeSection}
        themeId={themeId}
        sceneMode={sceneMode}
        onThemeChange={setThemeId}
        onSceneModeChange={setSceneMode}
        onNavigate={navigate}
        onOpenCommand={() => setCommandOpen(true)}
      />

      {/* Right Scroll Chapter Spine */}
      <ScrollSpine
        activeSection={activeSection}
        progress={scrollProgress}
        onNavigate={navigate}
      />

      {/* MAIN CONTENT LAYER */}
      <main className="relative z-10">
        {/* ================= 01 HERO ================= */}
        <section
          id="hero"
          className="relative flex min-h-screen items-center px-5 pb-20 pt-28 sm:px-8"
        >
          <div className="mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-7"
            >
              {/* Live status pill */}
              <div className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-black/45 px-4 py-1.5 backdrop-blur-md">
                <span className="signal-dot h-2 w-2 rounded-full bg-accent shadow-[0_0_10px_rgb(var(--accent-rgb))]" />
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-200">
                  {PROFILE.availability}
                </span>
                <span className="hidden text-slate-600 sm:inline">•</span>
                <span className="hidden font-mono text-[11px] text-slate-400 sm:inline">
                  {PROFILE.location}
                </span>
              </div>

              {/* Monumental Display Headline */}
              <h1 className="font-display text-[clamp(3rem,8.4vw,6.8rem)] font-bold leading-[0.94] tracking-[-0.035em] text-white">
                {PROFILE.firstName}
                <br />
                <span className="text-gradient">{PROFILE.lastName}</span>
              </h1>

              <p className="mt-5 font-mono text-xs uppercase tracking-[0.26em] text-accent2/95 sm:text-sm">
                {PROFILE.tagline}
              </p>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                {PROFILE.heroLead}
              </p>

              {/* Hero CTAs */}
              <div className="mt-9 flex flex-wrap items-center gap-3.5">
                <button
                  onClick={() => navigate('projects')}
                  className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-[#041016] shadow-[0_0_32px_-6px_rgb(var(--accent-rgb)/0.8)] transition hover:scale-[1.02] hover:brightness-110"
                >
                  Explore Systems
                  <ArrowUpRight className="h-4 w-4" />
                </button>
                <a
                  href={PROFILE.links.resume}
                  download="Omkar-Choramale-Resume.pdf"
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-5 py-3 text-sm font-medium text-white backdrop-blur-md transition hover:border-accent/55 hover:text-accent"
                >
                  <Download className="h-4 w-4" />
                  Resume PDF
                </a>
                <button
                  onClick={() => setCommandOpen(true)}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/40 px-4 py-3 font-mono text-xs text-slate-300 backdrop-blur-md transition hover:border-accent/45 hover:text-accent"
                >
                  <Terminal className="h-3.5 w-3.5" />
                  Ask AI Index (⌘K)
                </button>
                <button
                  onClick={() => setSceneMode(sceneMode === 'city' ? 'auto' : 'city')}
                  className="inline-flex items-center gap-2 rounded-full border border-accent2/45 bg-accent2/10 px-4 py-3 font-mono text-xs font-semibold text-accent2 backdrop-blur-md transition hover:bg-accent2/20"
                >
                  <Layers className="h-3.5 w-3.5" />
                  {sceneMode === 'city' ? 'Switch to Neural Core 3D' : 'Switch to Neon City 3D'}
                </button>
              </div>

              {/* Quick Socials */}
              <div className="mt-10 flex flex-wrap items-center gap-5 text-sm text-slate-400">
                <a
                  href={PROFILE.links.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 transition hover:text-accent"
                >
                  <Github className="h-4 w-4" />
                  GitHub
                </a>
                <a
                  href={PROFILE.links.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 transition hover:text-accent"
                >
                  <Linkedin className="h-4 w-4" />
                  LinkedIn
                </a>
                <button
                  onClick={() => copyText(PROFILE.email, 'Email')}
                  className="inline-flex items-center gap-1.5 transition hover:text-accent"
                >
                  <Mail className="h-4 w-4" />
                  {PROFILE.email}
                </button>
              </div>
            </motion.div>

            {/* Right Column: Floating 3D Isometric AI Engineer Diorama */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 26 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="relative mx-auto w-full max-w-[460px] lg:col-span-5 lg:max-w-none"
            >
              {/* Soft reactive halo behind character matching live 3D theme */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-6 rounded-full opacity-55 blur-3xl transition-colors duration-500"
                style={{
                  background: `radial-gradient(circle at 45% 40%, ${theme.accentHex}55, ${theme.accent3Hex}30 48%, transparent 72%)`,
                }}
              />

              <div className="animate-hero-float relative">
                <TiltCard intensity={8} className="overflow-hidden rounded-[2rem] border border-white/[0.06] bg-transparent shadow-none">
                  <img
                    src="./images/ai-desk-3d.jpg"
                    alt="Omkar Choramale 3D AI Engineer coding at futuristic holographic desk with AI robot companion"
                    className="avatar-mask relative z-10 aspect-square w-full scale-[1.06] object-cover select-none"
                    draggable={false}
                  />
                </TiltCard>

                {/* Subtle floating telemetry chips */}
                <div className="glass pointer-events-none absolute -left-2 top-[16%] z-20 hidden rounded-2xl px-3.5 py-2 sm:block">
                  <div className="font-mono text-[9px] uppercase tracking-widest text-slate-400">
                    Vision CNN
                  </div>
                  <div className="font-display text-sm font-bold text-accent">95% Accuracy</div>
                </div>

                <div className="glass pointer-events-none absolute -right-2 bottom-[18%] z-20 hidden rounded-2xl px-3.5 py-2 sm:block">
                  <div className="font-mono text-[9px] uppercase tracking-widest text-slate-400">
                    Quant ML OOS
                  </div>
                  <div className="font-display text-sm font-bold text-accent2">83.5% Gaps</div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Scroll cue */}
          <button
            onClick={() => navigate('about')}
            aria-label="Scroll to About"
            className="absolute bottom-7 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-slate-500 transition hover:text-accent"
          >
            <span>Scroll to Morph</span>
            <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
          </button>
        </section>

        {/* Infinite Capability Marquee */}
        <div className="relative overflow-hidden border-y border-white/[0.07] bg-black/45 py-4 backdrop-blur-md">
          <div className="animate-marquee gap-10">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
              <div
                key={`${item}-${idx}`}
                className="flex items-center gap-10 whitespace-nowrap font-mono text-xs tracking-[0.22em] text-slate-300"
              >
                <span>{item}</span>
                <span className="h-1.5 w-1.5 rounded-full bg-accent/70" />
              </div>
            ))}
          </div>
        </div>

        {/* ================= 02 ABOUT / MIND ================= */}
        <section id="about" className="px-5 py-24 sm:px-8 sm:py-32">
          <div className="mx-auto max-w-6xl">
            <SectionHeader
              code="02"
              label="Identity"
              title="Engineering where"
              accentWord="AI meets scale."
              subtitle="Blending frontier foundation models with disciplined enterprise software engineering."
            />

            <div className="grid gap-8 lg:grid-cols-12">
              {/* Bio Glass Panel */}
              <motion.div {...reveal} className="glass rounded-3xl p-7 sm:p-9 lg:col-span-7">
                <div className="mb-5 font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
                  // Engineering Thesis
                </div>
                <div className="space-y-4 text-[15px] leading-relaxed text-slate-300 sm:text-base">
                  {PROFILE.bioParagraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>

                {/* Education Block */}
                <div className="mt-8 border-t border-white/10 pt-7">
                  <div className="mb-4 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-accent2">
                    <GraduationCap className="h-4 w-4" />
                    Education Foundation
                  </div>
                  <div className="grid gap-3.5 sm:grid-cols-3">
                    {EDUCATION.map((ed) => (
                      <div
                        key={ed.degree}
                        className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4"
                      >
                        <div className="font-mono text-[10px] text-accent">{ed.score}</div>
                        <div className="mt-1.5 text-sm font-semibold leading-snug text-white">
                          {ed.degree}
                        </div>
                        <div className="mt-1 text-xs leading-snug text-slate-400">
                          {ed.institution}
                        </div>
                        <div className="mt-2 font-mono text-[10px] text-slate-500">
                          {ed.period}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>

              {/* 4 Verified Impact Metric Cards */}
              <div className="grid grid-cols-2 gap-4 lg:col-span-5">
                {PROFILE.stats.map((st, idx) => (
                  <motion.div
                    key={st.label}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.55, delay: idx * 0.08 }}
                  >
                    <TiltCard className="glass flex h-full flex-col justify-between rounded-3xl p-6">
                      <span className="font-mono text-[10px] uppercase tracking-widest text-slate-500">
                        0{idx + 1} / METRIC
                      </span>
                      <div className="my-4 font-display text-3xl font-bold tracking-tight text-gradient sm:text-4xl">
                        {st.value}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-white">{st.label}</div>
                        <div className="mt-1 text-xs text-slate-400">{st.sub}</div>
                      </div>
                    </TiltCard>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ================= 03 EXPERIENCE & FLAGSHIP AI PROGRAMS ================= */}
        <section id="experience" className="px-5 py-24 sm:px-8 sm:py-32">
          <div className="mx-auto max-w-6xl">
            <SectionHeader
              code="03"
              label="Trajectory"
              title="Production impact &"
              accentWord="frontier programs."
              subtitle="Shipping enterprise software by day while completing flagship AI builder tracks across Microsoft, OpenAI Codex API, and Google."
            />

            {/* Flagship AI Programs Spotlight */}
            <motion.div {...reveal} className="mb-14">
              <div className="mb-4 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-accent2">
                <Sparkles className="h-3.5 w-3.5" />
                Flagship AI Programs Completed
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                {flagshipPrograms.map((prog, idx) => (
                  <TiltCard
                    key={prog.id}
                    className="glass rounded-3xl border-accent2/25 bg-gradient-to-br from-accent2/[0.06] via-transparent to-accent/[0.05] p-6"
                  >
                    <div className="flex items-center justify-between">
                      <span className="rounded-full border border-accent2/40 bg-accent2/10 px-3 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-accent2">
                        {prog.issuer}
                      </span>
                      <span className="font-mono text-[10px] text-slate-500">
                        PROG 0{idx + 1}
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-xl font-bold leading-snug text-white">
                      {prog.name}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                      {prog.description}
                    </p>
                  </TiltCard>
                ))}
              </div>
            </motion.div>

            {/* Experience Timeline */}
            <div className="relative space-y-6 border-l border-white/10 pl-6 sm:pl-9">
              {EXPERIENCE.map((exp, idx) => (
                <motion.div
                  key={exp.id}
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.6, delay: idx * 0.1 }}
                  className="relative"
                >
                  {/* Node dot */}
                  <span
                    className={`absolute -left-[31px] top-7 h-3.5 w-3.5 rounded-full border-2 border-[#05070b] sm:-left-[43px] ${
                      exp.current
                        ? 'bg-accent shadow-[0_0_16px_rgb(var(--accent-rgb))]'
                        : 'bg-accent2'
                    }`}
                  />

                  <TiltCard intensity={3} className="glass rounded-3xl p-6 sm:p-8">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="font-display text-2xl font-bold text-white">
                            {exp.role}
                          </h3>
                          {exp.current && (
                            <span className="rounded-full border border-accent/40 bg-accent/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-accent">
                              Current
                            </span>
                          )}
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-3 text-sm text-slate-300">
                          <span className="inline-flex items-center gap-1.5 font-semibold text-accent2">
                            <Briefcase className="h-3.5 w-3.5" />
                            {exp.company}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                            <MapPin className="h-3.5 w-3.5" />
                            {exp.location}
                          </span>
                        </div>
                      </div>
                      <span className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5 font-mono text-xs text-slate-300">
                        {exp.period}
                      </span>
                    </div>

                    <p className="mt-4 text-[15px] leading-relaxed text-slate-300">
                      {exp.summary}
                    </p>

                    <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
                      {exp.highlights.map((h) => (
                        <li
                          key={h}
                          className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-300"
                        >
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-6 flex flex-wrap gap-2">
                      {exp.stack.map((s) => (
                        <span
                          key={s}
                          className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[11px] text-slate-300"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </TiltCard>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ================= 04 PROJECTS / SYSTEMS ================= */}
        <section id="projects" className="px-5 py-24 sm:px-8 sm:py-32">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <SectionHeader
                code="04"
                label="Deployed Systems"
                title="Selected"
                accentWord="builds."
                subtitle="Click any system to inspect architecture topology, verified metrics, and live links."
              />

              {/* Filter Tabs */}
              <div className="mb-12 flex flex-wrap gap-2">
                {(
                  [
                    ['ALL', 'All'],
                    ['AI_ML', 'AI & ML'],
                    ['MICROSERVICES', 'Microservices'],
                    ['FULLSTACK', 'Full-Stack'],
                  ] as const
                ).map(([key, label]) => {
                  const active = projectFilter === key;
                  return (
                    <button
                      key={key}
                      onClick={() => setProjectFilter(key)}
                      className={`rounded-full px-4 py-2 font-mono text-xs transition ${
                        active
                          ? 'bg-accent text-[#041016] font-semibold shadow-[0_0_20px_-6px_rgb(var(--accent-rgb))]'
                          : 'border border-white/10 bg-white/[0.03] text-slate-300 hover:border-accent/40 hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <AnimatePresence mode="popLayout">
                {filteredProjects.map((p) => (
                  <motion.div
                    layout
                    key={p.id}
                    initial={{ opacity: 0, scale: 0.96, y: 18 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.35 }}
                  >
                    <TiltCard
                      onClick={() => setSelectedProject(p)}
                      className="glass group flex h-full cursor-pointer flex-col justify-between rounded-3xl p-6 sm:p-7"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-mono text-xs text-slate-500">
                            SYS {p.index} · {p.period}
                          </span>
                          <span className="rounded-full border border-accent/35 bg-accent/10 px-3 py-0.5 font-mono text-[11px] font-medium text-accent">
                            {p.metricBadge}
                          </span>
                        </div>

                        <h3 className="mt-4 font-display text-2xl font-bold tracking-tight text-white transition group-hover:text-accent">
                          {p.title}
                        </h3>
                        <p className="mt-1 text-xs font-medium uppercase tracking-wider text-accent2/90">
                          {p.subtitle}
                        </p>

                        <p className="mt-4 text-sm leading-relaxed text-slate-300">
                          {p.description}
                        </p>

                        <div className="mt-5 flex flex-wrap gap-1.5">
                          {p.stack.slice(0, 6).map((t) => (
                            <span
                              key={t}
                              className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] text-slate-300"
                            >
                              {t}
                            </span>
                          ))}
                          {p.stack.length > 6 && (
                            <span className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] text-slate-400">
                              +{p.stack.length - 6}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-6 flex items-center justify-between border-t border-white/[0.08] pt-4">
                        <span className="inline-flex items-center gap-1.5 font-mono text-xs text-accent">
                          Inspect Architecture
                          <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </span>

                        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                          {p.githubUrl && (
                            <a
                              href={p.githubUrl}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={`${p.title} GitHub`}
                              className="rounded-lg border border-white/10 bg-white/[0.04] p-2 text-slate-300 transition hover:border-accent/50 hover:text-accent"
                            >
                              <Github className="h-3.5 w-3.5" />
                            </a>
                          )}
                          {p.liveUrl && (
                            <a
                              href={p.liveUrl}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={`${p.title} Live Site`}
                              className="rounded-lg border border-white/10 bg-white/[0.04] p-2 text-slate-300 transition hover:border-accent2/50 hover:text-accent2"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    </TiltCard>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </section>

        {/* ================= 05 SKILLS CONSTELLATION ================= */}
        <section id="skills" className="px-5 py-24 sm:px-8 sm:py-32">
          <div className="mx-auto max-w-6xl">
            <SectionHeader
              code="05"
              label="Capabilities"
              title="Full-stack AI"
              accentWord="arsenal."
              subtitle="From custom neural pipelines and agent orchestration to distributed cloud services and WebGL interfaces."
            />

            <div className="grid gap-5 md:grid-cols-2">
              {SKILL_DOMAINS.map((dom, idx) => (
                <motion.div
                  key={dom.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.55, delay: idx * 0.08 }}
                >
                  <TiltCard className="glass h-full rounded-3xl p-7">
                    <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
                      {dom.code}
                    </div>
                    <h3 className="mt-2 font-display text-2xl font-bold text-white">
                      {dom.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-400">{dom.description}</p>
                    <div className="mt-5 flex flex-wrap gap-2">
                      {dom.items.map((item) => (
                        <span
                          key={item}
                          className="rounded-xl border border-white/[0.09] bg-black/35 px-3 py-1.5 font-mono text-xs text-slate-200 transition hover:border-accent/45 hover:text-accent"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </TiltCard>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ================= 06 CERTIFICATIONS VAULT ================= */}
        <section id="certifications" className="px-5 py-24 sm:px-8 sm:py-32">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <SectionHeader
                code="06"
                label="Credentials Vault"
                title={`${CERTIFICATIONS.length} verified`}
                accentWord="certifications."
                subtitle="Consolidated from Microsoft, Google Cloud, OpenAI Codex API, AWS, Qualcomm, Cisco, Infosys, and LinkedIn Learning."
              />

              <div className="mb-12 flex flex-wrap gap-2">
                {(
                  [
                    ['ALL', 'All (19)'],
                    ['FLAGSHIP_AI', 'Flagship AI'],
                    ['CLOUD_ML', 'Cloud & ML'],
                    ['ENGINEERING', 'Engineering'],
                  ] as const
                ).map(([key, label]) => {
                  const active = certFilter === key;
                  return (
                    <button
                      key={key}
                      onClick={() => setCertFilter(key)}
                      className={`rounded-full px-4 py-2 font-mono text-xs transition ${
                        active
                          ? 'bg-accent2 text-[#160e02] font-semibold'
                          : 'border border-white/10 bg-white/[0.03] text-slate-300 hover:border-accent2/45 hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {filteredCerts.map((c) => (
                  <motion.div
                    layout
                    key={c.id}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.28 }}
                  >
                    <TiltCard
                      intensity={4}
                      className={`glass flex h-full flex-col justify-between rounded-2xl p-5 ${
                        c.featured ? 'border-accent2/30' : ''
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-accent2">
                            <Award className="h-3 w-3" />
                            {c.issuer}
                          </span>
                          {c.date && (
                            <span className="font-mono text-[10px] text-slate-500">
                              {c.date}
                            </span>
                          )}
                        </div>
                        <h3 className="mt-3.5 font-display text-base font-semibold leading-snug text-white">
                          {c.name}
                        </h3>
                        <p className="mt-2 text-xs leading-relaxed text-slate-400">
                          {c.description}
                        </p>
                      </div>
                      {c.featured && (
                        <div className="mt-4 font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
                          ★ Featured AI Credential
                        </div>
                      )}
                    </TiltCard>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </section>

        {/* ================= 07 CONTACT / SIGNAL ================= */}
        <section id="contact" className="px-5 pb-20 pt-24 sm:px-8 sm:pt-32">
          <div className="mx-auto max-w-6xl">
            <motion.div
              {...reveal}
              className="glass-strong overflow-hidden rounded-[2rem] p-7 sm:p-12"
            >
              <div className="grid gap-10 lg:grid-cols-12">
                {/* Left CTA */}
                <div className="lg:col-span-6">
                  <div className="mb-3 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-accent">
                    <span className="signal-dot h-2 w-2 rounded-full bg-accent" />
                    07 / Signal Open
                  </div>
                  <h2 className="font-display text-3xl font-bold leading-[1.06] tracking-tight text-white sm:text-5xl">
                    Let’s build something <span className="text-gradient">extraordinary.</span>
                  </h2>
                  <p className="mt-4 max-w-md text-[15px] leading-relaxed text-slate-300">
                    Open to ambitious AI engineering collaborations, full-stack systems architecture, and high-impact technical conversations.
                  </p>

                  {/* Compact 3D Chibi AI Engineer Companion */}
                  <div className="mt-6 flex items-center gap-4 rounded-2xl border border-white/10 bg-black/30 p-3">
                    <img
                      src="./images/ai-chibi-3d.jpg"
                      alt="3D Chibi AI Engineer coding with AR glasses and holographic keyboard"
                      className="avatar-mask h-20 w-20 shrink-0 rounded-xl object-cover"
                    />
                    <div>
                      <div className="font-mono text-[10px] uppercase tracking-widest text-accent">
                        Available for Impact
                      </div>
                      <div className="mt-0.5 text-sm font-semibold text-white">
                        Full-Stack · LLMs · Agentic AI
                      </div>
                      <div className="mt-0.5 text-xs text-slate-400">
                        Typically replies within 24 hours.
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 space-y-3">
                    <button
                      onClick={() => copyText(PROFILE.email, 'Email')}
                      className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3.5 text-left transition hover:border-accent/45"
                    >
                      <span className="inline-flex items-center gap-3 text-sm text-white">
                        <Mail className="h-4 w-4 text-accent" />
                        {PROFILE.email}
                      </span>
                      <Copy className="h-4 w-4 text-slate-400" />
                    </button>

                    <button
                      onClick={() => copyText(PROFILE.phone, 'Phone')}
                      className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3.5 text-left transition hover:border-accent/45"
                    >
                      <span className="inline-flex items-center gap-3 text-sm text-white">
                        <Phone className="h-4 w-4 text-accent2" />
                        {PROFILE.phone}
                      </span>
                      <Copy className="h-4 w-4 text-slate-400" />
                    </button>
                  </div>

                  <div className="mt-7 flex flex-wrap gap-3">
                    <a
                      href={PROFILE.links.github}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-4 py-2 text-xs font-medium text-white transition hover:border-accent hover:text-accent"
                    >
                      <Github className="h-3.5 w-3.5" />
                      GitHub
                    </a>
                    <a
                      href={PROFILE.links.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-4 py-2 text-xs font-medium text-white transition hover:border-accent hover:text-accent"
                    >
                      <Linkedin className="h-3.5 w-3.5" />
                      LinkedIn
                    </a>
                    <a
                      href={PROFILE.links.resume}
                      download="Omkar-Choramale-Resume.pdf"
                      className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-4 py-2 text-xs font-medium text-white transition hover:border-accent2 hover:text-accent2"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Resume
                    </a>
                  </div>
                </div>

                {/* Right Quick Message Composer */}
                <form
                  onSubmit={handleContactSubmit}
                  className="space-y-4 rounded-3xl border border-white/10 bg-black/35 p-6 lg:col-span-6"
                >
                  <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-slate-400">
                    // Quick Transmission
                  </div>
                  <div>
                    <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-slate-400">
                      Your Name
                    </label>
                    <input
                      required
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      placeholder="Alex Rivera"
                      className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-accent"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-slate-400">
                      Your Email
                    </label>
                    <input
                      required
                      type="email"
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      placeholder="alex@company.com"
                      className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-accent"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-slate-400">
                      Message
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                      placeholder="Tell me about your AI system, role, or idea..."
                      className="w-full resize-none rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-accent"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-[#041016] transition hover:brightness-110"
                  >
                    <Send className="h-4 w-4" />
                    Send Transmission
                  </button>
                </form>
              </div>
            </motion.div>

            {/* Footer */}
            <footer className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.07] pt-6 font-mono text-[11px] text-slate-500">
              <span>© {new Date().getFullYear()} {PROFILE.name} · Engineered with React, Three.js & GLSL</span>
              <div className="flex items-center gap-4">
                <a
                  href={PROFILE.links.oldPortfolio}
                  target="_blank"
                  rel="noreferrer"
                  className="transition hover:text-slate-300"
                >
                  Legacy Portfolio
                </a>
                <a
                  href={PROFILE.links.digitalPortfolio}
                  target="_blank"
                  rel="noreferrer"
                  className="transition hover:text-slate-300"
                >
                  Digital Portfolio
                </a>
              </div>
            </footer>
          </div>
        </section>
      </main>

      {/* Modals & Palette */}
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      <CommandTerminal
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        onNavigate={navigate}
        onThemeChange={setThemeId}
        onSceneModeChange={setSceneMode}
        onSelectProject={(id) => {
          const found = PROJECTS.find((p) => p.id === id);
          if (found) setSelectedProject(found);
        }}
        onCopyEmail={() => copyText(PROFILE.email, 'Email')}
      />

      {/* Toast feedback */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="glass-strong fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border-accent/40 px-5 py-2.5 text-xs font-medium text-white"
          >
            <Check className="h-3.5 w-3.5 text-accent" />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
