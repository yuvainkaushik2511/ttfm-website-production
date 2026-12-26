"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { formatINR, type CreatorServiceType, type MarketplaceCreator } from "@/data/creatorMarketplace";
import { useMarketplaceCreators } from "@/lib/useMarketplaceCreators";

const objectives: { value: CreatorServiceType; label: string; mode: "personal" | "brand" }[] = [
  { value: "birthday", label: "Birthday wish", mode: "personal" },
  { value: "personal-video", label: "Personal video bite", mode: "personal" },
  { value: "video-call", label: "Video call", mode: "personal" },
  { value: "instagram-reel", label: "Instagram Reel", mode: "brand" },
  { value: "collab-reel", label: "Collab Reel", mode: "brand" },
  { value: "store-visit", label: "Store / showroom visit", mode: "brand" },
  { value: "event-appearance", label: "Event appearance", mode: "brand" },
  { value: "brand-promotion", label: "Brand campaign", mode: "brand" },
];

function numericEngagement(value: string) {
  const parsed = Number.parseFloat(value.replace("%", ""));
  return Number.isFinite(parsed) ? parsed : 0;
}

function lowestFixedPrice(creator: MarketplaceCreator) {
  const prices = creator.services
    .filter((service) => service.pricing === "fixed" && service.fromPrice)
    .map((service) => service.fromPrice as number);
  return prices.length ? Math.min(...prices) : null;
}

