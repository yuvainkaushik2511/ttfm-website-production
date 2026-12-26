"use client";
import {useEffect,useMemo,useState} from "react";
import {createClient,type User} from "@supabase/supabase-js";
import ReviewBookingQuote from "@/components/creators/ReviewBookingQuote";
import ModerateCreator from "@/components/creators/ModerateCreator";


const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
const key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
type Row=Record<string,unknown>;
const label=(value:unknown)=>typeof value==="string"?value:value==null?"—":String(value);
export default function StaffDashboard(){
  const client=useMemo(()=>url&&key?createClient(url,key):null,[]);
  const [user,setUser]=useState<User|null>(null);
  const [loading,setLoading]=useState(Boolean(client));
  const [email,setEmail]=useState("");
  const [message,setMessage]=useState("");
  const [allowed,setAllowed]=useState(false);
  const [rows,setRows]=useState<{creators:Row[];bookings:Row[];campaigns:Row[];tasks:Row[]}>({creators:[],bookings:[],campaigns:[],tasks:[]});
  useEffect(()=>{
    if(!client)return;
    const supabase=client;let active=true;
    void supabase.auth.getUser().then(({data})=>{if(active){setUser(data.user);setLoading(false);}}).catch(()=>{if(active)setLoading(false);});
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>{if(active)setUser(session?.user||null);});
    return ()=>{active=false;subscription.unsubscribe();};
  },[client]);
  useEffect(()=>{
    if(!client||!user)return;
    const supabase=client;let active=true;
    async function load(){
      const {data:roles,error}=await supabase.from("creator_staff_access").select("role").eq("user_id",user!.id);
      if(!active)return;
      const isAdmin=!error&&roles?.some(row=>row.role==="admin")===true;
      setAllowed(isAdmin);
      if(!isAdmin)return;
      const [creators,bookings,campaigns,tasks]=await Promise.all([
        supabase.from("creators_onboarding").select("id,full_name,status,city,created_at").order("created_at",{ascending:false}).limit(20),
        supabase.from("creator_bookings").select("id,service_type,status,payment_status,created_at").order("created_at",{ascending:false}).limit(20),
        supabase.from("creator_campaigns").select("id,name,status,created_at").order("created_at",{ascending:false}).limit(20),
        supabase.from("creator_tasks").select("id,task_type,status,created_at").order("created_at",{ascending:false}).limit(20)
      ]);
      if(active)setRows({creators:creators.data||[],bookings:bookings.data||[],campaigns:campaigns.data||[],tasks:tasks.data||[]});
    }
    void load();return ()=>{active=false;};
  },[client,user]);
  async function login(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();if(!client)return;setMessage("");
    const {error}=await client.auth.signInWithOtp({email,options:{emailRedirectTo:window.location.origin+"/creators/admin"}});
    setMessage(error?error.message:"Check your email for a one-time sign-in link.");
  }
  if(!client)return <div className="rounded-3xl border border-amber-300/30 p-8 text-sm text-amber-200">Admin portal is not available until Supabase Auth and staff authorization are configured. No public administrative access has been enabled.</div>;
  if(loading)return <p className="text-paper-dim">Checking access…</p>;
  if(!user)return <form onSubmit={login} className="max-w-lg rounded-3xl border border-white/10 p-8"><h2 className="font-display text-3xl text-paper">Staff sign-in</h2><p className="mt-4 text-sm text-paper-dim">Approved TTFM staff only. Signing in does not grant an admin role.</p><label className="mt-5 block text-xs text-paper-dim">Work email<input required type="email" className="mt-2 w-full rounded-xl border border-white/20 bg-ink-raised p-3 text-paper" value={email} onChange={e=>setEmail(e.target.value)}/></label><button className="mt-5 rounded-xl bg-paper px-6 py-3 text-sm font-semibold text-ink">Email login link</button>{message&&<p className="mt-4 text-xs text-amber-200">{message}</p>}</form>;
  if(!allowed)return <div className="rounded-3xl border border-amber-300/30 p-8"><h2 className="font-display text-3xl text-paper">Access restricted</h2><p className="mt-4 text-sm leading-6 text-paper-dim">This account has no verified admin assignment. Staff roles are issued only through secure administration after identity checks.</p><button onClick={()=>client.auth.signOut()} className="mt-5 rounded-xl border border-white/20 px-5 py-3 text-sm text-paper">Sign out</button></div>;
  const groups=[["Creators",rows.creators,"full_name"],["Bookings",rows.bookings,"service_type"],["Campaigns",rows.campaigns,"name"],["Tasks",rows.tasks,"task_type"]] as const;
  return <div><div className="mb-8 flex flex-wrap justify-between gap-4 rounded-2xl border border-white/10 p-6"><p className="text-sm text-paper">Admin: {user.email}</p><button className="rounded-full border border-white/20 px-5 py-2 text-sm text-paper" onClick={()=>client.auth.signOut()}>Sign out</button></div>
    <div className="grid gap-6 md:grid-cols-2">{groups.map(([title,items,field])=><section key={title} className="rounded-3xl border border-white/10 bg-white/[.025] p-6"><div className="flex justify-between"><h2 className="font-display text-2xl text-paper">{title}</h2><span className="text-sm text-steel">{items.length} recent</span></div><div className="mt-5 space-y-3">{items.length?items.map(row=><div key={label(row.id)} className="rounded-xl border border-white/10 p-4 text-sm text-paper"><p>{label(row[field])}</p><p className="mt-2 text-xs text-steel">{label(row.status)} {row.payment_status?"· Payment "+label(row.payment_status):""}</p>{title==="Bookings"&&row.status==="requested"&&client&&<ReviewBookingQuote client={client} id={label(row.id)}/>} {title==="Creators"&&client&&<ModerateCreator client={client} id={label(row.id)} status={label(row.status)}/>}</div>):<p className="text-sm text-paper-dim">No records available.</p>}</div></section>)}</div>
    <p className="mt-7 text-xs text-steel"><a className="mr-4 inline-flex rounded-xl border border-white/20 px-4 py-2 text-paper" href="/creators/operations">Open Creator Acquisition Command →</a> Creator moderation and booking quotes require verified admin access. Refunds and payouts remain disabled until reconciled ledger and payment-provider controls are connected.</p>
  </div>;
}
