"use client";
import {useMemo,useState} from "react";
import {createClient} from "@supabase/supabase-js";
import Link from "next/link";
type Method="instagram_dm"|"instagram_bio"|"business_email"|"manager";
type Result={claimId:string;code:string;handle:string;method:Method;expiresAt:string};
const fields="w-full rounded-2xl border border-[#9e8b66]/25 bg-[#15191e] px-5 py-4 text-base text-[#f5f0e8] outline-none placeholder:text-[#777b80] focus:border-[#ceb98b]";
const methods:{id:Method;title:string;detail:string}[]=[
 {id:"instagram_dm",title:"Official Instagram DM",detail:"Send your personalized message from the Instagram account being claimed."},
 {id:"instagram_bio",title:"Temporary bio code",detail:"Add a short code to the claimed account's bio for independent review."},
 {id:"business_email",title:"Verified business email",detail:"We independently verify the public business contact before approving a claim."},
 {id:"manager",title:"Authorized talent manager",detail:"For celebrities and agencies. Requires independent representation confirmation."}
];
export default function CreatorVerification(){
 const client=useMemo(()=>process.env.NEXT_PUBLIC_SUPABASE_URL&&process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?
 createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY):null,[]);
 const [handle,setHandle]=useState(""),[method,setMethod]=useState<Method>("instagram_dm"),[email,setEmail]=useState("");
 const [login,setLogin]=useState(""),[busy,setBusy]=useState(false),[message,setMessage]=useState(""),[result,setResult]=useState<Result|null>(null),[submitted,setSubmitted]=useState(false);
 const publicHandle=handle.replace(/^@/,"").trim();
 const script=result?result.method==="instagram_bio"?`TTFM VERIFY · ${result.code}`:
 `TTFM CREATORS | OFFICIAL ACCOUNT VERIFICATION

Hello TTFM Creators Team,

I confirm that I control the Instagram account @${result.handle} and wish to explore professional opportunities through TTFM Creators, including brand partnerships and creator bookings.

I authorize TTFM Creators to review this message for account-control verification. My public listing, commercial terms and representation rights remain subject to separate approval.

Instagram: @${result.handle}
Secure verification code: ${result.code}

Kind regards,
Creator / Authorized Account Representative`:null;
 async function start(){
  setBusy(true);setMessage("");
  try{
   if(!client)throw new Error("Secure creator authentication is not configured on this deployment.");
   const {data:{session}}=await client.auth.getSession();
   if(!session?.access_token)throw new Error("Sign in to your creator account first. Use the email link below.");
   const response=await fetch("/api/creator-verification",{method:"POST",
    headers:{"content-type":"application/json",Authorization:"Bearer "+session.access_token},
    body:JSON.stringify({handle:publicHandle,method,...(email?{contactEmail:email}:{})})});
   const data=await response.json() as Result&{ok?:boolean;error?:string};
   if(!response.ok||!data.ok)throw new Error(data.error||"Could not create verification");
   setResult(data);setSubmitted(false);
  }catch(error){setMessage(error instanceof Error?error.message:"Verification unavailable");}
  finally{setBusy(false);}
 }
 async function sendLogin(){
  setBusy(true);setMessage("");
  try{
   if(!client)throw new Error("Login is not configured.");
   const {error}=await client.auth.signInWithOtp({email:login,options:{emailRedirectTo:location.origin+"/creators/verify"}});
   if(error)throw error;
   setMessage("Secure sign-in link sent. Open it, then return here to continue.");
  }catch(error){setMessage(error instanceof Error?error.message:"Sign-in unavailable");}
  finally{setBusy(false);}
 }
 async function markSubmitted(){
  if(!client||!result)return;
  setBusy(true);setMessage("");
  try{
   const {data:{session}}=await client.auth.getSession();
   const response=await fetch("/api/creator-verification",{method:"PATCH",
    headers:{"content-type":"application/json",Authorization:"Bearer "+(session?.access_token||"")},
    body:JSON.stringify({claimId:result.claimId})});
   const data=await response.json() as {ok?:boolean;error?:string};
   if(!response.ok||!data.ok)throw new Error(data.error||"Could not submit");
   setSubmitted(true);setMessage("Submitted for independent review. TTFM will verify the actual account or authorized manager.");
  }catch(error){setMessage(error instanceof Error?error.message:"Submission unavailable");}
  finally{setBusy(false);}
 }
 async function copy(){if(script)try{await navigator.clipboard.writeText(script);setMessage("Verification message copied.");}catch{setMessage("Select the message and copy it manually.");}}
 return <div className="rounded-[2rem] border border-[#ba9f68]/30 bg-[linear-gradient(165deg,#1b1e23,#101317_65%,#151415)] p-6 shadow-[0_24px_90px_rgba(0,0,0,.34)] md:p-10">
  <div className="flex items-center justify-between gap-3"><span className="text-[11px] uppercase tracking-[.28em] text-[#cdb98e]">Secure claim desk</span><span className="rounded-full border border-[#b8a47b]/30 px-3 py-1 text-[10px] text-[#d1c5aa]">PRIVATE</span></div>
  {!result?<><h2 className="font-editorial mt-5 text-4xl">Choose your verification route</h2>
   <p className="mt-3 text-sm leading-7 text-[#aaa9a7]">No Instagram connection required. Only the real account controller or independently authorized manager can complete verification.</p>
   <label className="mt-8 block text-xs uppercase tracking-[.18em] text-[#c1b59e]">Instagram account<input value={handle} onChange={e=>setHandle(e.target.value)} placeholder="@yourhandle" className={fields+" mt-3"} maxLength={80}/></label>
   <div className="mt-7 grid gap-3 sm:grid-cols-2">{methods.map(m=><button type="button" key={m.id} onClick={()=>setMethod(m.id)} className={`min-h-36 rounded-2xl border p-5 text-left transition ${method===m.id?"border-[#d5ba82] bg-[#b8a47b]/15":"border-[#b8a47b]/15 bg-white/[.02] hover:border-[#b8a47b]/40"}`}><span className="text-sm font-semibold text-[#f3e8d4]">{m.title}</span><span className="mt-3 block text-xs leading-5 text-[#a9a5a1]">{m.detail}</span></button>)}</div>
   {(method==="business_email"||method==="manager")&&<label className="mt-5 block text-xs uppercase tracking-[.16em] text-[#c1b59e]">Public business / manager email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} className={fields+" mt-3"} placeholder="management@example.com"/></label>}
   <button type="button" disabled={busy||!publicHandle} onClick={start} className="mt-7 w-full rounded-2xl bg-[#c5ae7c] px-5 py-4 text-sm font-semibold text-[#131416] disabled:opacity-40">Generate private verification →</button>
   <div className="mt-8 border-t border-[#b8a47b]/20 pt-7"><p className="text-xs uppercase tracking-[.17em] text-[#d1c3a5]">Secure sign-in</p><p className="mt-2 text-xs leading-5 text-[#a2a2a0]">Already applied? Sign in with your email. Your password is never requested.</p><form onSubmit={e=>{e.preventDefault();void sendLogin();}} className="mt-3 flex flex-col gap-2 sm:flex-row"><input type="email" required value={login} onChange={e=>setLogin(e.target.value)} placeholder="Your email address" className={fields+" min-w-0 flex-1"}/><button disabled={busy||!client} className="rounded-xl border border-[#baa77e]/45 px-5 py-3 text-sm text-[#e7d1a4] disabled:opacity-40">Email sign-in</button></form></div>
  </>:<><h2 className="font-editorial mt-5 text-4xl">Your official verification message.</h2><p className="mt-4 text-sm leading-7 text-[#b8b5ae]">{result.method==="instagram_dm"?"Copy this message and send it from the claimed Instagram account to our official @thetruefamemedia Instagram inbox.":result.method==="instagram_bio"?"Temporarily add this code to the claimed Instagram bio for independent review.":"Keep this code for reference. A TTFM reviewer must independently contact and verify the professional representative."}</p>
   <div className="mt-6 rounded-2xl border border-[#d0b98b]/30 bg-[#090c10] p-6"><span className="text-[11px] uppercase tracking-[.25em] text-[#bfaa83]">Private verification • 30 minutes</span><pre className="mt-5 whitespace-pre-wrap break-words font-sans text-sm leading-7 text-[#f0e9dc]">{script}</pre></div>
   {result.method==="instagram_dm"&&<a href="https://www.instagram.com/thetruefamemedia/" target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex text-sm text-[#e5ca94] underline underline-offset-4">Open @thetruefamemedia on Instagram ↗</a>}
   <div className="mt-5 grid gap-3 sm:grid-cols-2"><button onClick={()=>void copy()} className="rounded-xl border border-[#c0aa7e]/45 px-5 py-4 text-sm text-[#e9d5ac]">Copy professional message</button><button disabled={busy||submitted} onClick={()=>void markSubmitted()} className="rounded-xl bg-[#c5ae7c] px-5 py-4 text-sm font-semibold text-[#111316] disabled:opacity-40">{submitted?"Review requested":"I've sent / placed my code"}</button></div>
   <p className="mt-4 text-xs leading-6 text-[#999995]">Expires: {new Date(result.expiresAt).toLocaleString()}. Sending a message confirms neither a commercial contract nor public-listing consent. Independent review is mandatory.</p>
   <button type="button" onClick={()=>{setResult(null);setMessage("");}} className="mt-4 text-xs text-[#cdb98e]">← Start a new verification request</button>
  </>}
  {message&&<p role="status" className="mt-5 rounded-xl border border-[#b8a47b]/25 bg-[#b8a47b]/10 p-4 text-sm leading-6 text-[#e8d7b7]">{message}</p>}
  <div className="mt-8 border-t border-white/10 pt-5 text-xs text-[#868785]">Need specialist help? <Link href="/creators/join" className="text-[#dec18c] underline underline-offset-4">Creator application</Link> · Manager authorization is always reviewed separately.</div>
 </div>;
}
