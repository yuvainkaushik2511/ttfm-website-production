"use client";
import {useMemo,useState} from "react";
import {createClient} from "@supabase/supabase-js";
export default function CreatorSocialSync(){
 const client=useMemo(()=>process.env.NEXT_PUBLIC_SUPABASE_URL&&process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?
 createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY):null,[]);
 const [creatorId,setCreatorId]=useState(""),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
 async function sync(){
  setBusy(true);setMessage("");
  try{
   if(!client)throw new Error("Secure accounts are not configured.");
   const {data:{session}}=await client.auth.getSession();
   if(!session?.access_token)throw new Error("Admin sign-in required.");
   const response=await fetch("/api/creator-social/sync",{
    method:"POST",headers:{"content-type":"application/json",Authorization:"Bearer "+session.access_token},
    body:JSON.stringify({creatorId})
   });
   const data=await response.json() as {ok?:boolean;error?:string;followers?:number;observedAt?:string};
   if(!response.ok||!data.ok)throw new Error(data.error||"Sync unavailable");
   setMessage("Official Meta follower count: "+data.followers?.toLocaleString("en-IN")+" · "+new Date(data.observedAt||"").toLocaleString());
  }catch(error){setMessage(error instanceof Error?error.message:"Unable to sync");}finally{setBusy(false);}
 }
 return <section className="mt-8 rounded-[2rem] border border-[#b9a47d]/25 bg-[#12171c] p-7 md:p-9">
  <span className="text-xs uppercase tracking-[.22em] text-[#d0ba8e]">03 / Social intelligence</span>
  <h2 className="font-editorial mt-4 text-4xl text-[#f3e9d6]">Public Instagram sync.</h2>
  <p className="mt-4 max-w-3xl text-sm leading-7 text-[#acaeab]">Eligible professional Instagram accounts can have their public follower counts refreshed through TTFM&apos;s approved Meta Business Discovery access. No celebrity login is required. Private reach cannot be obtained by this method.</p>
  <div className="mt-6 flex flex-col gap-3 sm:flex-row"><input value={creatorId} onChange={e=>setCreatorId(e.target.value.trim())} placeholder="Approved Creator UUID" className="min-w-0 flex-1 rounded-xl border border-[#cdb588]/25 bg-[#0b0f14] px-5 py-4 text-base text-[#f1eee6] outline-none focus:border-[#cdb588]"/><button type="button" disabled={busy||!/^[0-9a-f-]{36}$/i.test(creatorId)} onClick={()=>void sync()} className="rounded-xl bg-[#c8b184] px-6 py-4 text-sm font-semibold text-[#151719] disabled:opacity-40">{busy?"Syncing…":"Sync official followers"}</button></div>
  {message&&<p role="status" className="mt-4 text-sm text-[#d8c49e]">{message}</p>}
  <p className="mt-6 text-xs text-[#a1a29c]">Requires META_IG_BUSINESS_USER_ID, META_BUSINESS_DISCOVERY_TOKEN, approved Meta API permissions, verified creator status and Supabase configuration. Automatic background scheduling remains a separate deployment task.</p>
 </section>;
}
