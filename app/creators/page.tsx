import Link from "next/link";
import MarketplaceHero from "@/components/creators/MarketplaceHero";
import ServiceMarketplace from "@/components/creators/ServiceMarketplace";
import CreatorDiscovery from "@/components/creators/CreatorDiscovery";
import CreatorMatchmaker from "@/components/creators/CreatorMatchmaker";


import RequestAnyCreator from "@/components/creators/RequestAnyCreator";
import MarketplaceHowItWorks from "@/components/creators/MarketplaceHowItWorks";

export default function CreatorsPage() {
  return (
    <>
      <MarketplaceHero />
      <ServiceMarketplace />
      <CreatorMatchmaker />
      <CreatorDiscovery />

      <section className="border-t border-white/10 bg-[#0d0d13] py-20">
        <div className="container-px mx-auto max-w-7xl">
          <span className="eyebrow text-ember">TTFM Creators OS</span>
          <h2 className="font-display mt-4 text-4xl font-semibold text-paper md:text-6xl">Tools for every side of a collaboration.</h2>
          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[
              { href: "/creators/ugc", title: "UGC Studio", desc: "Source creator-made ads, demos, reels and product videos with explicit usage rights." },
              { href: "/creators/media-kit", title: "Creator Media Kit", desc: "Build and export a professional creator profile in your own browser." },
              { href: "/creators/promotion", title: "Creator Launch Promotion Kit", desc: "Prepare optional Instagram collab announcements, booking links and video scripts." },
              { href: "/creators/workspace", title: "Creator & Brand Workspace", desc: "Access campaign tools and operational account-based modules." },
              { href: "/creators/campaign-planner", title: "Campaign Intelligence", desc: "Compare creator profiles and prepare a detailed campaign shortlist." },
              { href: "/creators/verify", title: "Private Profile Verification", desc: "Claim your Instagram identity by official DM, bio challenge or approved management route—no login sharing." },
              { href: "/creators/talent-management", title: "Private Celebrity Desk", desc: "Manager-first representation, confidential pricing and carefully scoped bookings." },
            ].map(({ href, title, desc }) => (
              <Link key={href} href={href} className="group rounded-3xl border border-white/10 bg-white/[.035] p-7 transition hover:border-ember/50">
                <h3 className="font-display text-2xl text-paper">{title}</h3>
                <p className="mt-4 min-h-20 text-sm leading-7 text-paper-dim">{desc}</p>
                <span className="mt-6 block text-sm text-ember">Explore →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <RequestAnyCreator />
      <MarketplaceHowItWorks />

      <section className="relative overflow-hidden bg-ink py-28">
        <div className="container-px mx-auto max-w-7xl">
          <div className="grid overflow-hidden rounded-[2.5rem] border border-white/10 bg-[radial-gradient(circle_at_20%_20%,rgba(167,139,250,.13),transparent_35%),radial-gradient(circle_at_80%_70%,rgba(34,211,238,.1),transparent_35%),rgba(255,255,255,.025)] lg:grid-cols-2">
            <div className="p-8 md:p-12">
              <span className="eyebrow text-ember">For creators</span>
              <h2 className="font-display mt-4 text-4xl font-semibold text-paper md:text-6xl">Your profile. Your rates. Your choice.</h2>
              <p className="mt-5 max-w-xl text-sm leading-7 text-paper-dim">Apply once, choose the services you want to offer, set starting rates for personal requests and receive commercial enquiries through a managed workflow.</p>
              <Link href="/creators/join" className="mt-8 inline-flex rounded-full bg-paper px-7 py-4 text-sm font-semibold text-ink transition hover:bg-ember">Join the creator network</Link>
            </div>
            <div className="border-t border-white/10 p-8 md:p-12 lg:border-l lg:border-t-0">
              <span className="eyebrow text-ember">For brands</span>
              <h2 className="font-display mt-4 text-4xl font-semibold text-paper md:text-6xl">Stop chasing DMs.</h2>
              <p className="mt-5 max-w-xl text-sm leading-7 text-paper-dim">Share one campaign brief and let TTFM coordinate creator selection, rates, availability, deliverables, usage rights and production requirements.</p>
              <Link href="/creators/brands" className="mt-8 inline-flex rounded-full border border-paper/25 px-7 py-4 text-sm font-semibold text-paper transition hover:border-ember hover:text-ember">Send a brand brief</Link>
            </div>
          </div>

          <div className="mt-16 text-center">
            <span className="eyebrow">TTFM Creators</span>
            <h2 className="font-display mx-auto mt-5 max-w-5xl text-[11vw] font-semibold leading-[.92] text-paper sm:text-[8vw] md:text-[6vw]">Access creators without the friction.</h2>
            <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-paper-dim">Personal moments, public appearances and serious brand collaborations—one creator access platform.</p>
          </div>
        </div>
      </section>
    </>
  );
}
