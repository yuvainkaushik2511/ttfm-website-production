"use client";
import {useState} from "react";
import type {SupabaseClient} from "@supabase/supabase-js";
export default function ReviewBookingQuote({client,id}:{client:SupabaseClient;id:string}){
 const [amount,setAmount]=useState(""),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
 async function approve(event:React.FormEvent<HTMLFormElement>){
  event.preventDefault();setBusy(true);setMessage("");
  try{
   const {data:{session}}=await client.auth.getSession();
   if(!session?.access_token)throw new Error("Session expired");
   const response=await fetch("/api/creator-admin/review",{
    method:"POST",headers:{"content-type":"application/json",Authorization:"Bearer "+session.access_token},
    body:JSON.stringify({bookingId:id,amountInr:Number(amount)})
   });
   const result=await response.json() as {ok?:boolean;error?:string};
   if(!response.ok||!result.ok)throw new Error(result.error||"Cannot approve quote");
   setMessage("Quote approved. Customer may now pay from their secure booking account.");
  }catch(error){setMessage(error instanceof Error?error.message:"Operation unavailable");}
  finally{setBusy(false);}
 }
 return <form onSubmit={approve} className="mt-3 flex flex-wrap items-center gap-2">
  <input aria-label="Approved amount in INR" type="number" min="1" max="100000000" step="1" required placeholder="Approved ₹ rate" value={amount} onChange={e=>setAmount(e.target.value)} className="max-w-40 rounded-xl border border-white/20 bg-ink-raised p-2 text-xs text-paper"/>
  <button disabled={busy} className="rounded-xl bg-paper px-3 py-2 text-xs font-semibold text-ink disabled:opacity-50">{busy?"Reviewing…":"Approve quote"}</button>
  {message&&<p role="status" className="w-full text-xs text-amber-200">{message}</p>}
 </form>;
}
