import Link from "next/link";

const fanSteps = [
  ["01", "Search a creator", "Browse approved creators by niche, city, reach or requirement."],
  ["02", "Choose what you need", "Birthday, personal bite, video call, Reel, event, visit or custom collaboration."],
  ["03", "Send the brief", "Add names, occasion, date, talking points and delivery details."],
  ["04", "Creator accepts", "Availability and final scope are confirmed before fulfilment."],
];

const creatorSteps = [
  ["01", "Apply", "Submit your identity, social profiles, audience details and categories."],
  ["02", "Verify", "TTFM reviews identity, account ownership, content fit and basic audience quality."],
  ["03", "Set services & rates", "Choose what you offer and keep commercial work as custom quote where needed."],
  ["04", "Go live after approval", "Only approved profiles become searchable and start receiving requests."],
];

export default function MarketplaceHowItWorks() {
  return (
    <section id="how" className="relative border-y border-line bg-[#0d0d10] py-24">
      <div className="container-px mx-auto max-w-7xl">
        <span className="eyebrow">How TTFM Creators works</span>
        <h2 className="font-display mt-4 max-w-4xl text-4xl font-semibold text-paper md:text-6xl">Simple for clients. Controlled for creators.</h2>

        <div className="mt-12 grid gap-5 lg:grid-cols-2">
          <div className="rounded-[2rem] border border-white/10 bg-white/[.03] p-7 md:p-9">
            <div className="flex items-center justify-between"><h3 className="font-display text-2xl font-semibold text-paper">For fans & clients</h3><span className="eyebrow text-ember">Book</span></div>
            <div className="mt-8 space-y-7">
              {fanSteps.map(([number, title, copy]) => (
                <div key={number} className="grid grid-cols-[44px_1fr] gap-4"><span className="font-display text-sm text-ember">{number}</span><div><h4 className="font-display text-lg text-paper">{title}</h4><p className="mt-1 text-sm leading-6 text-paper-dim">{copy}</p></div></div>
              ))}
            </div>
          </div>

          <div className="rounded-[2rem] border border-ember/20 bg-ember/[.04] p-7 md:p-9">
            <div className="flex items-center justify-between"><h3 className="font-display text-2xl font-semibold text-paper">For creators</h3><span className="eyebrow text-ember">List</span></div>
            <div className="mt-8 space-y-7">
              {creatorSteps.map(([number, title, copy]) => (
                <div key={number} className="grid grid-cols-[44px_1fr] gap-4"><span className="font-display text-sm text-ember">{number}</span><div><h4 className="font-display text-lg text-paper">{title}</h4><p className="mt-1 text-sm leading-6 text-paper-dim">{copy}</p></div></div>
              ))}
            </div>
            <Link href="/creators/join" className="mt-9 inline-flex rounded-full bg-paper px-6 py-3 text-sm font-semibold text-ink transition hover:bg-ember">Apply as a creator</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
