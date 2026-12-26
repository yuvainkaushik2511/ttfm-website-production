import Link from "next/link";
import type { Metadata } from "next";
export const metadata: Metadata = {title:"Creator & Brand Workspace | TTFM Creators"};
const modules = [
  {group:"Creator Studio",name:"Media Kit Builder",desc:"Create and export a professional creator profile and portable portfolio.",href:"/creators/media-kit",status:"Available"},
  {group:"Creator Studio",name:"Content Brief Builder",desc:"Draft hooks, content structure and rights checklists from your inputs.",href:"/creators/content-studio",status:"Available"},
  {group:"Campaign Intelligence",name:"Campaign Planner",desc:"Shortlist approved creators, compare available starting rates and prepare your brand brief.",href:"/creators/campaign-planner",status:"Available"},
  {group:"Campaign Intelligence",name:"Performance Calculator",desc:"Calculate CTR, CPM, cost per lead and ROAS using real campaign measurements.",href:"/creators/analytics",status:"Available"},
  {group:"Talent Trust",name:"Passwordless Verification",desc:"Official DM, bio code, professional email and verified-manager routes. Human approval required.",href:"/creators/verify",status:"Backend configuration pending"},
  {group:"Premium Talent",name:"Celebrity & Manager Desk",desc:"Private representation workflow, confidential rates, public listing permissions and discreet brand enquiries.",href:"/creators/talent-management",status:"Available"},
  {group:"Creator Growth",name:"Promotion & Booking Links",desc:"Build optional creator launch Reel scripts, captions and tracking links.",href:"/creators/promotion",status:"Available"},
  {group:"Admin Operations",name:"Creator Acquisition Command",desc:"CRM CSV import, pending claim reviews, verified social sync and contact segmentation.",href:"/creators/operations",status:"Backend configuration pending"},
  {group:"Creator Commerce",name:"UGC Studio",desc:"Request creator-made product demonstrations, ads, content packages and revisions.",href:"/creators/ugc",status:"Available"},
  {group:"Account Foundation",name:"Secure Creator & Brand Account",desc:"Email login, private booking and campaign history, creator profile ownership and authenticated booking request UI.",href:"/creators/account",status:"Backend configuration pending"},
  {group:"Managed Sales",name:"Brand Campaign Enquiries",desc:"Capture a scoped campaign brief for manual negotiation, review and future automation.",href:"/creators/brands",status:"Webhook pending"},
  {group:"Payments",name:"Bookings & Creator Payouts",desc:"Transactional payment, refunds and payouts remain disabled pending secure gateway integration.",href:"/creators/account",status:"Not enabled"},
];
export default function WorkspacePage(){
  return <div className="min-h-screen bg-ink pb-24 pt-32">
    <div className="container-px mx-auto max-w-7xl">
      <Link href="/creators" className="text-xs text-paper-dim hover:text-ember">← TTFM Creators</Link>
      <span className="eyebrow mt-12 block text-ember">TTFM Creators OS</span>
      <h1 className="font-display mt-4 text-5xl font-semibold text-paper md:text-7xl">Creator & Brand Workspace.</h1>
      <p className="mt-6 max-w-3xl text-sm leading-7 text-paper-dim">Professional creator and brand tools, with clear readiness status for features that require secure accounts, private databases, payments and automation integrations.</p>
      <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {modules.map(({group,name,desc,href,status})=><article key={name} className="rounded-3xl border border-white/10 bg-white/[.035] p-6">
          <span className="text-[10px] uppercase tracking-wider text-ember">{group}</span>
          <h2 className="font-display mt-4 text-2xl text-paper">{name}</h2>
          <p className="mt-4 min-h-32 text-sm leading-6 text-paper-dim">{desc}</p>
          <span className={status==="Available"?"text-xs text-emerald-300":"text-xs text-amber-200"}>{status}</span>
          <Link href={href} className="mt-5 block rounded-full border border-white/15 px-4 py-3 text-center text-xs text-paper transition hover:border-ember">Open →</Link>
        </article>)}
      </div>
      <p className="mt-12 text-xs leading-6 text-steel">No mock creator data, invented earnings or simulated payments are represented as real transactions. Private account data is accessible only after authentication and role-based policies are configured.</p>
    </div>
  </div>;
}
