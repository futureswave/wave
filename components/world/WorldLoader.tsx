"use client";

/** Full-bleed loading state shown until the scene's textures are in. */
export function WorldLoader({ progress, visible }: { progress: number; visible: boolean }) {
  const pct = Math.round(progress);
  return (
    <div
      className={`absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#0a0a0a] transition-opacity duration-700 scan-sweep ${
        visible ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
      role="status"
      aria-live="polite"
      aria-hidden={!visible}
    >
      <div className="absolute inset-0 scanlines opacity-60" aria-hidden />
      <div className="relative flex flex-col items-center">
        {/* Sigil-blue concentric rings */}
        <div className="relative mb-8 h-20 w-20" aria-hidden>
          <span className="absolute inset-0 rounded-full border border-[#5B6CFF]/30" />
          <span className="absolute inset-3 animate-spin rounded-full border border-transparent border-t-[#5B6CFF] [animation-duration:1.6s]" />
          <span className="absolute inset-7 rounded-full bg-[#5B6CFF] shadow-[0_0_30px_#5B6CFF] animate-pulse" />
        </div>
        <p className="font-mono text-[11px] uppercase tracking-[0.35em] text-white/70">
          Syncing world <span className="text-white/65">//</span> {String(pct).padStart(3, "0")}%
        </p>
        <div className="mt-4 h-px w-56 overflow-hidden bg-white/10">
          <div
            className="h-full bg-gradient-to-r from-[#7c3aed] to-[#5B6CFF] transition-[width] duration-300"
            style={{ width: `${Math.max(4, pct)}%` }}
          />
        </div>
        <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.3em] text-white/65">The World of Vanth</p>
      </div>
    </div>
  );
}
