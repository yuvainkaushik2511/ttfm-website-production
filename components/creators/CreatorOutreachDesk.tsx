"use client";
import {useMemo,useState} from "react";
import {createClient} from "@supabase/supabase-js";
type Contact={id:string;full_name:string;instagram_handle:string|null;email:string|null;phone:string|null;consent_status:string;outreach_status:string};
const field="w-full rounded-xl border border-[#bda77c]/25 bg-[#0d1218] px-4 py-3 text-sm text-[#efe8dd] outline-none focus:border-[#cdb88c]";
export default function CreatorOutreachDesk(){
 const client=useMemo(()=>process.env.NEXT_PUBLIC_SUPABASE_URL&&process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?
 createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY):null,[]);
 const [contacts,setContacts]=useState<Contact[]>([]),[selected,setSelected]=useState(""),[evidence,setEvidence]=useState(""),[channel,setChannel]=useState("email"),[message,setMessage]=useState(""),[busy,setBusy]=useState(false);
 const current=contacts.find(c=>c.id===selected);
 const invitation=current?"Hello "+current.full_name+", this is TTFM Creators, part of The True Fame Media. You may be interested in a managed booking and brand collaboration profile offering personalized videos, appearances and brand enquiries. Your profile will not be published without independent verification and your approval. Would you like our optional onboarding link? Reply STOP to opt out.":"Select a contact to preview a professional invitation draft.";
 async function token(){if(!client)throw new Error("Secure account configuration unavailable");const {data:{session}}=await client.auth.getSession();if(!session?.access_token)throw new Error("Admin sign-in required");return session.access_token;}
 async function refresh(){
  setBusy(true);setMessage("");
  try{const t=await token();const response=await fetch("/api/creator-admin/outreach",{headers:{Authorization:"Bearer "+t}});
   const data=await response.json() as {ok?:boolean;error?:string;contacts?:Contact[]};
   if(!response.ok||!data.ok)throw new Error(data.error||"Cannot load");
   setContacts(data.contacts||[]);setMessage("Private contact list loaded. No messages sent.");
  }catch(error){setMessage(error instanceof Error?error.message:"Unable to load");}finally{setBusy(false);}
 }
 async function act(action:string){
  setBusy(true);setMessage("");
  try{const t=await token();const response=await fetch("/api/creator-admin/outreach",{
    method:"POST",headers:{"content-type":"application/json",Authorization:"Bearer "+t},
    body:JSON.stringify({contactId:selected,action,evidenceReference:evidence,channel})
   });
   const data=await response.json() as {ok?:boolean;error?:string;status?:string;message?:string};
   if(!response.ok||!data.ok)throw new Error(data.error||"Cannot update");
   setMessage(data.message||"Saved: "+data.status+". Refresh to see updates.");
  }catch(error){setMessage(error instanceof Error?error.message:"Operation unavailable");}finally{setBusy(false);}
 }
 return <section className="mt-8 rounded-[2rem] border border-[#bda77c]/25 bg-[#15191e] p-7 md:p-9">
  <div className="grid gap-8 lg:grid-cols-[.8fr_1.2fr]">
   <div><span className="text-xs uppercase tracking-[.22em] text-[#dbc396]">04 / Consent-safe outreach</span><h2 className="font-editorial mt-5 text-4xl text-[#f3ece2]">Creator acquisition desk.</h2><p className="mt-4 text-sm leading-7 text-[#b0b1ad]">Import alone does not authorize WhatsApp or email marketing. Consent evidence, suppression and approvals come before any send.</p><button disabled={busy} onClick={()=>void refresh()} className="mt-6 rounded-xl border border-[#c8ae7c]/35 px-6 py-3 text-sm text-[#ddc99d]">Load authorized contacts</button>
    <label className="mt-7 block text-xs text-[#d5c095]">Creator CRM contact<select className={field+" mt-2"} value={selected} onChange={e=>setSelected(e.target.value)}><option value="">Choose imported contact</option>{contacts.map(c=><option key={c.id} value={c.id}>{c.full_name} · {c.consent_status}</option>)}</select></label>
    {current&&<div className="mt-3 rounded-xl border border-white/10 p-4 text-xs leading-6 text-[#acaeab]"><p>Instagram: {current.instagram_handle||"Not supplied"}</p><p>Consent: {current.consent_status}</p><p>Outreach: {current.outreach_status}</p></div>}
    <label className="mt-5 block text-xs text-[#d5c095]">Documented opt-in evidence<input value={evidence} onChange={e=>setEvidence(e.target.value)} placeholder="Source form / timestamp / permission record" className={field+" mt-2"}/></label>
    <div className="mt-4 flex flex-wrap gap-2"><button disabled={busy||!selected||evidence.trim().length<15} onClick={()=>void act("record_consent")} className="rounded-lg border border-[#cdb88c]/40 px-4 py-3 text-xs text-[#e4cfa8] disabled:opacity-30">Record verified opt-in</button><button disabled={busy||!selected} onClick={()=>void act("opt_out")} className="rounded-lg border border-[#bb8b88]/40 px-4 py-3 text-xs text-[#e4b8b4] disabled:opacity-30">Suppress / Opt out</button></div>
   </div>
   <div><span className="text-xs uppercase tracking-[.22em] text-[#dbc396]">Personalized message / Draft</span><div className="mt-5 rounded-2xl border border-[#cdb88c]/25 bg-[#0b0f14] p-6"><p className="whitespace-pre-wrap text-sm leading-8 text-[#d4d2ce]">{invitation}</p></div>
    <label className="mt-6 block text-xs text-[#d5c095]">Approved delivery channel<select className={field+" mt-2"} value={channel} onChange={e=>setChannel(e.target.value)}><option value="email">Professional email</option><option value="whatsapp">WhatsApp (requires approved template)</option></select></label>
    <button disabled={busy||!selected||current?.consent_status!=="granted"} onClick={()=>void act("queue_draft")} className="mt-5 w-full rounded-xl bg-[#cdb88c] px-6 py-4 text-sm font-semibold text-[#141618] disabled:opacity-30">Queue compliant message draft →</button>
    <p className="mt-4 text-xs leading-6 text-[#a2a39f]">This operation does not send a message. Delivery requires approved provider templates, consent revalidation at send time and a configured outbound service. No scraping or unsolicited mass DMs.</p>
   </div>
  </div>
  {message&&<p role="status" className="mt-6 rounded-xl border border-[#cdb88c]/30 p-4 text-sm text-[#ead6ad]">{message}</p>}
 </section>;
}
