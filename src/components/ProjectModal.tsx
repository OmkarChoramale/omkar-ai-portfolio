import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  Github,
  Layers,
  X,
} from 'lucide-react';
import { ProjectItem } from '../data/portfolio';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export default function ProjectModal({ project, onClose }: ProjectModalProps) {
  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.97 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="glass-strong relative max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-3xl p-6 sm:p-9"
          >
            <button
              onClick={onClose}
              aria-label="Close project details"
              className="absolute right-5 top-5 rounded-full border border-white/10 bg-white/[0.04] p-2 text-slate-300 transition hover:border-accent/50 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-3 flex flex-wrap items-center gap-2.5 pr-10">
              <span className="font-mono text-xs text-accent">SYSTEM {project.index}</span>
              <span className="text-slate-600">/</span>
              <span className="rounded-full border border-accent/35 bg-accent/10 px-3 py-0.5 font-mono text-[11px] font-medium text-accent">
                {project.metricBadge}
              </span>
              <span className="font-mono text-[11px] text-slate-400">{project.period}</span>
            </div>

            <h3 className="font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
              {project.title}
            </h3>
            <p className="mt-1.5 text-sm font-medium text-accent2/90">{project.subtitle}</p>

            <p className="mt-5 text-[15px] leading-relaxed text-slate-300">
              {project.description}
            </p>

            {/* Interactive Microservices Architecture Grid when present */}
            {project.architecture && project.architecture.length > 0 && (
              <div className="mt-7 rounded-2xl border border-white/10 bg-black/35 p-5">
                <div className="mb-3.5 flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-accent">
                  <Layers className="h-3.5 w-3.5" />
                  Deployed Service Topology ({project.architecture.length} modules)
                </div>
                <div className="flex flex-wrap gap-2">
                  {project.architecture.map((svc, idx) => (
                    <span
                      key={svc}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] ${
                        idx < 3
                          ? 'border-accent/40 bg-accent/10 text-accent'
                          : 'border-white/10 bg-white/[0.04] text-slate-200'
                      }`}
                    >
                      <Cpu className="h-3 w-3 opacity-70" />
                      {svc}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Engineering Highlights */}
            <div className="mt-7">
              <div className="mb-3 font-mono text-[11px] uppercase tracking-widest text-slate-400">
                Engineering Highlights
              </div>
              <ul className="space-y-2.5">
                {project.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-200">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Tech Stack */}
            <div className="mt-7">
              <div className="mb-3 font-mono text-[11px] uppercase tracking-widest text-slate-400">
                Stack & Tooling
              </div>
              <div className="flex flex-wrap gap-2">
                {project.stack.map((t) => (
                  <span
                    key={t}
                    className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-slate-300"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* External Actions */}
            {(project.githubUrl || project.liveUrl) && (
              <div className="mt-8 flex flex-wrap gap-3 border-t border-white/10 pt-6">
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-5 py-2.5 text-sm font-medium text-white transition hover:border-accent hover:text-accent"
                  >
                    <Github className="h-4 w-4" />
                    View Source on GitHub
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-[#041016] transition hover:brightness-110"
                  >
                    Launch Live Deployment
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
