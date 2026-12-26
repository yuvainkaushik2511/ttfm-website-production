"use client";
import {useState} from "react";
import Link from "next/link";
const services=["Personal video","Birthday & anniversary","Video calls","Instagram stories","Reels","Collab Reels","Store / showroom visits","Event appearances","Brand campaigns","Ambassador","Podcasts"];
const field="w-full min-w-0 rounded-2xl border border-[#c5af84]/25 bg-[#14191e] px-5 py-4 text-base text-[#f5eddf] placeholder:text-[#777977] outline-none transition focus:border-[#d7bd88] focus:bg-[#1c2024]";
export default function CreatorJoinForm(){
 const [step,setStep]=useState(0),[selected,setSelected]=useState<string[]>([]),[busy,setBusy]=useState(false),[done,setDone]=useState(false),[message,setMessage]=useState("");
 const [profileType,setProfileType]=useState("creator");
 const [contactAllowed,setContactAllowed]=useState(false);
 function next(e:React.MouseEvent<HTMLButtonElement>){
  const form=e.currentTarget.closest("form");
  const current=form?.querySelector<HTMLElement>("[data-stage='"+step+"']");
  const fields=current?.querySelectorAll<HTMLInputElement|HTMLTextAreaElement>("input[required],textarea[required]");
  for(const input of fields||[])if(!input.reportValidity())return;
  if(step===1&&!selected.length){setMessage("Choose at least one service.");return;}
  setMessage("");setStep(x=>Math.min(2,x+1));
 }
 async function submit(event:React.FormEvent<HTMLFormElement>){
  event.preventDefault();setMessage("");
  const goalsInput=event.currentTarget.elements.namedItem("goals") as HTMLTextAreaElement|null;
  if(!goalsInput?.value.trim()){setMessage("Please describe your experience and collaboration preferences.");return;}
  setBusy(true);
  const form=new FormData(event.currentTarget);
  const payload={name:form.get("name"),handle:form.get("handle"),email:form.get("email"),phone:form.get("phone"),city:form.get("city"),niche:form.get("niche"),
   followers:form.get("followers"),portfolio:form.get("portfolio"),goals:form.get("goals"),services:selected.join(", "),
   personalRate:form.get("personalRate"),commercialNote:`Account type: ${profileType}. ${form.get("commercialNote")||""}`, 
   whatsappConsent:contactAllowed};
  try{
   if(!selected.length)throw new Error("Select your services.");
   const response=await fetch("/api/creator-applications",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(payload)});
   const data=await response.json() as {ok?:boolean;error?:string};
   if(!response.ok||!data.ok)throw new Error(data.error||"Application not submitted");
   setDone(true);
  }catch(error){setMessage(error instanceof Error?error.message:"Please try again.");}finally{setBusy(false);}
 }
 if(done)return <div className="rounded-[2.5rem] border border-[#c8b284]/30 bg-[#13191c] p-9 md:p-12"><span className="text-xs tracking-[.24em] text-[#d5bd8b]">APPLICATION RECEIVED</span><h2 className="font-editorial mt-6 text-5xl text-[#f3ebdb]">You&apos;re in our review queue.</h2><p className="mt-5 text-sm leading-8 text-[#b8b7b4]">Your information remains private. Account verification, public-listing consent and commercial terms require separate approval.</p><Link href="/creators/verify" className="mt-8 inline-flex rounded-xl bg-[#cdb588] px-6 py-4 text-sm font-semibold text-[#101316]">Verify your Instagram without logging in →</Link></div>;
 return <form noValidate onSubmit={submit} className="overflow-hidden rounded-[2.5rem] border border-[#c5ab79]/30 bg-[linear-gradient(160deg,#1b2025,#0d1116)] shadow-[0_25px_100px_rgba(0,0,0,.24)]">
  <div className="border-b border-[#ccb58a]/15 px-7 py-7 md:px-10"><span className="text-[11px] uppercase tracking-[.28em] text-[#d2bd92]">TTFM / Private Talent Registration</span><div className="mt-6 grid grid-cols-3 gap-3">{["01 / Identity","02 / Offering","03 / Review"].map((s,i)=><div key={s}><div className={`h-1 rounded-full ${i<=step?"bg-[#cab489]":"bg-white/10"}`}/><span className={`mt-3 block text-[10px] uppercase tracking-wide ${i===step?"text-[#e9d2a4]":"text-[#838989]"}`}>{s}</span></div>)}</div></div>
  <div className="p-7 md:p-10">
   <div data-stage="0" className={step===0?"":"hidden"}>
    <h2 className="font-editorial text-4xl text-[#f5eee1]">Your professional identity.</h2>
    <p className="mt-3 text-sm leading-7 text-[#aeb0ac]">No Instagram password, OTP or account connection is required.</p>
    <div className="mt-7 grid gap-4 sm:grid-cols-2">
     <label className="text-xs tracking-wide text-[#cbb994]">Professional name<input required name="name" placeholder="Your name" className={field+" mt-2"}/></label>
     <label className="text-xs tracking-wide text-[#cbb994]">Instagram username<input required name="handle" placeholder="@username" className={field+" mt-2"}/></label>
     <label className="text-xs tracking-wide text-[#cbb994]">Business email<input required name="email" type="email" placeholder="creator@example.com" className={field+" mt-2"}/></label>
     <label className="text-xs tracking-wide text-[#cbb994]">Contact / WhatsApp<input name="phone" type="tel" placeholder="Optional" className={field+" mt-2"}/></label>
     <label className="text-xs tracking-wide text-[#cbb994]">Primary city<input required name="city" placeholder="Mumbai" className={field+" mt-2"}/></label>
     <label className="text-xs tracking-wide text-[#cbb994]">Content category<input required name="niche" placeholder="Entertainment / Lifestyle" className={field+" mt-2"}/></label>
     <label className="text-xs tracking-wide text-[#cbb994]">Current followers (estimate)<input required type="number" min="0" max="1000000000" name="followers" placeholder="e.g. 250000" className={field+" mt-2"}/></label>
     <label className="text-xs tracking-wide text-[#cbb994]">Portfolio / Instagram URL<input required type="url" name="portfolio" placeholder="https://instagram.com/..." className={field+" mt-2"}/></label>
    </div>
    <p className="mt-6 text-xs tracking-wide text-[#cbb994]">Applying as</p>
    <div className="mt-3 grid grid-cols-2 gap-3">{[["creator","Creator / Influencer"],["manager","Authorized manager"]].map(([id,label])=><button key={id} type="button" onClick={()=>setProfileType(id)} className={`rounded-2xl border px-4 py-4 text-sm ${profileType===id?"border-[#d3b986] bg-[#d3b986]/15 text-[#f0d9ab]":"border-white/10 text-[#b6b5b2]"}`}>{label}</button>)}</div>
   </div>
   <div data-stage="1" className={step===1?"":"hidden"}>
    <h2 className="font-editorial text-4xl text-[#f5eee1]">Your terms. Your choice.</h2><p className="mt-3 text-sm leading-7 text-[#aeb0ac]">Choose only services you actually want to accept. Enquiries do not automatically become bookings.</p>
    <div className="mt-7 flex flex-wrap gap-2">{services.map(s=><button key={s} type="button" onClick={()=>setSelected(x=>x.includes(s)?x.filter(v=>v!==s):[...x,s])} className={`rounded-full border px-4 py-3 text-xs transition ${selected.includes(s)?"border-[#cdb486] bg-[#cdb486] text-[#151719]":"border-[#cdb486]/20 text-[#c0beb8] hover:border-[#cdb486]/50"}`}>{s}</button>)}</div>
    <div className="mt-8 grid gap-4 sm:grid-cols-2"><label className="text-xs text-[#cbb994]">Personal video starting rate (₹)<input name="personalRate" type="number" min="0" placeholder="Optional" className={field+" mt-2"}/></label><label className="text-xs text-[#cbb994]">Commercial pricing / management note<input name="commercialNote" placeholder="Price on request / manager details" className={field+" mt-2"}/></label></div>
   </div>
   <div data-stage="2" className={step===2?"":"hidden"}>
    <h2 className="font-editorial text-4xl text-[#f5eee1]">Controlled. Confidential. Yours.</h2><p className="mt-3 text-sm leading-7 text-[#aeb0ac]">Tell our talent desk what makes your content and collaboration preferences distinctive.</p>
    <label className="mt-6 block text-xs text-[#cbb994]">Experience, shoot preferences and brand interests<textarea required name="goals" rows={5} placeholder="Past brand work, preferred shoot types, availability, languages..." className={field+" mt-3"}/></label>
    <div className="mt-6 rounded-2xl border border-[#cbb486]/20 bg-[#cbb486]/[.05] p-5 text-xs leading-6 text-[#c1bcb1]">
     <p>By submitting, you assert that you own or are authorized to represent this profile. TTFM independently verifies claims. No public listing or exclusive representation is authorized by this application alone. Read our <Link href="/creators/privacy" className="text-[#e5c794] underline">Creator Privacy Notice</Link> and <Link href="/creators/terms" className="text-[#e5c794] underline">Marketplace Terms</Link>.</p>
     <label className="mt-4 flex items-start gap-3"><input type="checkbox" checked={contactAllowed} onChange={e=>setContactAllowed(e.target.checked)} className="mt-1 accent-[#c9b485]"/><span>Optional: I consent to WhatsApp onboarding and booking-related messages from TTFM Creators. I can withdraw consent or reply STOP.</span></label>
    </div>
   </div>
   {message&&<p role="alert" className="mt-5 rounded-xl border border-[#d49992]/30 p-4 text-sm text-[#f1bcb4]">{message}</p>}
   <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[#cbb486]/20 pt-7">
    {step>0?<button type="button" onClick={()=>{setStep(x=>x-1);setMessage("");}} className="rounded-xl border border-[#cbb486]/25 px-6 py-4 text-sm text-[#d3c5ac]">← Previous</button>:<span className="text-xs text-[#979995]">3-minute application</span>}
    {step<2?<button type="button" onClick={next} className="rounded-xl bg-[#ccb487] px-7 py-4 text-sm font-semibold text-[#151719]">Continue →</button>:<button disabled={busy} className="rounded-xl bg-[#ccb487] px-7 py-4 text-sm font-semibold text-[#151719] disabled:opacity-40">{busy?"Submitting…":"Submit private application →"}</button>}
   </div>
  </div>
 </form>;
}
