import type {Metadata} from "next";
import Link from "next/link";
import CreatorOperations from "@/components/creators/CreatorOperations";
import CreatorSocialSync from "@/components/creators/CreatorSocialSync";
import CreatorOutreachDesk from "@/components/creators/CreatorOutreachDesk";
export const metadata:Metadata={title:"Creator Acquisition Operations | TTFM Creators",robots:{index:false,follow:false}};
export default function OperationsPage(){return <main className="min-h-screen bg-[#080a0e] pb-28 pt-32 text-[#f4f0e8]">
 <div className="container-px mx-auto max-w-7xl">
 <Link href="/creators/admin" className="text-xs uppercase tracking-[.18em] text-[#c6b18a]">← Secure staff dashboard</Link>
 <div className="mt-10 grid gap-7 border-b border-[#b49a6b]/20 pb-10 lg:grid-cols-[1fr_.65fr]">
  <div><span className="text-xs uppercase tracking-[.3em] text-[#c4ae7f]">TTFM / Acquisition command</span><h1 className="font-editorial mt-5 text-5xl md:text-7xl">Talent operations.</h1><p className="mt-5 max-w-2xl text-sm leading-7 text-[#aeb0ae]">Legacy CRM import, consent-safe segmentation and private verification reviews in one secure control centre.</p></div>
  <div className="rounded-3xl border border-[#b49a6b]/20 bg-white/[.025] p-6"><span className="text-xs uppercase tracking-widest text-[#c4ae7f]">Operating principles</span><p className="mt-4 text-sm leading-7 text-[#b9b8b5]">Imported ≠ verified ≠ published. No automatic promotional messages without verified consent. No self-service admin elevation.</p></div>
 </div><CreatorOperations/><CreatorSocialSync/><CreatorOutreachDesk/>
 </div></main>}
