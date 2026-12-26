"use client";
import {useMemo,useState} from "react";
const tones=["Premium","Friendly","High energy","Educational"] as const;
export default function CreativeBriefBuilder(){
  const [product,setProduct]=useState("");
  const [audience,setAudience]=useState("");
  const [benefit,setBenefit]=useState("");
  const [cta,setCta]=useState("");
  const [tone,setTone]=useState<typeof tones[number]>("Premium");
  const [duration,setDuration]=useState(30);
  const script=useMemo(()=>{
    const subject=product.trim()||"[Product / service]";
    const buyer=audience.trim()||"[Target audience]";
    const value=benefit.trim()||"[Main differentiator]";
    const action=cta.trim()||"[Campaign CTA]";
    const hooks:Record<typeof tones[number],string>={
      Premium:`A better way to experience ${subject}.`,
      Friendly:`Looking for ${subject}? Here's why it might fit your routine.`,
      "High energy":`Stop scrolling: meet ${subject}!`,
      Educational:`Here's what to know about ${subject} before you decide.`,
    };
    return [
      "TTFM CREATORS · CREATIVE BRIEF (TEMPLATE)",
      "Deliverable: "+duration+"s vertical video (9:16)",
      "Tone: "+tone, "Audience: "+buyer, "",
      "0–3s | HOOK", hooks[tone], "",
      `3–${Math.round(duration*.45)}s | CONTEXT`,`Show the product in an authentic setting relevant to ${buyer}. Avoid claims you cannot substantiate.`,"",
      `${Math.round(duration*.45)}–${Math.round(duration*.78)}s | VALUE`,`Demonstrate ${value} with genuine experience or approved evidence.`,"",
      `${Math.round(duration*.78)}–${duration}s | CTA`,action,"",
      "Production checklist: clear audio, original footage, caption-safe margins, approved soundtrack, brand tag and disclosure when sponsored.",
      "Rights checklist: organic posting, paid ads, territory, license duration, revisions and creator approval.",
      "Disclaimer: this is a rules-based creative template, not AI-generated factual product research.",
    ].join("\n");
  },[product,audience,benefit,cta,tone,duration]);
  const field="mt-2 w-full rounded-xl border border-white/15 bg-ink-raised p-3 text-paper";
  return <div className="grid gap-6 lg:grid-cols-2">
    <form onSubmit={e=>e.preventDefault()} className="rounded-3xl border border-white/10 bg-white/[.035] p-7"><h2 className="font-display text-2xl text-paper">Content inputs</h2>
      <div className="mt-6 grid gap-4">{[["Product / service",product,setProduct],["Target audience",audience,setAudience],["Main product benefit (verified)",benefit,setBenefit],["Call to action",cta,setCta]].map(([label,value,setter])=><label key={label as string} className="text-xs text-paper-dim">{label as string}<input value={value as string} onChange={e=>(setter as (s:string)=>void)(e.target.value)} maxLength={200} className={field}/></label>)}
        <label className="text-xs text-paper-dim">Creative tone<select className={field} value={tone} onChange={e=>setTone(e.target.value as typeof tones[number])}>{tones.map(t=><option key={t}>{t}</option>)}</select></label>
        <label className="text-xs text-paper-dim">Length<select className={field} value={duration} onChange={e=>setDuration(Number(e.target.value))}><option value={15}>15 seconds</option><option value={30}>30 seconds</option><option value={45}>45 seconds</option><option value={60}>60 seconds</option></select></label>
      </div></form>
    <section className="rounded-3xl border border-white/10 bg-white/[.025] p-7"><h2 className="font-display text-2xl text-paper">Content brief preview</h2><pre className="mt-6 whitespace-pre-wrap break-words font-sans text-sm leading-7 text-paper-dim">{script}</pre><button className="mt-6 rounded-xl bg-paper px-6 py-3 text-sm font-semibold text-ink" onClick={()=>{const blob=new Blob([script],{type:"text/plain"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="ttfm-creative-brief.txt";a.click();URL.revokeObjectURL(url);}}>Export brief</button></section>
  </div>;
}
