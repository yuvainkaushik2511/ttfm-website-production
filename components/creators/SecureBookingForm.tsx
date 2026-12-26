"use client";
import { useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { useMarketplaceCreators } from "@/lib/useMarketplaceCreators";
export default function SecureBookingForm({client}:{client:SupabaseClient}) {
  const {creators,loading}=useMarketplaceCreators();
  const [slug,setSlug]=useState("");
  const [service,setService]=useState("");
  const [name,setName]=useState("");
  const [phone,setPhone]=useState("");
  const [date,setDate]=useState("");
  const [brief,setBrief]=useState("");
  const [busy,setBusy]=useState(false);
  const [result,setResult]=useState("");
  const creator=creators.find(c=>c.slug===slug);
  async function submit(e:React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true);setResult("");
    try{
      const {data:{session}}=await client.auth.getSession();
      if(!session?.access_token)throw new Error("Your session expired. Sign in again.");
      const response=await fetch("/api/creator-bookings",{
        method:"POST",headers:{"content-type":"application/json",Authorization:`Bearer ${session.access_token}`},
        body:JSON.stringify({creatorSlug:slug,service,customerName:name,phone,date,brief})
      });
      const data=await response.json() as {ok?:boolean;error?:string;requestId?:string};
      if(!response.ok||!data.ok)throw new Error(data.error||"Booking request failed.");
      setResult("Request saved for review: "+data.requestId+". This is NOT a confirmed or paid booking.");
      setBrief("");
    }catch(error){setResult(error instanceof Error?error.message:"Booking failed.");}
    finally{setBusy(false);}
  }
  const field="mt-1 w-full rounded-xl border border-white/15 bg-ink-raised px-4 py-3 text-sm text-paper";
  return <section className="mt-10 rounded-3xl border border-white/10 bg-white/[.035] p-7">
    <h2 className="font-display text-3xl text-paper">Request a secure booking</h2><p className="mt-3 max-w-3xl text-sm leading-7 text-paper-dim">Sign-in verified request, saved directly to the booking database when configured. Availability, pricing and creator acceptance are reviewed before any payment.</p>
    {!loading&&!creators.length?<p className="mt-6 rounded-xl border border-amber-300/20 p-4 text-sm text-amber-200">No approved creators are available for transactional bookings yet. Requests are disabled until real creator profiles are approved and the database is connected.</p>:<form onSubmit={submit} className="mt-6 grid gap-4 sm:grid-cols-2">
      <label className="text-xs text-paper-dim">Creator<select required className={field} value={slug} onChange={e=>{setSlug(e.target.value);setService("");}}><option value="">Choose approved creator</option>{creators.map(c=><option key={c.slug} value={c.slug}>{c.name} · {c.city}</option>)}</select></label>
      <label className="text-xs text-paper-dim">Service<select required className={field} value={service} onChange={e=>setService(e.target.value)}><option value="">Choose service</option>{creator?.services.map(s=><option key={s.type} value={s.type}>{s.label}</option>)}</select></label>
      <label className="text-xs text-paper-dim">Customer name<input required value={name} onChange={e=>setName(e.target.value)} maxLength={120} className={field}/></label>
      <label className="text-xs text-paper-dim">WhatsApp / phone<input value={phone} onChange={e=>setPhone(e.target.value)} maxLength={40} className={field}/></label>
      <label className="text-xs text-paper-dim">Requested date<input type="date" value={date} onChange={e=>setDate(e.target.value)} className={field}/></label>
      <label className="text-xs text-paper-dim sm:col-span-2">Requirements<textarea required minLength={15} maxLength={3000} rows={4} value={brief} onChange={e=>setBrief(e.target.value)} className={field}/></label>
      <button disabled={busy||!slug||!service} className="rounded-xl bg-paper px-6 py-3 text-sm font-semibold text-ink disabled:opacity-50">{busy?"Saving request…":"Submit booking enquiry"}</button>
    </form>}
    {result&&<p role="status" className="mt-5 text-sm text-paper-dim">{result}</p>}
  </section>;
}
