import Link from "next/link";
import { serviceCatalog } from "@/data/creatorMarketplace";

export default function ServiceMarketplace() {
  return (
    <section id="services" className="relative border-y border-line bg-ink py-24">
      <div className="container-px mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="eyebrow">Book by requirement</span>
            <h2 className="font-display mt-4 max-w-3xl text-4xl font-semibold leading-tight text-paper md:text-6xl">One creator. Many ways to engage.</h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-paper-dim">Personal requests can use visible starting prices. Commercial work routes through a managed brief because rights, duration, posting and production change the quote.</p>
        </div>

        <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {serviceCatalog.map((service) => (
            <a
              key={service.intent}
              href={`#discover`}
              className="group min-h-48 rounded-3xl border border-white/10 bg-white/[.035] p-6 transition duration-300 hover:-translate-y-1 hover:border-ember/50 hover:bg-white/[.06]"
            >
              <div className="flex items-center justify-between">
                <span className="text-2xl" aria-hidden>{service.icon}</span>
                <span className="text-xs text-steel transition group-hover:text-ember">Explore →</span>
              </div>
              <h3 className="font-display mt-8 text-2xl font-semibold text-paper">{service.label}</h3>
              <p className="mt-3 text-sm leading-6 text-paper-dim">{service.copy}</p>
            </a>
          ))}
        </div>

        <div className="mt-8 flex flex-col gap-3 rounded-3xl border border-ember/20 bg-ember/[.06] p-6 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="font-display text-xl font-semibold text-paper">Planning a brand campaign?</div>
            <p className="mt-1 text-sm text-paper-dim">Send one brief. TTFM can shortlist creators, negotiate deliverables, usage rights and production.</p>
          </div>
          <Link href="/creators/brands" className="rounded-full bg-paper px-6 py-3 text-center text-sm font-semibold text-ink transition hover:bg-ember">Create brand brief</Link>
        </div>
      </div>
    </section>
  );
}
