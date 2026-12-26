"use client";

import { useMemo, useState } from "react";

type Kit = { name: string; handle: string; city: string; niche: string; bio: string; followers: string; platforms: string; email: string; services: string; pastBrands: string; rateNote: string };
const initial: Kit = { name: "", handle: "", city: "", niche: "", bio: "", followers: "", platforms: "Instagram", email: "", services: "Instagram reels, branded content, UGC videos", pastBrands: "", rateNote: "Pricing available on request" };
const fields: { key: keyof Kit; label: string; large?: boolean }[] = [
  { key: "name", label: "Creator / professional name" },
  { key: "handle", label: "Social handle" },
  { key: "city", label: "City" },
  { key: "niche", label: "Category / niche" },
  { key: "followers", label: "Followers (self-reported)" },
  { key: "platforms", label: "Platforms" },
  { key: "email", label: "Business contact email" },
  { key: "services", label: "Services" },
  { key: "pastBrands", label: "Past brand collaborations (only verified ones)" },
  { key: "rateNote", label: "Rates / quotation policy" },
  { key: "bio", label: "About me", large: true },
];
export default function MediaKitBuilder() {
  const [kit, setKit] = useState<Kit>(initial);
  const [saved, setSaved] = useState(false);
  const summary = useMemo(() => [
    kit.name || "Creator Name", kit.handle, [kit.city, kit.niche].filter(Boolean).join(" · "),
    kit.bio, "Platforms: " + kit.platforms, "Followers (self-reported): " + (kit.followers || "Not supplied"),
    "Services: " + kit.services, "Past collaborations: " + (kit.pastBrands || "Not supplied"),
    "Rates: " + kit.rateNote, "Business contact: " + kit.email,
  ].filter(Boolean).join("\n"), [kit]);
  function update(key: keyof Kit, value: string) { setKit((current) => ({...current, [key]: value})); setSaved(false); }
  return <div className="grid gap-8 lg:grid-cols-[.9fr_1.1fr]">
    <form onSubmit={(e) => e.preventDefault()} className="space-y-4 rounded-[2rem] border border-white/10 bg-white/[.035] p-6">
      <h2 className="font-display text-2xl text-paper">Your profile information</h2>
      <p className="text-xs leading-6 text-steel">Nothing is uploaded to TTFM. This version creates a printable media kit locally in your browser. Only share claims you can substantiate.</p>
      <div className="grid gap-3 sm:grid-cols-2">{fields.map(({key,label,large})=><label key={key} className={"block text-xs text-paper-dim "+(large?"sm:col-span-2":"")}>{label}
        {large ? <textarea value={kit[key]} onChange={(e)=>update(key,e.target.value)} rows={4} maxLength={600} className="mt-1 w-full rounded-xl border border-white/10 bg-ink-raised p-3 text-paper" /> : <input value={kit[key]} onChange={(e)=>update(key,e.target.value)} maxLength={180} className="mt-1 w-full rounded-xl border border-white/10 bg-ink-raised p-3 text-paper" />}
      </label>)}</div>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={()=>{const blob=new Blob([summary],{type:"text/plain;charset=utf-8"}); const url=URL.createObjectURL(blob); const a=document.createElement("a"); a.href=url;a.download="ttfm-creator-media-kit.txt";a.click();URL.revokeObjectURL(url);setSaved(true);}} className="rounded-xl bg-paper px-5 py-3 text-sm font-semibold text-ink">Export details</button>
        <button type="button" onClick={()=>window.print()} className="rounded-xl border border-white/20 px-5 py-3 text-sm text-paper">Print / Save as PDF</button>
      </div>{saved&&<p className="text-xs text-emerald-300">Details exported. You can also print the preview as PDF.</p>}
    </form>
    <div id="ttfm-media-kit-print" className="min-h-[38rem] self-start rounded-[2rem] border border-white/15 bg-[#13131b] p-8 text-paper shadow-2xl md:p-12">
      <div className="flex items-start justify-between border-b border-white/20 pb-7"><span className="text-xs font-semibold uppercase tracking-[.2em] text-ember">TTFM Creators · Media Kit</span><span className="text-[10px] text-steel">Self-reported information</span></div>
      <div className="mt-14"><p className="text-xs uppercase tracking-[.25em] text-steel">{kit.niche||"Creator / Content Partner"}</p><h2 className="font-display mt-3 break-words text-5xl font-semibold md:text-7xl">{kit.name||"Your Name"}</h2><p className="mt-5 text-sm text-paper-dim">{[kit.handle,kit.city].filter(Boolean).join(" · ")||"Social handle · City"}</p></div>
      <div className="mt-12 grid gap-8 border-t border-white/15 pt-8 sm:grid-cols-2">
        <div><p className="text-xs uppercase tracking-wider text-ember">Platforms</p><p className="mt-3 break-words text-lg">{kit.platforms||"—"}</p></div>
        <div><p className="text-xs uppercase tracking-wider text-ember">Audience</p><p className="mt-3 text-lg">{kit.followers||"—"}</p><span className="text-[10px] text-steel">Not independently verified</span></div>
        <div><p className="text-xs uppercase tracking-wider text-ember">Services</p><p className="mt-3 whitespace-pre-wrap text-sm leading-6">{kit.services||"—"}</p></div>
        <div><p className="text-xs uppercase tracking-wider text-ember">Rates</p><p className="mt-3 whitespace-pre-wrap text-sm leading-6">{kit.rateNote||"On request"}</p></div>
      </div>
      <div className="mt-10 border-t border-white/15 pt-8"><p className="text-xs uppercase tracking-wider text-ember">About</p><p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-paper-dim">{kit.bio||"Share your creator story, strengths and audience."}</p></div>
      {kit.pastBrands&&<div className="mt-8"><p className="text-xs uppercase tracking-wider text-ember">Past collaborations</p><p className="mt-3 text-sm">{kit.pastBrands}</p></div>}
      <div className="mt-12 border-t border-white/15 pt-6 text-sm">{kit.email||"Business enquiries via TTFM Creators"}</div>
    </div>
    <style jsx global>{`@media print { body * { visibility:hidden !important; } #ttfm-media-kit-print, #ttfm-media-kit-print * {visibility:visible !important;} #ttfm-media-kit-print {position:absolute!important;left:0!important;top:0!important;width:100%!important;min-height:100vh!important;background:white!important;color:#111!important;box-shadow:none!important;border:none!important;} #ttfm-media-kit-print *{color:#111!important;} }`}</style>
  </div>;
}
