"use client";
import {useMemo,useState} from "react";
const input="w-full rounded-xl border border-[#c4ae82]/25 bg-[#13181e] px-4 py-4 text-base text-[#f2ecdd] outline-none focus:border-[#d4bd8e]";
const types=["Instagram Reel","Instagram Story","Creator announcement","Brand collaboration"];
export default function CreatorPromotionKit(){
 const [name,setName]=useState(""),[slug,setSlug]=useState(""),[type,setType]=useState(types[0]),[occasion,setOccasion]=useState("birthday wishes, personalised videos and brand collaborations"),[message,setMessage]=useState("");
 const slugSafe=slug.trim().toLowerCase();
 const valid=/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slugSafe);
 const url=useMemo(()=>valid?typeof window!=="undefined"?window.location.origin+"/creators/talent/"+slugSafe+"?utm_source=instagram&utm_medium=creator&utm_campaign=creator_launch":"/creators/talent/"+slugSafe:"", [slugSafe,valid]);
 const intro=name||"your favourite creator";
 const script=`Hi everyone! I'm ${intro}. If you've been wanting to reach me for ${occasion}, you can send an official enquiry through my TTFM Creators booking page. You can see the available services, send your brief and receive a confirmed quote through the team. The link is in my bio / Story. I look forward to creating something memorable with you!`;
 const caption=`We're opening a new way to collaborate. ✨\n\nYou can now enquire about ${occasion} through TTFM Creators.\n\nEnquiries, availability and quotes are managed professionally.\n\nBook or enquire: ${url||"[your verified TTFM Creators profile link]"}\n\n#TTFMCreators #CreatorCollaboration #PersonalizedVideos`;
 const kit=`TTFM CREATORS | OPTIONAL PROMOTION KIT\n\nCreator: ${name||"[name]"}\nFormat: ${type}\nBooking URL: ${url||"[verified profile link]"}\n\nVIDEO SCRIPT\n${script}\n\nCAPTION\n${caption}\n\nNOTES\nPublish only after verifying and approving your public profile. Instagram collab requests and promotional rights require separate consent. Avoid claims of guaranteed earnings.`;
 async function copy(value:string){try{await navigator.clipboard.writeText(value);setMessage("Copied to clipboard.");}catch{setMessage("Clipboard unavailable; select and copy the text manually.");}}
 function download(){
  const blob=new Blob([kit],{type:"text/plain;charset=utf-8"});
  const blobUrl=URL.createObjectURL(blob);const a=document.createElement("a");a.href=blobUrl;a.download="ttfm-creator-promotion-kit.txt";a.click();URL.revokeObjectURL(blobUrl);
  setMessage("Promotion brief exported.");
 }
 return <div className="rounded-[2rem] border border-[#bda779]/25 bg-[linear-gradient(165deg,#1b1f24,#0e1116)] p-7 md:p-10">
  <span className="text-[11px] uppercase tracking-[.25em] text-[#c9b48c]">Personalised studio / Preview</span><h2 className="font-editorial mt-5 text-4xl">Your creator launch brief.</h2>
  <div className="mt-7 grid gap-4 sm:grid-cols-2"><label className="text-xs text-[#c6b896]">Creator name<input value={name} onChange={e=>setName(e.target.value.slice(0,120))} className={input+" mt-2"} placeholder="Your public name"/></label><label className="text-xs text-[#c6b896]">Approved profile slug<input value={slug} onChange={e=>setSlug(e.target.value.slice(0,90))} className={input+" mt-2"} placeholder="creator-name"/></label></div>
  <label className="mt-5 block text-xs text-[#c6b896]">Promotion format<select value={type} onChange={e=>setType(e.target.value)} className={input+" mt-2"}>{types.map(t=><option key={t}>{t}</option>)}</select></label>
  <label className="mt-5 block text-xs text-[#c6b896]">Services you want to promote<input value={occasion} onChange={e=>setOccasion(e.target.value.slice(0,250))} className={input+" mt-2"}/></label>
  <div className="mt-6 rounded-xl border border-[#baa579]/20 bg-[#090d11] p-5"><span className="text-[10px] uppercase tracking-[.24em] text-[#d4c092]">Tracked booking link</span><p className="mt-3 break-all text-sm leading-6 text-[#d9c8a8]">{url||"Enter your approved profile slug to preview the link."}</p>{valid&&<button type="button" onClick={()=>void copy(url)} className="mt-3 rounded-lg border border-[#baa579]/35 px-3 py-2 text-xs text-[#e7d1a3]">Copy link</button>}</div>
  <div className="mt-5 rounded-xl border border-[#baa579]/20 p-5"><span className="text-[10px] uppercase tracking-[.24em] text-[#d4c092]">Video announcement script</span><p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-[#d8d2c7]">{script}</p><button type="button" onClick={()=>void copy(script)} className="mt-4 rounded-lg border border-white/20 px-4 py-2 text-xs">Copy script</button></div>
  <div className="mt-5 rounded-xl border border-[#baa579]/20 p-5"><span className="text-[10px] uppercase tracking-[.24em] text-[#d4c092]">Caption & call-to-action</span><p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7 text-[#d8d2c7]">{caption}</p><button type="button" onClick={()=>void copy(caption)} className="mt-4 rounded-lg border border-white/20 px-4 py-2 text-xs">Copy caption</button></div>
  <button type="button" onClick={download} className="mt-6 w-full rounded-xl bg-[#c6b083] px-6 py-4 text-sm font-semibold text-[#121519]">Export full promotional brief ↓</button>
  {message&&<p role="status" className="mt-4 text-xs text-[#e2cfaa]">{message}</p>}
  <p className="mt-5 text-xs leading-6 text-[#a7a49d]">Optional promotion only. Profile must be approved before publishing the link. A TTFM/creator Instagram collab requires both accounts&apos; separate acceptance. No actual Instagram post is published by this tool.</p>
 </div>;
}
