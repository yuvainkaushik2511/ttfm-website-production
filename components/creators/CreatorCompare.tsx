"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { formatINR, type MarketplaceCreator } from "@/data/creatorMarketplace";
import { useMarketplaceCreators } from "@/lib/useMarketplaceCreators";

function lowestPrice(creator?: MarketplaceCreator) {
  if (!creator) return null;
  const prices = creator.services.filter((service) => service.pricing === "fixed" && service.fromPrice).map((service) => service.fromPrice as number);
  return prices.length ? Math.min(...prices) : null;
}

export default function CreatorCompare() {
  const { creators } = useMarketplaceCreators();
  const [selected, setSelected] = useState<string[]>([]);

  const slots = useMemo(
    () => [0, 1, 2].map((index) => creators.find((creator) => creator.slug === (selected[index] ?? creators[index]?.slug))),
    [creators, selected]
  );

  function update(index: number, slug: string) {
    setSelected((current) => {
      const next = [...current];
      next[index] = slug;
      return next;
    });
  }

  if (!creators.length) return null;

  const rows: { label: string; value: (creator: MarketplaceCreator) => string }[] = [
    { label: "Reach", value: (creator) => creator.reach },
    { label: "Engagement", value: (creator) => creator.engagement },
    { label: "City", value: (creator) => creator.city },
    { label: "Languages", value: (creator) => creator.languages.join(", ") },
    { label: "Response", value: (creator) => creator.responseTime },
    { label: "Services", value: (creator) => `${creator.services.length} available` },
    { label: "Personal from", value: (creator) => lowestPrice(creator) ? formatINR(lowestPrice(creator) as number) : "Custom only" },
  ];

  return (
    <section id="compare" className="relative bg-ink py-24">
      <div className="container-px mx-auto max-w-7xl">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="eyebrow">Compare creators</span>
            <h2 className="font-display mt-4 max-w-3xl text-4xl font-semibold text-paper md:text-6xl">Shortlist with context, not follower count alone.</h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-paper-dim">Compare current marketplace signals side-by-side. For brand work, TTFM still validates audience fit, scope, rights and availability before a deal is confirmed.</p>
        </div>

        <div className="mt-10 overflow-x-auto rounded-[2rem] border border-white/10 bg-white/[.025]">
          <div className="min-w-[760px]">
            <div className="grid grid-cols-[180px_repeat(3,1fr)] border-b border-white/10">
              <div className="p-5 text-xs uppercase tracking-[.18em] text-steel">Compare</div>
              {slots.map((creator, index) => (
                <div key={index} className="border-l border-white/10 p-4">
                  <select value={creator?.slug ?? ""} onChange={(e) => update(index, e.target.value)} className="w-full rounded-xl border border-white/10 bg-ink-raised px-3 py-3 text-sm text-paper outline-none focus:border-ember">
                    {creators.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
                  </select>
                  {creator && <div className="mt-4 flex items-center gap-3">
                    <div className="h-12 w-12 overflow-hidden rounded-xl bg-ink-raised">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={creator.image} alt={creator.name} className="h-full w-full object-cover" />
                    </div>
                    <div><strong className="font-display text-lg text-paper">{creator.name}</strong><span className="block text-xs text-steel">{creator.category}</span></div>
                  </div>}
                </div>
              ))}
            </div>

            {rows.map((row) => (
              <div key={row.label} className="grid grid-cols-[180px_repeat(3,1fr)] border-b border-white/10 last:border-b-0">
                <div className="p-5 text-xs font-medium uppercase tracking-[.12em] text-steel">{row.label}</div>
                {slots.map((creator, index) => <div key={index} className="border-l border-white/10 p-5 text-sm text-paper-dim">{creator ? row.value(creator) : "—"}</div>)}
              </div>
            ))}

            <div className="grid grid-cols-[180px_repeat(3,1fr)]">
              <div className="p-5" />
              {slots.map((creator, index) => <div key={index} className="border-l border-white/10 p-5">{creator && <Link href={`/creators/talent/${creator.slug}`} className="inline-flex rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-paper transition hover:border-ember hover:text-ember">Open profile →</Link>}</div>)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
