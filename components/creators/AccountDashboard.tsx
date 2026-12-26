"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";
import Link from "next/link";
import SecureBookingForm from "@/components/creators/SecureBookingForm";
import PayApprovedBooking from "@/components/creators/PayApprovedBooking";
import BookingProgress from "@/components/creators/BookingProgress";
import CreatorListingConsent from "@/components/creators/CreatorListingConsent";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
type Row = Record<string, unknown>;
const className = "rounded-xl border border-white/15 bg-ink-raised px-4 py-3 text-sm text-paper";
function safeText(value: unknown){return typeof value === "string" ? value : value == null ? "—" : String(value);}
export default function AccountDashboard() {
  const client = useMemo<SupabaseClient | null>(() => supabaseUrl && supabaseKey ? createClient(supabaseUrl,supabaseKey,{auth:{autoRefreshToken:true,persistSession:true,detectSessionInUrl:true}}) : null,[]);
  const [user,setUser]=useState<User|null>(null);
  const [loading,setLoading]=useState(Boolean(client));
  const [email,setEmail]=useState("");
  const [message,setMessage]=useState("");
  const [bookings,setBookings]=useState<Row[]>([]);
  const [campaigns,setCampaigns]=useState<Row[]>([]);
  const [creatorProfiles,setCreatorProfiles]=useState<Row[]>([]);
  const [error,setError]=useState("");
  useEffect(()=>{
    if(!client)return;
    const supabase=client;
    let alive=true;
    supabase.auth.getUser().then(({data})=>{if(alive){setUser(data.user);setLoading(false);}}).catch(()=>{if(alive)setLoading(false);});
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>{if(alive)setUser(session?.user||null);});
    return ()=>{alive=false;subscription.unsubscribe();};
  },[client]);
  useEffect(()=>{
    if(!client||!user){return;}
    const supabase=client;
    let alive=true;
    const fetchData=async()=>{
      const [b,c,p]=await Promise.all([
        supabase.from("creator_bookings").select("id,status,payment_status,service_type,requested_date,created_at,amount_inr,customer_id,creator_id").order("created_at",{ascending:false}).limit(50),
        supabase.from("creator_campaigns").select("id,name,company_name,status,budget_inr,created_at").order("created_at",{ascending:false}).limit(50),
        supabase.from("creators_onboarding").select("id,full_name,status,city,category,public_slug,public_display_consent").limit(10),
      ]);
      if(!alive)return;
      setBookings(b.data||[]);setCampaigns(c.data||[]);setCreatorProfiles(p.data||[]);
      const errors=[b.error,c.error,p.error].filter(Boolean);
      setError(errors.length?"Dashboard data is not ready. The database migrations and account permissions must be configured.":"");
    };
    void fetchData();
    return ()=>{alive=false;};
  },[client,user]);
  async function login(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();if(!client)return;
    setLoading(true);setMessage("");
    const {error}=await client.auth.signInWithOtp({email,options:{emailRedirectTo:window.location.origin+"/creators/account"}});
    setLoading(false);
    setMessage(error?error.message:"Check your email for a secure sign-in link.");
  }
  if(!client)return <div className="rounded-3xl border border-amber-300/30 bg-amber-300/[.05] p-8 text-sm leading-7 text-paper-dim"><h2 className="font-display text-3xl text-paper">Secure accounts are not yet enabled.</h2><p className="mt-4">TTFM has not connected public authentication credentials to this production deployment. No customer, creator or brand data will be exposed until authentication and row-level access policies are configured.</p><Link href="/creators/workspace" className="mt-6 inline-block rounded-full border border-white/20 px-5 py-3 text-paper">Explore available tools →</Link></div>;
  if(loading)return <p className="rounded-2xl border border-white/10 p-8 text-paper-dim">Loading secure account…</p>;
  if(!user)return <form onSubmit={login} className="max-w-xl rounded-3xl border border-white/10 bg-white/[.035] p-8"><h2 className="font-display text-3xl text-paper">Secure email sign-in</h2><p className="mt-4 text-sm leading-7 text-paper-dim">Use your creator or brand account email. You will receive a one-time login link. Account data is visible only after authentication and matching record ownership.</p><label className="mt-6 block text-xs text-paper-dim">Email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} className={"mt-2 w-full "+className} placeholder="you@example.com"/></label><button className="mt-5 rounded-xl bg-paper px-6 py-3 font-semibold text-ink">Email me a sign-in link</button>{message&&<p className="mt-4 text-sm text-amber-300">{message}</p>}</form>;
  return <div><div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[.035] p-6"><div><p className="text-xs text-steel">Signed in as</p><p className="mt-2 text-lg text-paper">{user.email}</p></div><button onClick={()=>client.auth.signOut()} className="rounded-full border border-white/20 px-5 py-3 text-sm text-paper">Sign out</button></div>
    {error&&<p role="alert" className="mt-6 rounded-xl border border-amber-300/30 p-5 text-sm text-amber-300">{error}</p>}
    <div className="mt-8 grid gap-6 lg:grid-cols-3">
      <section className="rounded-3xl border border-white/10 p-6"><h2 className="font-display text-2xl text-paper">My bookings</h2><p className="mt-2 text-xs text-steel">Owned customer bookings / assigned creator bookings</p><div className="mt-5 space-y-3">{bookings.length?bookings.map(row=><div className="rounded-xl bg-white/[.035] p-4 text-sm" key={safeText(row.id)}><p className="text-paper">{safeText(row.service_type)}</p><p className="mt-2 text-xs text-steel">{safeText(row.status)} · Payment: {safeText(row.payment_status)}</p>{row.status==="awaiting_payment"&&row.payment_status!=="paid"&&row.customer_id===user.id&&<PayApprovedBooking client={client} bookingId={safeText(row.id)} />}{row.payment_status==="paid"&&<BookingProgress client={client} bookingId={safeText(row.id)} status={safeText(row.status)} isCustomer={row.customer_id===user.id} isCreator={creatorProfiles.some(p=>p.id===row.creator_id)} />}</div>):<p className="text-sm text-paper-dim">No bookings found.</p>}</div></section>
      <section className="rounded-3xl border border-white/10 p-6"><h2 className="font-display text-2xl text-paper">My campaigns</h2><p className="mt-2 text-xs text-steel">Brand campaign workspaces</p><div className="mt-5 space-y-3">{campaigns.length?campaigns.map(row=><div className="rounded-xl bg-white/[.035] p-4 text-sm" key={safeText(row.id)}><p className="text-paper">{safeText(row.name)}</p><p className="mt-2 text-xs text-steel">{safeText(row.company_name)} · {safeText(row.status)}</p></div>):<p className="text-sm text-paper-dim">No campaigns found.</p>}</div></section>
      <section className="rounded-3xl border border-white/10 p-6"><h2 className="font-display text-2xl text-paper">My creator profiles</h2><p className="mt-2 text-xs text-steel">Profiles assigned after identity verification</p><div className="mt-5 space-y-3">{creatorProfiles.length?creatorProfiles.map(row=><div className="rounded-xl bg-white/[.035] p-4 text-sm" key={safeText(row.id)}><p className="text-paper">{safeText(row.full_name)}</p><p className="mt-2 text-xs text-steel">{safeText(row.status)} · {safeText(row.city)}</p><CreatorListingConsent client={client} id={safeText(row.id)} consented={row.public_display_consent===true}/></div>):<p className="text-sm text-paper-dim">No verified creator profile is linked to this login.</p>}</div></section>
    </div><SecureBookingForm client={client}/><p className="mt-8 text-xs leading-6 text-steel">Bookings and payments require verified backend configuration. Creator payouts remain gated by independent settlement and KYC checks.</p>
  </div>;
}
