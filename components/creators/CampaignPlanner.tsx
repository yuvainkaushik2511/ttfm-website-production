"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useMarketplaceCreators } from "@/lib/useMarketplaceCreators";
import { formatINR, type MarketplaceCreator } from "@/data/creatorMarketplace";

type Objective = "instagram-reel" | "collab-reel" | "store-visit" | "brand-promotion";
const objectives: Record<Objective, string> = {
  "instagram-reel": "Instagram Reels",
  "collab-reel": "Collaboration Reels",
  "store-visit": "Store / Showroom Visits",
  "brand-promotion": "Brand Campaigns",
};
const budgets = [25000, 50000, 100000, 250000, 500000];
const creatorCap = 8;
function engagement(creator: MarketplaceCreator) {
  const e = Number.parseFloat(creator.engagement);
  return Number.isFinite(e) ? e : 0;
}
function estimateRange(creator: MarketplaceCreator, objective: Objective): { low: number; high: number } | null {
  const service = creator.services.find((item) => item.type === objective);
  if (!service || !service.fromPrice || service.pricing !== "fixed") return null;
  return { low: service.fromPrice, high: Math.ceil(service.fromPrice * 1.3) };
}

export default function CampaignPlanner() {
  const { creators, loading, source } = useMarketplaceCreators();
  const [objective, setObjective] = useState<Objective>("instagram-reel");
  const [city, setCity] = useState("Any city");
  const [niche, setNiche] = useState("Any niche");
  const [budget, setBudget] = useState(100000);
  const [selected, setSelected] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const cities = useMemo(() => ["Any city", ...new Set(creators.map((c) => c.city))], [creators]);
  const niches = useMemo(() => ["Any niche", ...new Set(creators.map((c) => c.category))], [creators]);
  const eligible = useMemo(() => creators
    .filter((c) => c.services.some((s) => s.type === objective))
    .filter((c) => city === "Any city" || c.city === city)
    .filter((c) => niche === "Any niche" || c.category === niche)
    .sort((a, b) => engagement(b) - engagement(a))
    .slice(0, 24), [creators, objective, city, niche]);
  const shortlist = eligible.filter((c) => selected.includes(c.slug));
  const estimatedMin = shortlist.reduce((total, creator) => total + (estimateRange(creator, objective)?.low || 0), 0);
  const unknownQuotes = shortlist.filter((creator) => !estimateRange(creator, objective)).length;
  const within = estimatedMin <= budget && unknownQuotes === 0;
  const summary = [
    "TTFM Creators - Campaign Brief",
    "Objective: " + objectives[objective],
    "Target city: " + city,
    "Niche: " + niche,
    "Campaign budget: " + formatINR(budget),
    "Selected creators: " + (shortlist.map((c) => c.name + " (" + c.city + ")").join(", ") || "TTFM to shortlist"),
    "Known starting rates: " + (shortlist.length ? formatINR(estimatedMin) : "Not calculated"),
    "Custom quote required: " + (unknownQuotes ? "Yes, for " + unknownQuotes + " creator(s)" : "No"),
    "Note: Indicative planning only. Taxes, platform fees, rights, production, dates and final creator quotes require approval.",
  ].join("\n");
  function toggle(slug: string) {
    setSelected((current) => current.includes(slug) ? current.filter((s) => s !== slug) : current.length < creatorCap ? [...current, slug] : current);
    setCopied(false);
  }
  return (
    <section id="campaign-planner" className="bg-[#101015] border-y border-white/10 py-24">
      <div className="container-px mx-auto max-w-7xl">
        <span className="eyebrow text-ember">TTFM Campaign Workspace · Preview</span>
        <h2 className="font-display mt-4 max-w-4xl text-4xl font-semibold text-paper md:text-6xl">Build a campaign shortlist before the first call.</h2>
        <p className="mt-5 max-w-3xl text-sm leading-7 text-paper-dim">Plan by service, region, niche and budget. Shortlist only approved public creators. This is a transparent rules-based planning tool—not AI-generated reach projections or a confirmed quote.</p>
        <div className="mt-10 grid gap-6 lg:grid-cols-[340px_1fr]">
          <div className="h-fit space-y-4 rounded-3xl border border-white/10 bg-white/[.035] p-6">
            <label className="block text-xs text-paper-dim">Campaign deliverable
              <select className="mt-2 w-full rounded-xl border border-white/10 bg-ink-raised p-3 text-paper" value={objective} onChange={(e) => { setObjective(e.target.value as Objective); setSelected([]); }}>
                {Object.entries(objectives).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
              </select>
            </label>
            <label className="block text-xs text-paper-dim">City
              <select className="mt-2 w-full rounded-xl border border-white/10 bg-ink-raised p-3 text-paper" value={city} onChange={(e) => { setCity(e.target.value); setSelected([]); }}>
                {cities.map((value) => <option key={value}>{value}</option>)}
              </select>
            </label>
            <label className="block text-xs text-paper-dim">Creator niche
              <select className="mt-2 w-full rounded-xl border border-white/10 bg-ink-raised p-3 text-paper" value={niche} onChange={(e) => { setNiche(e.target.value); setSelected([]); }}>
                {niches.map((value) => <option key={value}>{value}</option>)}
              </select>
            </label>
            <label className="block text-xs text-paper-dim">Total campaign budget
              <select className="mt-2 w-full rounded-xl border border-white/10 bg-ink-raised p-3 text-paper" value={budget} onChange={(e) => setBudget(Number(e.target.value))}>
                {budgets.map((value) => <option key={value} value={value}>{formatINR(value)}</option>)}
              </select>
            </label>
            <div className="rounded-xl border border-white/10 p-4 text-xs leading-6 text-paper-dim">
              <div>Shortlisted: <strong className="text-paper">{shortlist.length}/{creatorCap}</strong></div>
              <div>Known creator starting rates: <strong className="text-paper">{formatINR(estimatedMin)}</strong></div>
              <div>Custom quotes needed: <strong className="text-paper">{unknownQuotes}</strong></div>
              {shortlist.length > 0 && <div className={within ? "text-emerald-300" : "text-amber-300"}>{within ? "Starting rates are within budget (other costs excluded)." : "Budget fit cannot be confirmed. Request final quotes."}</div>}
            </div>
            <button type="button" disabled={!shortlist.length} onClick={async () => { try { await navigator.clipboard.writeText(summary); setCopied(true); } catch { setCopied(false); } }} className="w-full rounded-xl border border-white/20 px-4 py-3 text-sm text-paper hover:border-ember disabled:opacity-40">{copied ? "Brief copied ✓" : "Copy shortlist brief"}</button>
            <Link href={"/creators/brands?"+new URLSearchParams({objective: objectives[objective],targetCities:city === "Any city" ? "" : city,creatorTier:niche === "Any niche" ? "" : niche,brief:summary}).toString()} className="block rounded-xl bg-paper px-4 py-4 text-center text-sm font-semibold text-ink hover:bg-ember">Request final campaign quote →</Link>
            <p className="text-xs leading-5 text-steel">No booking or payment is placed here. Final pricing and creator acceptance are handled after review.</p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white/[.025] p-6">
            <div className="mb-6 flex items-center justify-between gap-3"><h3 className="font-display text-2xl text-paper">Creator shortlist</h3><span className="text-xs text-steel">{eligible.length} eligible</span></div>
            {loading && <p className="text-sm text-paper-dim">Loading approved creators...</p>}
            {!loading && !eligible.length && <div className="rounded-2xl border border-white/10 p-8 text-sm leading-7 text-paper-dim">No approved creators match the current filters. {source === "unconfigured" ? "The production creator database is not connected yet." : "Try another city or niche, or request manual sourcing."} You can still submit a brand brief.</div>}
            <div className="grid gap-3 md:grid-cols-2">
              {eligible.map((creator) => {const quote = estimateRange(creator,objective); const active = selected.includes(creator.slug); return (
                <button type="button" onClick={() => toggle(creator.slug)} aria-pressed={active} key={creator.slug} className={"flex gap-4 rounded-2xl border p-4 text-left transition "+(active ? "border-ember bg-ember/[.08]" : "border-white/10 hover:border-white/30")}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={creator.image} alt="" className="h-16 w-16 rounded-xl object-cover" />
                  <span className="min-w-0 flex-1"><strong className="block truncate text-sm text-paper">{creator.name}</strong><span className="mt-1 block text-xs text-steel">{creator.city} · {creator.category}</span><span className="mt-2 block text-xs text-paper-dim">{quote ? "From "+formatINR(quote.low) : "Custom quote required"}</span></span>
                  <span className="text-lg text-ember">{active ? "✓" : "+"}</span>
                </button>
              );})}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
