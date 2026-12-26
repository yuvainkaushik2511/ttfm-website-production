import type {Metadata} from "next";
import Link from "next/link";
import CreatorPromotionKit from "@/components/creators/CreatorPromotionKit";
export const metadata:Metadata={title:"Creator Partnership Promotion Kit | TTFM Creators",description:"Prepare a creator launch announcement and your direct booking link."};
export default function PromotionPage(){return <div className="min-h-screen bg-[#090b0e] pb-24 pt-32 text-[#f4f1e9]"><div className="container-px mx-auto max-w-6xl">
 <Link href="/creators/workspace" className="text-xs uppercase tracking-[.2em] text-[#c3af84]">← Creator tools</Link>
 <div className="mt-12 grid gap-9 lg:grid-cols-[.8fr_1.2fr]"><div><span className="text-xs uppercase tracking-[.28em] text-[#c3af84]">TTFM / Creator distribution</span>
 <h1 className="font-editorial mt-6 text-5xl md:text-7xl">Turn your audience into bookings.</h1>
 <p className="mt-6 max-w-md text-sm leading-8 text-[#b2b2b0]">Your personal booking link, polished collaboration announcement and optional Instagram collab brief—ready to share on your terms.</p>
 <div className="mt-9 space-y-4 text-sm text-[#b8b7b2]"><p className="border-t border-white/10 pt-4">01 / Claim and verify your creator profile</p><p className="border-t border-white/10 pt-4">02 / Confirm rates and public-listing consent</p><p className="border-t border-white/10 pt-4">03 / Create an optional announcement</p><p className="border-t border-white/10 pt-4">04 / Send followers to your booking page</p></div>
 </div><CreatorPromotionKit/></div></div></div>}
