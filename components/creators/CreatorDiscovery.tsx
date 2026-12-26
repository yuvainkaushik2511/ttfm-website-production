"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { creatorCategories, creatorCities, formatINR } from "@/data/creatorMarketplace";
import { useMarketplaceCreators } from "@/lib/useMarketplaceCreators";

export default function CreatorDiscovery() {
  const { creators } = useMarketplaceCreators();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [city, setCity] = useState("All India");
  const categoryOptions = useMemo(
    () => [...new Set([...creatorCategories, ...creators.map((creator) => creator.category).filter(Boolean)])],
    [creators]
  );
  const cityOptions = useMemo(
    () => [...new Set([...creatorCities, ...creators.map((creator) => creator.city).filter(Boolean)])],
    [creators]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return creators.filter((creator) => {
      const matchesQuery = !q || [creator.name, creator.handle, creator.category, creator.city, ...creator.tags].join(" ").toLowerCase().includes(q);
      const matchesCategory = category === "All" || creator.category.toLowerCase().includes(category.toLowerCase()) || creator.tags.some((tag) => tag.toLowerCase() === category.toLowerCase());
      const matchesCity = city === "All India" || creator.city === city;
      return matchesQuery && matchesCategory && matchesCity;
    });
  }, [creators, query, category, city]);

  return (
    <section id="discover" className="relative bg-ink py-24">
      <div className="container-px mx-auto max-w-7xl">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="eyebrow">Discover creators</span>
            <h2 className="font-display mt-4 text-4xl font-semibold text-paper md:text-6xl">Find the right face.</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {categoryOptions.map((item) => (
              <button key={item} onClick={() => setCategory(item)} className={`rounded-full border px-4 py-2 text-xs transition ${category === item ? "border-ember bg-ember text-ink" : "border-white/10 text-paper-dim hover:border-white/30"}`}>
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid gap-3 rounded-3xl border border-white/10 bg-white/[.03] p-4 md:grid-cols-[1fr_220px_auto]">
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, niche, city..." className="rounded-2xl border border-white/10 bg-ink-raised px-4 py-3 text-sm text-paper outline-none focus:border-ember" />
          <select value={city} onChange={(e) => setCity(e.target.value)} className="rounded-2xl border border-white/10 bg-ink-raised px-4 py-3 text-sm text-paper outline-none focus:border-ember">
            {cityOptions.map((item) => <option key={item}>{item}</option>)}
          </select>
          <div className="flex items-center px-3 text-xs text-steel">{filtered.length} creator{filtered.length === 1 ? "" : "s"}</div>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((creator) => {
            const fixedServices = creator.services.filter((service) => service.pricing === "fixed" && service.fromPrice);
            const lowestPrice = fixedServices.length ? Math.min(...fixedServices.map((service) => service.fromPrice!)) : null;
            return (
              <Link key={creator.slug} href={`/creators/talent/${creator.slug}`} className="group overflow-hidden rounded-[2rem] border border-white/10 bg-white/[.035] transition duration-300 hover:-translate-y-1 hover:border-ember/40">
                <div className="relative aspect-[4/3] overflow-hidden bg-ink-raised">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={creator.image} alt={creator.name} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-transparent" />
                  <div className="absolute left-4 top-4 flex gap-2">
                    {creator.verified && <span className="rounded-full bg-paper px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-ink">Approved</span>}
                  </div>
                  <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
                    <div>
                      <div className="font-display text-2xl font-semibold text-paper">{creator.name}</div>
                      <div className="mt-1 text-xs text-paper-dim">{creator.handle} · {creator.city}</div>
                    </div>
                    <div className="rounded-full bg-black/50 px-3 py-2 text-xs text-paper backdrop-blur">{creator.reach}</div>
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-sm text-paper-dim">{creator.category}</span>
                    <span className="text-xs text-steel">{creator.engagement} eng.</span>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {creator.services.slice(0, 3).map((service) => <span key={service.type} className="rounded-full border border-white/10 px-3 py-1 text-[11px] text-steel">{service.label}</span>)}
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                    <span className="text-xs text-steel">{lowestPrice ? <>Personal from <strong className="text-paper">{formatINR(lowestPrice)}</strong></> : "Custom quote"}</span>
                    <span className="text-sm text-ember">View & book →</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {!filtered.length && <div className="mt-8 rounded-3xl border border-white/10 p-10 text-center text-paper-dim">No exact match in the public directory.<div className="mt-4 flex flex-wrap justify-center gap-3"><a href="#request-any" className="rounded-full bg-paper px-5 py-3 text-xs font-semibold text-ink transition hover:bg-ember">Request this creator</a><a href="/creators/brands" className="rounded-full border border-white/15 px-5 py-3 text-xs font-semibold text-paper transition hover:border-ember hover:text-ember">Send a brand brief</a></div></div>}
      </div>
    </section>
  );
}
