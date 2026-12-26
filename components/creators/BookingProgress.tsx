"use client";
import {useState} from "react";
import type {SupabaseClient} from "@supabase/supabase-js";
export default function BookingProgress({client,bookingId,status,isCustomer,isCreator}:{client:SupabaseClient;bookingId:string;status:string;isCustomer:boolean;isCreator:boolean}){
 const action=status==="paid"&&isCreator?"start":status==="in_progress"&&isCreator?"deliver":status==="delivered"&&isCustomer?"complete":null;
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState("");
 async function advance(){
  if(!action)return;
  setBusy(true);setMessage("");
  try{
   const {data:{session}}=await client.auth.getSession();
   if(!session?.access_token)throw new Error("Sign in again.");
   const response=await fetch("/api/creator-bookings/fulfillment",{method:"POST",
    headers:{"content-type":"application/json",Authorization:"Bearer "+session.access_token},
    body:JSON.stringify({bookingId,action})});
   const data=await response.json() as {ok?:boolean;error?:string;status?:string};
   if(!response.ok||!data.ok)throw new Error(data.error||"Could not update");
   setMessage("Booking status updated to "+data.status+". Refresh the page.");
  }catch(error){setMessage(error instanceof Error?error.message:"Service unavailable");}
  finally{setBusy(false);}
 }
 if(!action)return null;
 return <div className="mt-3"><button type="button" disabled={busy} onClick={advance} className="rounded-lg border border-white/20 px-4 py-2 text-xs text-paper disabled:opacity-50">{busy?"Saving…":action==="start"?"Start work":action==="deliver"?"Mark delivered":"Confirm completion"}</button>{message&&<p role="status" className="mt-2 text-xs text-amber-200">{message}</p>}</div>;
}