export default function CreatorMatchmaker() {
  const { creators } = useMarketplaceCreators();
  const [objective, setObjective] = useState<CreatorServiceType>("instagram-reel");
  const [category, setCategory] = useState("Any");
  const [city, setCity] = useState("Any");
  const [budget, setBudget] = useState("Any");
  const [hasRun, setHasRun] = useState(false);

  const categories = useMemo(
    () => ["Any", ...Array.from(new Set(creators.flatMap((creator) => [creator.category, ...creator.tags]))).sort()],
    [creators]
  );
  const cities = useMemo(() => ["Any", ...Array.from(new Set(creators.map((creator) => creator.city))).sort()], [creators]);
  const mode = objectives.find((item) => item.value === objective)?.mode ?? "brand";

  const matches = useMemo(() => {
    const maxBudget = budget === "Under ₹5K" ? 5000 : budget === "Under ₹10K" ? 10000 : null;
    return creators
      .map((creator) => {
        let score = 0;
        const reasons: string[] = [];
        const service = creator.services.find((item) => item.type === objective);
        if (service) {
          score += 52;
          reasons.push("offers this service");
        }
        const categoryMatch = category === "Any" || creator.category.toLowerCase().includes(category.toLowerCase()) || creator.tags.some((tag) => tag.toLowerCase() === category.toLowerCase());
        if (categoryMatch) {
          score += category === "Any" ? 8 : 18;
          if (category !== "Any") reasons.push(`${category} fit`);
        }
        if (city === "Any") score += 6;
        else if (creator.city === city) {
          score += 14;
          reasons.push(`${city} based`);
        }
        if (creator.verified) score += 4;
        score += Math.min(6, numericEngagement(creator.engagement) / 2);
        if (maxBudget && service?.pricing === "fixed" && service.fromPrice && service.fromPrice <= maxBudget) {
          score += 10;
          reasons.push("within budget");
        }
        return { creator, score: Math.min(99, Math.round(score)), reasons: reasons.slice(0, 3) };
      })
      .filter(({ creator }) => creator.services.some((service) => service.type === objective))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  }, [budget, category, city, creators, objective]);

  return (
    <section id="match" className="relative overflow-hidden border-y border-white/10 bg-[#0b0b0e] py-24">
      <div className="pointer-events-none absolute left-1/2 top-0 h-[38rem] w-[38rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-ember/10 blur-[120px]" />
      <div className="container-px relative mx-auto max-w-7xl">
        <div className="grid gap-8 lg:grid-cols-[.8fr_1.2fr] lg:items-start">
          <div className="rounded-[2rem] border border-white/10 bg-white/[.035] p-6 backdrop-blur-xl md:p-8 lg:sticky lg:top-28">
            <span className="eyebrow text-ember">Smart Creator Match</span>
            <h2 className="font-display mt-4 text-4xl font-semibold leading-[.98] text-paper md:text-5xl">Describe the outcome. We rank the fit.</h2>
            <p className="mt-4 text-sm leading-6 text-paper-dim">Fast relevance scoring from approved marketplace data—service fit, niche, city, engagement and visible personal rates. Final commercial suitability is still reviewed by TTFM.</p>

            <div className="mt-7 grid gap-3">
              <label className="text-xs text-steel">What do you need?</label>
              <select value={objective} onChange={(e) => { setObjective(e.target.value as CreatorServiceType); setHasRun(false); }} className="rounded-xl border border-white/10 bg-ink-raised px-4 py-3 text-sm text-paper outline-none focus:border-ember">
                {objectives.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
              </select>
              <div className="grid gap-3 sm:grid-cols-2">
                <select value={category} onChange={(e) => { setCategory(e.target.value); setHasRun(false); }} className="rounded-xl border border-white/10 bg-ink-raised px-4 py-3 text-sm text-paper outline-none focus:border-ember">
                  {categories.map((item) => <option key={item}>{item === "Any" ? "Any niche" : item}</option>)}
                </select>
                <select value={city} onChange={(e) => { setCity(e.target.value); setHasRun(false); }} className="rounded-xl border border-white/10 bg-ink-raised px-4 py-3 text-sm text-paper outline-none focus:border-ember">
                  {cities.map((item) => <option key={item}>{item === "Any" ? "Any city" : item}</option>)}
                </select>
              </div>
              {mode === "personal" && (
                <select value={budget} onChange={(e) => { setBudget(e.target.value); setHasRun(false); }} className="rounded-xl border border-white/10 bg-ink-raised px-4 py-3 text-sm text-paper outline-none focus:border-ember">
                  <option>Any</option><option>Under ₹5K</option><option>Under ₹10K</option>
                </select>
              )}
              <button onClick={() => setHasRun(true)} className="mt-2 rounded-xl bg-paper px-5 py-4 font-display font-semibold text-ink transition hover:bg-ember">Find best matches</button>
            </div>
          </div>

          <div className="min-h-[34rem] rounded-[2.5rem] border border-white/10 bg-[radial-gradient(circle_at_80%_10%,rgba(167,139,250,.10),transparent_32%),rgba(255,255,255,.02)] p-6 md:p-8">
            <div className="flex items-end justify-between gap-5 border-b border-white/10 pb-6">
              <div><span className="eyebrow">Live shortlist</span><h3 className="font-display mt-2 text-3xl font-semibold text-paper">{hasRun ? "Best current fits" : "Your match radar"}</h3></div>
              <span className="rounded-full border border-white/10 px-3 py-2 text-[10px] uppercase tracking-[.18em] text-steel">No pay-to-rank</span>
            </div>

            {!hasRun ? (
              <div className="flex min-h-[25rem] flex-col items-center justify-center text-center">
                <div className="relative flex h-44 w-44 items-center justify-center rounded-full border border-white/10 before:absolute before:inset-5 before:rounded-full before:border before:border-ember/30 after:absolute after:inset-10 after:rounded-full after:border after:border-white/10">
                  <span className="relative z-10 font-display text-2xl text-paper">Match</span>
                </div>
                <p className="mt-6 max-w-md text-sm leading-6 text-paper-dim">Set your requirement and TTFM will surface the strongest current creator fits without forcing you through dozens of profiles.</p>
              </div>
            ) : matches.length ? (
              <div className="mt-6 grid gap-4">
                {matches.map(({ creator, score, reasons }, index) => {
                  const personalFrom = lowestFixedPrice(creator);
                  return (
                    <div key={creator.slug} className="group grid gap-4 rounded-[1.75rem] border border-white/10 bg-black/20 p-4 transition hover:border-ember/40 sm:grid-cols-[88px_1fr_auto] sm:items-center">
                      <div className="relative h-24 overflow-hidden rounded-2xl bg-ink-raised sm:h-20">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={creator.image} alt={creator.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                        <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2 py-1 text-[9px] text-paper">#{index + 1}</span>
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2"><strong className="font-display text-xl text-paper">{creator.name}</strong><span className="text-xs text-steel">{creator.reach} reach</span></div>
                        <p className="mt-1 text-xs text-paper-dim">{creator.category} · {creator.city} · {creator.engagement} engagement</p>
                        <div className="mt-3 flex flex-wrap gap-2">{reasons.map((reason) => <span key={reason} className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] text-steel">{reason}</span>)}</div>
                        {mode === "personal" && personalFrom && <p className="mt-3 text-xs text-steel">Personal services from <strong className="text-paper">{formatINR(personalFrom)}</strong></p>}
                      </div>
                      <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                        <div className="relative flex h-14 w-14 items-center justify-center rounded-full" style={{ background: `conic-gradient(var(--ember) ${score * 3.6}deg, rgba(255,255,255,.08) 0deg)` }}>
                          <div className="absolute inset-[3px] rounded-full bg-[#101014]" />
                          <span className="relative z-10 text-xs font-semibold text-paper">{score}%</span>
                        </div>
                        <Link href={`/creators/talent/${creator.slug}`} className="text-xs font-semibold text-ember transition hover:text-paper">View →</Link>
                      </div>
                    </div>
                  );
                })}
                <p className="px-2 pt-1 text-[11px] leading-5 text-steel">Match score is a relevance aid, not a guarantee of creator acceptance, audience quality or campaign performance.</p>
              </div>
            ) : (
              <div className="flex min-h-[24rem] flex-col items-center justify-center text-center"><p className="text-paper-dim">No strong current match.</p><a href="#request-any" className="mt-4 text-sm text-ember">Request any creator →</a></div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
