import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BookingRequestForm from "@/components/creators/BookingRequestForm";
import { findMarketplaceCreator, marketplaceCreators, type MarketplaceCreator } from "@/data/creatorMarketplace";
import { getPublishedMarketplaceCreator, isMarketplaceDatabaseConfigured } from "@/lib/creatorMarketplaceDb";

export const dynamicParams = true;

export function generateStaticParams() {
  return process.env.NODE_ENV === "production"
    ? []
    : marketplaceCreators.map((creator) => ({ slug: creator.slug }));
}

async function resolveCreator(slug: string): Promise<MarketplaceCreator | null> {
  if (isMarketplaceDatabaseConfigured()) {
    try {
      const creator = await getPublishedMarketplaceCreator(slug);
      if (creator) return creator;
    } catch (error) {
      console.error("[TTFM Creators] profile DB error", error);
    }
  }
  return process.env.NODE_ENV === "production" ? null : findMarketplaceCreator(slug) ?? null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const creator = await resolveCreator(slug);
  if (!creator) return { title: "Creator not found — TTFM Creators" };
  return {
    title: `${creator.name} — Book & Collaborate | TTFM Creators`,
    description: `Request ${creator.name} for personalised videos, appearances and brand collaborations through TTFM Creators.`,
    alternates: { canonical: `/creators/talent/${creator.slug}` },
    robots: creator.verified ? { index: true, follow: true } : { index: false, follow: false },
  };
}

export default async function TalentProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const creator = await resolveCreator(slug);
  if (!creator) notFound();

  return (
    <div className="min-h-screen bg-ink pt-28">
      <div className="container-px mx-auto max-w-7xl pb-24">
        <Link href="/creators#discover" className="text-xs text-paper-dim transition hover:text-ember">← Back to creators</Link>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.1fr_.9fr] lg:items-start">
          <div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-[2.5rem] border border-white/10 bg-ink-raised">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={creator.image} alt={creator.name} className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-transparent" />
              <div className="absolute bottom-7 left-7 right-7 flex items-end justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2"><h1 className="font-display text-4xl font-semibold text-paper md:text-6xl">{creator.name}</h1>{creator.verified && <span className="rounded-full bg-paper px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-ink">Approved</span>}</div>
                  <p className="mt-2 text-sm text-paper-dim">{creator.handle} · {creator.city}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/50 px-4 py-3 text-right backdrop-blur"><strong className="font-display text-xl text-paper">{creator.reach}</strong><span className="block text-[10px] uppercase tracking-wider text-steel">reach</span></div>
              </div>
            </div>

            <div className="mt-7 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 p-5"><span className="text-xs text-steel">Category</span><strong className="mt-2 block font-display text-lg text-paper">{creator.category}</strong></div>
              <div className="rounded-2xl border border-white/10 p-5"><span className="text-xs text-steel">Engagement</span><strong className="mt-2 block font-display text-lg text-paper">{creator.engagement}</strong></div>
              <div className="rounded-2xl border border-white/10 p-5"><span className="text-xs text-steel">Languages</span><strong className="mt-2 block font-display text-lg text-paper">{creator.languages.join(" · ")}</strong></div>
            </div>

            <div className="mt-8 rounded-[2rem] border border-white/10 bg-white/[.025] p-7">
              <span className="eyebrow">About</span>
              <p className="mt-4 max-w-3xl text-base leading-7 text-paper-dim">{creator.bio}</p>
              <div className="mt-5 flex flex-wrap gap-2">{creator.tags.map((tag) => <span key={tag} className="rounded-full border border-white/10 px-3 py-1 text-xs text-steel">{tag}</span>)}</div>
            </div>

            {creator.sampleVideo && (
              <div className="mt-8 overflow-hidden rounded-[2rem] border border-white/10 bg-white/[.025] p-5">
                <div className="mb-4 flex items-center justify-between gap-4 px-2">
                  <div><span className="eyebrow">Creator sample</span><h2 className="font-display mt-2 text-2xl font-semibold text-paper">See how they show up on camera.</h2></div>
                  <span className="rounded-full border border-white/10 px-3 py-1 text-[10px] uppercase tracking-wider text-steel">Approved media</span>
                </div>
                <video src={creator.sampleVideo} controls playsInline preload="metadata" className="max-h-[70vh] w-full rounded-2xl bg-black object-contain" />
              </div>
            )}

            <div className="mt-8 rounded-[2rem] border border-white/10 p-7">
              <h2 className="font-display text-2xl font-semibold text-paper">How commercial bookings work</h2>
              <div className="mt-6 grid gap-5 sm:grid-cols-3">
                <div><span className="text-xs text-ember">01</span><strong className="mt-2 block text-sm text-paper">Brief</strong><p className="mt-1 text-xs leading-5 text-steel">Tell us deliverables, platform, date, city and objective.</p></div>
                <div><span className="text-xs text-ember">02</span><strong className="mt-2 block text-sm text-paper">Approval</strong><p className="mt-1 text-xs leading-5 text-steel">Creator reviews brand fit, scope and availability.</p></div>
                <div><span className="text-xs text-ember">03</span><strong className="mt-2 block text-sm text-paper">Terms</strong><p className="mt-1 text-xs leading-5 text-steel">Final quote covers posting, production and usage rights.</p></div>
              </div>
            </div>
          </div>

          <div className="lg:sticky lg:top-28">
            <BookingRequestForm creator={creator} />
            <p className="mt-4 px-3 text-xs leading-5 text-steel">{creator.responseTime}. TTFM acts as the booking and coordination layer; creators retain final approval over requests and content.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
