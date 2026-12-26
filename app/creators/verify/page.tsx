import type {Metadata} from "next";
import Link from "next/link";
import CreatorVerification from "@/components/creators/CreatorVerification";
export const metadata:Metadata={title:"Verify & Claim Profile | TTFM Creators",description:"Claim your creator profile without sharing your Instagram password.",robots:{index:false,follow:false}};
export default function VerifyPage(){return <div className="min-h-screen bg-[#080a0e] pb-28 pt-32 text-[#f4f0e8]">
 <div className="container-px mx-auto max-w-6xl">
  <Link href="/creators/join" className="text-xs uppercase tracking-[.2em] text-[#adaba4]">← Creator access</Link>
  <div className="mt-12 grid gap-10 lg:grid-cols-[.8fr_1.2fr]">
   <div><span className="text-xs uppercase tracking-[.32em] text-[#b8a47b]">TTFM / Talent trust</span>
    <h1 className="font-editorial mt-7 text-5xl leading-[1.04] md:text-7xl">Your identity.<br/><span className="text-[#b8a47b]">Your control.</span></h1>
    <p className="mt-7 max-w-md text-sm leading-8 text-[#b5b4b2]">A discreet, password-free way to confirm control of your Instagram presence. Verification protects talent and brands against impersonation.</p>
    <div className="mt-10 space-y-6">{[
      ["01 / NO ACCOUNT ACCESS","Never share your Instagram password, OTP, or publishing permissions."],
      ["02 / PRIVATE REVIEW","Only authorized TTFM staff independently review verification evidence."],
      ["03 / SEPARATE CONSENT","Verification never automatically publishes your profile or signs a representation agreement."],
      ["04 / CELEBRITY DESK","Authorized managers may request an independent professional verification process."]
    ].map(([title,desc])=><div key={title} className="border-t border-[#b8a47b]/20 pt-5"><p className="text-xs tracking-[.2em] text-[#d0bb91]">{title}</p><p className="mt-2 max-w-sm text-sm leading-6 text-[#aaa9a7]">{desc}</p></div>)}</div>
   </div><CreatorVerification/>
  </div>
 </div></div>}
