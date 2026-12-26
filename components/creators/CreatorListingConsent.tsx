"use client";
import {useState} from "react";
import type {SupabaseClient} from "@supabase/supabase-js";
export default function CreatorListingConsent({client,id,consented}:{client:SupabaseClient;id:string;consented:boolean}){
 const [allow,setAllow]=useState(consented),[rights,setRights]=useState(false),[message,setMessage]=useState(""),[busy,setBusy]=useState(false);
 async function save(){
  setBusy(true);setMessage("");
  try{
   const {data:{session}}=await client.auth.getSession();
   if(!session?.access_token)throw new Error("Sign in required");
   const response=await fetch("/api/creator-profile/consent",{method:"POST",
    headers:{"content-type":"application/json",Authorization:"Bearer "+session.access_token},
    body:JSON.stringify({creatorId:id,allowPublicProfile:allow,confirmRights:rights})
   });
   const result=await response.json() as {ok?:boolean;error?:string;message?:string};
   if(!response.ok||!result.ok)throw new Error(result.error||"Could not update consent");
   setMessage(result.message||"Preference saved");
  }catch(error){setMessage(error instanceof Error?error.message:"Unavailable");}finally{setBusy(false);}
 }
 return <div className="mt-4 rounded-2xl border border-[#c6ac7c]/25 p-4">
  <p className="text-xs font-semibold tracking-[.08em] text-[#e1c899]">Public listing permissions</p>
  <label className="mt-3 flex items-start gap-3 text-xs leading-6 text-[#c7c4bc]"><input type="checkbox" checked={allow} onChange={e=>setAllow(e.target.checked)} className="mt-1 accent-[#cbb487]"/>Allow TTFM Creators to publish my approved name, professional handle, permitted portfolio and listed services.</label>
  {allow&&<label className="mt-3 flex items-start gap-3 text-xs leading-6 text-[#c7c4bc]"><input type="checkbox" checked={rights} onChange={e=>setRights(e.target.checked)} className="mt-1 accent-[#cbb487]"/>I confirm I am authorized to provide the professional information and permitted materials for this listing. This is not an exclusive representation agreement.</label>}
  <button type="button" disabled={busy||(allow&&!rights)} onClick={()=>void save()} className="mt-4 rounded-xl border border-[#cbb487]/40 px-4 py-2 text-xs text-[#ead8b2] disabled:opacity-35">{busy?"Saving…":allow?"Save listing permission":"Withdraw public listing consent"}</button>
  {message&&<p role="status" className="mt-3 text-xs leading-5 text-[#d4bf93]">{message}</p>}
 </div>;
}
