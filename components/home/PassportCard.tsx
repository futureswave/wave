import Image from "next/image";

/** A drawn specimen of the Vanth Passport. Decorative: it shows no real holder. */
export function PassportCard() {
  return (
    <div className="relative mx-auto w-full max-w-[25rem]" aria-hidden>
      <div className="absolute -inset-10 bg-[radial-gradient(circle,rgba(124,58,237,0.45),transparent_65%)]" />
      <div className="relative rotate-3 overflow-hidden rounded-xl border border-white/25 bg-[linear-gradient(150deg,#2b1a55_0%,#12101c_45%,#0f2a33_100%)] shadow-[0_30px_80px_rgba(0,0,0,0.6)] transition-transform duration-500 hover:rotate-0">
        <div className="flex items-center justify-between px-5 pt-5">
          <span className="tracking-display text-2xl uppercase leading-none text-white">Vanth Passport</span>
          <Image src="/images/gallery/logo.png" alt="" width={28} height={28} className="h-7 w-7 object-contain" />
        </div>

        <div className="relative mx-5 mt-4 aspect-[5/4] overflow-hidden rounded-md bg-[radial-gradient(circle_at_50%_35%,#f5c51833,transparent_65%)] ring-1 ring-white/15">
          <Image
            src="/images/optimized/vision5.webp"
            alt=""
            fill
            sizes="25rem"
            className="scale-[1.35] object-cover object-[50%_12%]"
          />
          <div className="scanlines absolute inset-0 opacity-60" />
        </div>

        <dl className="grid grid-cols-3 gap-4 px-5 py-5 font-mono">
          {[
            ["Holder", "You"],
            ["Origin", "Cyberborn"],
            ["Realm", "Novaris"],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-[10px] uppercase tracking-widest text-white/60">{label}</dt>
              <dd className="mt-1 text-sm font-semibold text-white">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="overflow-hidden whitespace-nowrap border-t border-white/15 bg-black/30 px-5 py-3 font-mono text-[11px] tracking-[0.18em] text-white/60">
          P&lt;VANTH&lt;&lt;SPECIMEN&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;
        </p>
      </div>
    </div>
  );
}
