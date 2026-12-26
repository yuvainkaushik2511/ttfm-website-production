"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMarketplaceCreators } from "@/lib/useMarketplaceCreators";

export default function MarketplaceHero() {
  const router = useRouter();
  const { creators } = useMarketplaceCreators();
  const [query, setQuery] = useState("");
  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return creators.slice(0, 4);
    return creators
      .filter((creator) =>
        [creator.name, creator.handle, creator.category, creator.city, ...creator.tags]
          .join(" ")
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 5);
  }, [query, creators]);

  const go = () => {
    const exact = suggestions[0];
    if (exact) router.push(`/creators/talent/${exact.slug}`);
    else document.querySelector("#discover")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="top" className="relative w-full max-w-full min-h-[82svh] overflow-x-clip overflow-y-hidden bg-ink pb-16 pt-32 md:pb-20 md:pt-36">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(167,139,250,.16),transparent_32%),radial-gradient(circle_at_80%_30%,rgba(34,211,238,.12),transparent_30%),radial-gradient(circle_at_50%_90%,rgba(251,113,133,.12),transparent_35%)]" />
      <div className="container-px relative z-10 mx-auto flex w-full max-w-7xl flex-col items-center text-center">
        <span className="eyebrow text-ember">India&apos;s creator access layer</span>
        <h1 className="font-display mt-6 w-full max-w-6xl break-words text-5xl font-semibold leading-[.92] tracking-[-.045em] text-paper sm:text-6xl md:text-7xl lg:text-[6.5vw]">
          Find. Book. Collaborate.
        </h1>
        <p className="mt-7 max-w-2xl text-base leading-7 text-paper-dim md:text-lg">
          Discover approved creators for personalised video bites, birthdays, brand reels, store visits, events and long-term collaborations.
        </p>

        <div className="relative mt-10 w-full max-w-3xl text-left">
          <div className="flex rounded-2xl border border-white/15 bg-white/[.06] p-2 shadow-2xl backdrop-blur-xl">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && go()}
              placeholder="Search creator, niche or city..."
              className="w-0 min-w-0 flex-1 bg-transparent px-3 py-4 text-sm text-paper outline-none placeholder:text-steel sm:px-4 sm:text-base"
              aria-label="Search creators"
            />
            <button onClick={go} className="shrink-0 rounded-xl bg-paper px-4 py-3 font-display text-sm font-semibold text-ink transition hover:bg-ember sm:px-6 sm:text-base">
              Search
            </button>
          </div>

          {query && (
            <div className="absolute inset-x-0 top-[calc(100%+.5rem)] z-40 overflow-hidden rounded-2xl border border-white/10 bg-[#101013]/95 p-2 shadow-2xl backdrop-blur-xl">
              {suggestions.length ? suggestions.map((creator) => (
                <button
                  key={creator.slug}
                  onClick={() => router.push(`/creators/talent/${creator.slug}`)}
                  className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-left transition hover:bg-white/[.06]"
                >
                  <span>
                    <span className="block font-display text-paper">{creator.name}</span>
                    <span className="text-xs text-steel">{creator.category} · {creator.city}</span>
                  </span>
                  <span className="text-xs text-ember">View profile →</span>
                </button>
              )) : (
                <div className="px-4 py-5 text-sm text-steel">No exact match yet. Browse all approved creators below.</div>
              )}
            </div>
          )}
        </div>

        <div className="mt-8 grid w-full max-w-3xl gap-2 sm:grid-cols-3">
          <a href="#services" className="group rounded-2xl border border-white/10 bg-white/[.035] px-4 py-3 text-left transition hover:-translate-y-0.5 hover:border-ember/40 hover:bg-white/[.06]"><span className="text-[10px] uppercase tracking-[.18em] text-steel">I&apos;m a fan / client</span><strong className="mt-1 block font-display text-sm text-paper">Book a creator <span className="text-ember">→</span></strong></a>
          <a href="#match" className="group rounded-2xl border border-white/10 bg-white/[.035] px-4 py-3 text-left transition hover:-translate-y-0.5 hover:border-ember/40 hover:bg-white/[.06]"><span className="text-[10px] uppercase tracking-[.18em] text-steel">I&apos;m a brand</span><strong className="mt-1 block font-display text-sm text-paper">Find the right fit <span className="text-ember">→</span></strong></a>
          <Link href="/creators/join" className="group rounded-2xl border border-white/10 bg-white/[.035] px-4 py-3 text-left transition hover:-translate-y-0.5 hover:border-ember/40 hover:bg-white/[.06]"><span className="text-[10px] uppercase tracking-[.18em] text-steel">I&apos;m a creator</span><strong className="mt-1 block font-display text-sm text-paper">List my profile <span className="text-ember">→</span></strong></Link>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs text-paper-dim">
          <span className="rounded-full border border-white/10 px-4 py-2">Personal video bites</span>
          <span className="rounded-full border border-white/10 px-4 py-2">Instagram collaborations</span>
          <span className="rounded-full border border-white/10 px-4 py-2">Event appearances</span>
          <span className="rounded-full border border-white/10 px-4 py-2">Brand campaigns</span>
        </div>

        <div className="mt-14 grid w-full max-w-4xl grid-cols-1 gap-5 border-t border-white/10 pt-8 text-center sm:grid-cols-3 sm:gap-3 sm:text-left">
          <div className="min-w-0"><strong className="font-display text-xl text-paper sm:text-2xl">Approved</strong><span className="mt-1 block text-xs text-steel">creator listings only</span></div>
          <div className="min-w-0"><strong className="font-display text-xl text-paper sm:text-2xl">Direct</strong><span className="mt-1 block text-xs text-steel">briefs and requests</span></div>
          <div className="min-w-0"><strong className="font-display text-xl text-paper sm:text-2xl">Managed</strong><span className="mt-1 block text-xs text-steel">brand deals & rights</span></div>
        </div>
      </div>
    </section>
  );
}
