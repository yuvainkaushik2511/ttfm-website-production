import type { Metadata } from "next";
import Link from "next/link";
import CreatorJoinForm from "@/components/creators/CreatorJoinForm";

export const metadata: Metadata = {
  title: "Join as a Creator | TTFM Creators",
  description: "Apply to list your creator profile on TTFM Creators and receive fan, brand and event requests after approval.",
  alternates: { canonical: "/creators/join" },
};

export default function CreatorJoinPage() {
  return (
    <div className="min-h-screen bg-ink pt-28">
      <div className="container-px mx-auto max-w-7xl pb-24">
        <Link href="/creators" className="text-xs text-paper-dim transition hover:text-ember">← Back to TTFM Creators</Link>
        <div className="mt-10 grid gap-10 lg:grid-cols-[.8fr_1.2fr] lg:items-start">
          <div className="lg:sticky lg:top-28">
            <span className="eyebrow text-ember">Creator Portal</span>
            <h1 className="font-display mt-5 text-5xl font-semibold leading-[.95] text-paper md:text-7xl">Turn your audience into opportunities.</h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-paper-dim">List the services you actually want to accept: fan video bites, birthday wishes, Reels, collaborations, store visits, events, brand deals and more.</p>

            <div className="mt-8 space-y-4">
              {[
                ["Approval first", "Your profile stays private until TTFM verifies and approves it."],
                ["You control services", "Choose which request types you want to receive and set starting rates where appropriate."],
                ["Commercial deals stay flexible", "Brand work can remain custom quote because deliverables, usage rights and exclusivity change pricing."],
                ["Accept or decline", "A request is an enquiry, not an automatic commitment."],
              ].map(([title, copy], i) => (
                <div key={title} className="grid grid-cols-[36px_1fr] gap-3 border-t border-white/10 pt-4"><span className="text-xs text-ember">0{i + 1}</span><div><strong className="text-sm text-paper">{title}</strong><p className="mt-1 text-xs leading-5 text-steel">{copy}</p></div></div>
              ))}
            </div>
          </div>
          <CreatorJoinForm />
        </div>
      </div>
    </div>
  );
}
