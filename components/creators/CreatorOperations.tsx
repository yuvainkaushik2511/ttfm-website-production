"use client";
import {useMemo,useState} from "react";
import {createClient} from "@supabase/supabase-js";
type Claim={id:string;instagram_handle:string;method:string;status:string;created_at:string;contact_email:string|null};
type Stats={total:number;eligible:number;optedOut:number};
const input="w-full min-w-0 rounded-xl border border-[#c7b38c]/20 bg-[#12171b] px-4 py-3 text-sm text-[#eee5d5] focus:border-[#c6b18a] outline-none";
function parseCsv(input:string):Record<string,string>[]{
 const cells:string[][]=[];let row:string[]=[],cell="",quoted=false;
 const source=input.replace(/^\uFEFF/,"");
 for(let i=0;i<source.length;i++){
  const ch=source[i];
  if(ch==='"'){if(quoted&&source[i+1]==='"'){cell+='"';i++;}else quoted=!quoted;}
  else if(ch===","&&!quoted){row.push(cell);cell="";}
  else if((ch==="\n"||ch==="\r")&&!quoted){if(ch==="\r"&&source[i+1]==="\n")i++;row.push(cell);cell="";if(row.some(x=>x.trim()))cells.push(row);row=[];}
  else cell+=ch;
 }
 if(quoted)throw new Error("Unclosed quoted CSV value.");
 row.push(cell);if(row.some(x=>x.trim()))cells.push(row);
 if(cells.length<2)throw new Error("CSV must have headers and at least one creator.");
 const headers=cells[0].map(x=>x.trim());
 if(!headers.some(x=>["name","full_name","Name","Full Name"].includes(x)))throw new Error("CSV needs name or full_name header.");
 return cells.slice(1).map(cols=>Object.fromEntries(headers.map((h,i)=>[h,(cols[i]||"").trim()])));
}
export default function CreatorOperations(){
 const client=useMemo(()=>process.env.NEXT_PUBLIC_SUPABASE_URL&&process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY):null,[]);
 const [csv,setCsv]=useState<Record<string,string>[]>([]),[fileName,setFileName]=useState(""),[busy,setBusy]=useState(false);
 const [claims,setClaims]=useState<Claim[]>([]),[stats,setStats]=useState<Stats|null>(null),[message,setMessage]=useState("");
 const [claimId,setClaimId]=useState(""),[code,setCode]=useState(""),[sender,setSender]=useState(""),[reference,setReference]=useState(""),[independentlyChecked,setIndependentlyChecked]=useState(false);
 async function token(){if(!client)throw new Error("Production authentication not yet configured.");const {data:{session}}=await client.auth.getSession();if(!session?.access_token)throw new Error("Admin must sign in at /creators/admin.");return session.access_token;}
 async function refresh(){
  setBusy(true);setMessage("");
  try{const auth=await token();const response=await fetch("/api/creator-admin/import",{headers:{Authorization:"Bearer "+auth}});
   const data=await response.json() as {ok?:boolean;error?:string;contacts?:Stats;claims?:Claim[]};
   if(!response.ok||!data.ok)throw new Error(data.error||"Unable to load operations");
   setStats(data.contacts||null);setClaims(data.claims||[]);setMessage("Secure operational data refreshed.");
  }catch(error){setMessage(error instanceof Error?error.message:"Unable to load");}finally{setBusy(false);}
 }
 async function load(file:File|undefined){
  if(!file)return;setMessage("");setCsv([]);
  if(file.size>2*1024*1024){setMessage("Maximum CSV size is 2MB");return;}
  try{const rows=parseCsv(await file.text());if(rows.length>10000)throw new Error("Split imports larger than 10,000 records.");setCsv(rows);setFileName(file.name);setMessage(rows.length+" records parsed locally. No data sent yet.");}
  catch(error){setMessage(error instanceof Error?error.message:"Invalid CSV file");}
 }
 async function importRows(){
  setBusy(true);setMessage("");
  try{const auth=await token();let imported=0,skipped=0;
   for(let i=0;i<csv.length;i+=50){
    const response=await fetch("/api/creator-admin/import",{method:"POST",headers:{"content-type":"application/json",Authorization:"Bearer "+auth},body:JSON.stringify({rows:csv.slice(i,i+50)})});
    const data=await response.json() as {ok?:boolean;error?:string;imported?:number;skipped?:number};
    if(!response.ok||!data.ok)throw new Error((data.error||"Failed")+" after "+imported+" rows imported.");
    imported+=data.imported||0;skipped+=data.skipped||0;
    setMessage("Imported "+imported+" · Skipped "+skipped+" · Processing next batch…");
   }
   setMessage("CRM import complete: "+imported+" imported, "+skipped+" skipped. Outreach consent remains UNKNOWN until independently checked.");
   setCsv([]);
  }catch(error){setMessage(error instanceof Error?error.message:"Import failed");}finally{setBusy(false);}
 }
 async function review(decision:"verify"|"reject"){
  setBusy(true);setMessage("");
  try{const auth=await token();
   const response=await fetch("/api/creator-admin/verification",{method:"POST",headers:{"content-type":"application/json",Authorization:"Bearer "+auth},
    body:JSON.stringify({claimId,decision,code,senderHandle:sender,evidenceReference:reference,independentContactConfirmed:independentlyChecked})});
   const result=await response.json() as {ok?:boolean;error?:string;status?:string};
   if(!response.ok||!result.ok)throw new Error(result.error||"Review unsuccessful");
   setMessage("Verification review recorded: "+result.status);setCode("");setClaimId("");setIndependentlyChecked(false);
   await refresh();
  }catch(error){setMessage(error instanceof Error?error.message:"Review unavailable");}finally{setBusy(false);}
 }
 return <div className="mt-10 grid gap-7 lg:grid-cols-2">
  <section className="rounded-[2rem] border border-[#b49a6b]/25 bg-white/[.025] p-6 md:p-9">
   <div className="flex flex-wrap justify-between gap-2"><span className="text-xs uppercase tracking-[.25em] text-[#d6bc8a]">01 / Data ingestion</span><span className="text-xs text-[#9d9f9c]">Admin-only</span></div>
   <h2 className="font-editorial mt-5 text-4xl">Import legacy creators.</h2>
   <p className="mt-4 text-sm leading-7 text-[#a9aba9]">Import existing form responses without publishing profiles, claiming authority or sending outreach. Exact identifiers are deduplicated on import.</p>
   <label className="mt-7 block text-xs uppercase tracking-[.16em] text-[#d5c5a7]">CSV file<input type="file" accept=".csv,text/csv" onChange={e=>void load(e.target.files?.[0])} className={input+" mt-3 block file:mr-4 file:rounded-lg file:border-0 file:bg-[#c9b383] file:px-4 file:py-2 file:text-[#101214]"}/></label>
   <p className="mt-4 text-xs leading-6 text-[#a1a3a1]">Accepted fields: name, instagram_handle, email, phone, category, city, followers, shoot_preferences, past_projects, manager_contact.</p>
   {csv.length>0&&<div className="mt-5 rounded-xl border border-[#c9b383]/25 bg-[#c9b383]/10 p-4 text-sm"><p>{fileName} · {csv.length} parsed records</p><p className="mt-1 text-xs text-[#a9aba9]">All contacts import with unknown messaging consent by default.</p></div>}
   <button type="button" disabled={!csv.length||busy} onClick={()=>void importRows()} className="mt-6 w-full rounded-xl bg-[#c9b383] px-5 py-4 text-sm font-semibold text-[#151616] disabled:opacity-35">Import private CRM records →</button>
  </section>
  <section className="rounded-[2rem] border border-[#b49a6b]/25 bg-white/[.025] p-6 md:p-9">
   <span className="text-xs uppercase tracking-[.25em] text-[#d6bc8a]">02 / Control room</span><h2 className="font-editorial mt-5 text-4xl">Acquisition signals.</h2>
   <button type="button" disabled={busy} onClick={()=>void refresh()} className="mt-5 rounded-xl border border-[#c9b383]/40 px-5 py-3 text-sm text-[#ead4a9]">Refresh secure metrics</button>
   <div className="mt-7 grid grid-cols-3 gap-3">{[["Imported",stats?.total],["Consent eligible",stats?.eligible],["Opted out",stats?.optedOut]].map(([key,value])=><div key={String(key)} className="rounded-xl border border-white/10 bg-[#11161a] p-4"><span className="block font-editorial text-3xl">{value??"—"}</span><span className="mt-2 block text-xs text-[#a2a29d]">{key}</span></div>)}</div>
   <p className="mt-7 text-xs uppercase tracking-[.17em] text-[#cdb78c]">Pending claim reviews</p>
   <div className="mt-3 max-h-52 space-y-2 overflow-auto">{claims.length?claims.map(c=><button key={c.id} type="button" onClick={()=>{setClaimId(c.id);setSender(c.instagram_handle);}} className={`block w-full rounded-xl border p-3 text-left text-xs ${claimId===c.id?"border-[#cdb78c] bg-[#cdb78c]/10":"border-white/10"}`}><strong className="text-[#ead6b3]">@{c.instagram_handle}</strong><span className="ml-3 text-[#9d9f9d]">{c.method} · {new Date(c.created_at).toLocaleDateString()}</span></button>):<p className="text-xs leading-6 text-[#9c9e9b]">No reviews loaded. Connect the private database and refresh.</p>}</div>
   <div className="mt-5 space-y-3"><input placeholder="Claim ID (select from above)" value={claimId} onChange={e=>setClaimId(e.target.value)} className={input}/>
    <input placeholder="Exact code received through independently checked account" value={code} onChange={e=>setCode(e.target.value)} className={input}/>
    <input placeholder="Actual Instagram sender handle" value={sender} onChange={e=>setSender(e.target.value)} className={input}/>
    <input placeholder="Internal evidence reference / authorized contact record" value={reference} onChange={e=>setReference(e.target.value)} className={input}/>
    <label className="flex items-start gap-3 text-xs leading-6 text-[#b9b9b7]"><input checked={independentlyChecked} onChange={e=>setIndependentlyChecked(e.target.checked)} type="checkbox" className="mt-1 accent-[#c9b383]"/>I independently checked the actual Instagram inbox, profile bio or manager authority. A screenshot alone is not acceptable.</label>
    <div className="flex flex-wrap gap-3"><button disabled={busy||!claimId||!independentlyChecked} onClick={()=>void review("verify")} className="rounded-xl bg-[#c9b383] px-5 py-3 text-sm text-[#111416] disabled:opacity-35">Approve verified evidence</button><button disabled={busy||!claimId} onClick={()=>void review("reject")} className="rounded-xl border border-[#bd8b86]/40 px-5 py-3 text-sm text-[#e7b7b0] disabled:opacity-35">Reject claim</button></div>
   </div>
  </section>
  {message&&<p role="status" className="rounded-xl border border-[#c9b383]/30 bg-[#c9b383]/10 p-5 text-sm text-[#e8d9b8] lg:col-span-2">{message}</p>}
 </div>;
}
