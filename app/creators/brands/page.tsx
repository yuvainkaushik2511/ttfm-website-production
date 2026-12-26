import type { Metadata } from "next";
import Link from "next/link";
import BrandBriefForm from "@/components/creators/BrandBriefForm";

export const metadata: Metadata = {
  title: "Brand Collaborations | TTFM Creators",
  description: "Send a creator marketing brief to TTFM Creators for Reels, collaborations, appearances, launches and ambassador campaigns.",
  alternates: { canonical: "/creators/brands" },
};

export default function BrandBriefPage() {
  return (
    <div className="min-h-screen bg-ink pt-28">
      <div className="container-px mx-auto max-w-7xl pb-24">
        <Link href="/creators" className="text-xs text-paper-dim transition hover:text-ember">← Back to TTFM Creators</Link>
        <div className="mt-10 grid gap-10 lg:grid-cols-[.8fr_1.2fr] lg:items-start">
          <div className="lg:sticky lg:top-28">
            <span className="eyebrow text-ember">For brands & agencies</span>
            <h1 className="font-display mt-5 text-5xl font-semibold leading-[.95] text-paper md:text-7xl">One brief. The right creators.</h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-paper-dim">Tell us the campaign goal, deliverables, city, budget and rights. TTFM can source, shortlist and coordinate creators instead of making your team chase individual DMs.</p>
            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {["Creator shortlisting", "Rate & availability coordination", "Deliverable scoping", "Usage-rights clarification", "Production support", "Multi-creator campaign management"].map((item) => <div key={item} className="rounded-2xl border border-white/10 px-4 py-3 text-sm text-paper-dim">✓ {item}</div>)}
            </div>
          </div>
          <BrandBriefForm />
        </div>
      </div>
    </div>
  );
}
