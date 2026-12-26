"use client";
import {useState} from "react";
import type {SupabaseClient} from "@supabase/supabase-js";
export default function ModerateCreator({client,id,status}:{client:SupabaseClient;id:string;status:string}){
 const [slug,setSlug]=useState("");
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState("");
 const actions=status==="approved"?["publish","decline"]:["qualified","pending_approval","needs_human"].includes(status)?["approve","decline"]:["new","engaged","collecting_profile","awaiting_sample"].includes(status)?["decline"]:[];
 async function act(operation:string){
  setBusy(true);setMessage("");
  try{
   const {data:{session}}=await client.auth.getSession();
   if(!session?.access_token)throw new Error("Sign in again.");
   const response=await fetch("/api/creator-admin/creators",{
    method:"POST",
    headers:{"content-type":"application/json",Authorization:"Bearer "+session.access_token},
    body:JSON.stringify({creatorId:id,operation,...(slug?{slug}:{})}),
   });
   const result=await response.json() as {ok?:boolean;error?:string;status?:string};
   if(!response.ok||!result.ok)throw new Error(result.error||"Moderation failed");
   setMessage("Saved: "+result.status+". Refresh to update list.");
  }catch(error){setMessage(error instanceof Error?error.message:"Service unavailable");}
  finally{setBusy(false);}
 }
 if(!actions.length)return null;
 return <div className="mt-3 border-t border-white/10 pt-3">
  {status==="approved"&&<input aria-label="Public creator slug" value={slug} onChange={e=>setSlug(e.target.value)} placeholder="Profile slug (if missing)" maxLength={100} className="mb-2 w-full rounded-lg border border-white/15 bg-ink-raised p-2 text-xs text-paper"/>}
  <div className="flex flex-wrap gap-2">{actions.map(action=><button type="button" key={action} disabled={busy} onClick={()=>void act(action)} className="rounded-lg border border-white/20 px-3 py-2 text-xs text-paper disabled:opacity-50">{action==="approve"?"Approve after checks":action==="publish"?"Publish verified profile":"Decline"}</button>)}</div>
  {message&&<p role="status" className="mt-2 text-xs text-amber-200">{message}</p>}
 </div>;
}
