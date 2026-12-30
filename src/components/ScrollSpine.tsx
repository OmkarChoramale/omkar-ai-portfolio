import { CHAPTERS } from '../data/portfolio';

interface ScrollSpineProps {
  activeSection: string;
  progress: number;
  onNavigate: (id: string) => void;
}

export default function ScrollSpine({
  activeSection,
  progress,
  onNavigate,
}: ScrollSpineProps) {
  const depth = (progress * 100).toFixed(0).padStart(3, '0');

  return (
    <aside
      aria-label="Scroll Chapter Telemetry"
      className="fixed right-5 top-1/2 z-20 hidden -translate-y-1/2 flex-col items-end gap-4 xl:flex"
    >
      <div className="font-mono text-[10px] tracking-widest text-slate-500">
        Z·<span className="text-accent">{depth}</span>
      </div>

      <div className="relative flex flex-col items-end gap-3.5 pr-3">
        {/* Track */}
        <div className="absolute right-0 top-0 h-full w-px bg-white/10">
          <div
            className="w-full bg-accent shadow-[0_0_12px_rgb(var(--accent-rgb))]"
            style={{ height: `${Math.min(100, Math.max(4, progress * 100))}%` }}
          />
        </div>

        {CHAPTERS.map((c) => {
          const active = activeSection === c.id;
          return (
            <button
              key={c.id}
              onClick={() => onNavigate(c.id)}
              className="group flex items-center gap-2.5"
              title={`Jump to ${c.label}`}
            >
              <span
                className={`font-mono text-[10px] tracking-widest transition ${
                  active
                    ? 'text-accent opacity-100'
                    : 'text-slate-500 opacity-0 group-hover:opacity-100'
                }`}
              >
                {c.label}
              </span>
              <span
                className={`h-1.5 w-1.5 rounded-full transition ${
                  active
                    ? 'scale-125 bg-accent shadow-[0_0_10px_rgb(var(--accent-rgb))]'
                    : 'bg-white/25 group-hover:bg-white/65'
                }`}
              />
            </button>
          );
        })}
      </div>
    </aside>
  );
}
