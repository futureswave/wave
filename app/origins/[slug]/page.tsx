import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  getAdjacentOrigins,
  getOrigin,
  getOrigins,
} from "@/lib/content/origins";

export function generateStaticParams() {
  return getOrigins().map((o) => ({ slug: o.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const origin = getOrigin(slug);
  if (!origin) return { title: "Not found" };

  const title = `${origin.type}: ${origin.title}`;
  return {
    title,
    description: origin.summary,
    openGraph: {
      title: `${title} | ${origin.realm}`,
      description: origin.summary,
      images: [origin.image],
    },
  };
}

const LINK =
  "inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] text-white/65 hover:text-white transition-colors";

export default async function OriginPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const origin = getOrigin(slug);
  const adjacent = getAdjacentOrigins(slug);
  if (!origin || !adjacent) notFound();
  const { prev, next } = adjacent;

  return (
    <div className="relative">
      <div
        className="pointer-events-none fixed top-0 right-0 bottom-0 left-14 z-0"
        aria-hidden
      >
        <Image
          src="/images/optimized/background.webp"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-[#0a0a0a]/90" />
      </div>

      <article className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Link href="/origins" className={`${LINK} mb-10`}>
          <ArrowLeft className="w-3.5 h-3.5" /> Origins
        </Link>

        {/* Title and realm */}
        <header className="mb-10">
          <p className="text-xs font-mono tracking-[0.3em] uppercase text-white/60 mb-3">
            {origin.type} · {origin.realm}
          </p>
          <h1 className="text-4xl sm:text-6xl font-bold text-white uppercase tracking-display">
            {origin.title}
          </h1>
        </header>

        {/* Realm */}
        <section className="mb-10 pt-8 border-t border-white/10">
          <h2 className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/60 mb-3">
            The realm of {origin.realm}
          </h2>
          <p className="text-white/70 text-lg leading-relaxed">
            {origin.realmDescription}
          </p>
        </section>

        {/* Image */}
        <div className="relative mb-12 aspect-[3/1] w-full overflow-hidden rounded-sm border border-white/10 bg-[#111111]">
          <Image
            src={origin.image}
            alt={`${origin.type} of ${origin.realm}`}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 768px"
            className="object-cover"
          />
        </div>

        {/* Story */}
        <section className="space-y-5">
          <h2 className="sr-only">The story</h2>
          {origin.story.map((paragraph) => (
            <p key={paragraph.slice(0, 48)} className="text-white/70 leading-relaxed">
              {paragraph}
            </p>
          ))}
        </section>

        {/* Pull quote */}
        {origin.quote && (
          <blockquote className="my-14 border-l-2 border-[#7c3aed] pl-6">
            <p className="text-2xl sm:text-3xl font-bold text-white leading-snug text-balance">
              &ldquo;{origin.quote}&rdquo;
            </p>
            <footer className="mt-3 font-mono text-[10px] uppercase tracking-[0.3em] text-white/60">
              {origin.type}
            </footer>
          </blockquote>
        )}

        {/* What comes next */}
        <aside
          className={`rounded-sm border border-white/8 bg-white/[0.02] p-6 ${
            origin.quote ? "" : "mt-14"
          }`}
        >
          <h2 className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/60 mb-3">
            What comes next
          </h2>
          <p className="text-white/80 leading-relaxed">{origin.teaser}</p>
        </aside>

        {/* Previous / next */}
        <nav
          aria-label="Other Origins"
          className="mt-14 pt-8 border-t border-white/10 flex items-center justify-between gap-4"
        >
          <Link href={`/origins/${prev.slug}`} className={LINK}>
            <ArrowLeft className="w-3.5 h-3.5" /> {prev.type}
          </Link>
          <Link href={`/origins/${next.slug}`} className={LINK}>
            {next.type} <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </nav>
      </article>
    </div>
  );
}
