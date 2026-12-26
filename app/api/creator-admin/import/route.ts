import {creatorDb,creatorSelect,dbHeaders,verifiedCustomer} from "@/lib/creatorServer";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const field=(v:unknown,max=255)=>typeof v==="string"?v.trim().slice(0,max):typeof v==="number"?String(v).slice(0,max):"";
const pick=(r:Record<string,unknown>,...keys:string[])=>keys.map(k=>r[k]).find(v=>v!==undefined&&v!==null&&String(v).trim()!=="");
const handle=(v:unknown)=>field(v,130).replace(/^https?:\/\/(www\.)?instagram\.com\//i,"").replace(/^@/,"").replace(/\/?(?:\?.*)?$/,"").toLowerCase();
async function adminAccess(request:Request){
 const db=creatorDb();
 if(!db)return null;
 const user=await verifiedCustomer(request,db);
 if(!user)return null;
 const roles=await creatorSelect<{role:string}>(db,"creator_staff_access","select=role&user_id=eq."+user.id+"&role=eq.admin&limit=1");
 return roles.length?db:null;
}
export async function POST(request:Request){
 try{
  const db=await adminAccess(request);
  if(!db)return Response.json({ok:false,error:"Authenticated admin connection required"},{status:403});
  const body=await request.json() as {rows?:Record<string,unknown>[]};
  if(!Array.isArray(body.rows)||body.rows.length<1||body.rows.length>50)return Response.json({ok:false,error:"Upload 1–50 rows per batch"},{status:400});
  const normalized=body.rows.map(r=>{
   const h=handle(pick(r,"instagram_handle","instagram","handle","Instagram Handle","Instagram ID","Instagram"));
   const followers=Number(field(pick(r,"followers","follower_count","Followers"),20).replace(/,/g,""));
   const email=field(pick(r,"email","Email","business_email","Business Email"),254).toLowerCase();
   const name=field(pick(r,"full_name","name","Name","Full Name"),120);
   return {
    full_name:name,instagram_handle:/^[a-z0-9._]{1,30}$/.test(h)?h:null,
    email:/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)?email:null,
    phone:field(pick(r,"phone","mobile","Phone","WhatsApp Number"),40)||null,
    category:field(pick(r,"category","niche","Category"),120)||null,
    city:field(pick(r,"city","City","location"),120)||null,
    followers:Number.isSafeInteger(followers)&&followers>=0?followers:null,
    shoot_preferences:field(pick(r,"shoot_preferences","Shoot Preferences","shoot_preference"),1000)||null,
    past_projects:field(pick(r,"past_projects","Previous Shoots","previous_shoots"),1500)||null,
    manager_contact:field(pick(r,"manager_contact","manager","Manager Email"),250)||null,
    source:"ttfm_legacy_crm",consent_status:"unknown",outreach_status:"imported"
   };
  }).filter(r=>r.full_name&&(r.instagram_handle||r.email));
  if(!normalized.length)return Response.json({ok:false,error:"Each row needs name and Instagram handle or email"},{status:400});
  const existing=await creatorSelect<{instagram_handle:string|null;email:string|null}>(db,"creator_outreach_contacts","select=instagram_handle,email&limit=10000");
  const handles=new Set(existing.map(x=>x.instagram_handle?.toLowerCase()).filter(Boolean));
  const emails=new Set(existing.map(x=>x.email?.toLowerCase()).filter(Boolean));
  const unique=normalized.filter(r=>{
   if((r.instagram_handle&&handles.has(r.instagram_handle))||(r.email&&emails.has(r.email)))return false;
   if(r.instagram_handle)handles.add(r.instagram_handle);
   if(r.email)emails.add(r.email);
   return true;
  });
  if(!unique.length)return Response.json({ok:true,imported:0,skipped:body.rows.length,consentDefault:"unknown"});
  const response=await fetch(db.url+"/rest/v1/creator_outreach_contacts",{
   method:"POST",headers:dbHeaders(db.key,{Prefer:"return=minimal"}),body:JSON.stringify(unique),
   cache:"no-store",signal:AbortSignal.timeout(12000)
  });
  if(!response.ok)return Response.json({ok:false,error:"CRM batch could not be saved; retry after checking duplicates"},{status:503});
  return Response.json({ok:true,imported:unique.length,skipped:body.rows.length-unique.length,consentDefault:"unknown"});
 }catch{return Response.json({ok:false,error:"Import unavailable; database migrations and admin access must be configured"},{status:503});}
}
export async function GET(request:Request){
 try{
  const db=await adminAccess(request);
  if(!db)return Response.json({ok:false,error:"Admin access required"},{status:403});
  const [contacts,claims]=await Promise.all([
   creatorSelect<{consent_status:string;outreach_status:string}>(db,"creator_outreach_contacts","select=consent_status,outreach_status&limit=10000"),
   creatorSelect<{id:string;instagram_handle:string;method:string;status:string;created_at:string;contact_email:string|null}>(db,
    "creator_claim_requests","select=id,instagram_handle,method,status,created_at,contact_email&status=eq.submitted&order=created_at.desc&limit=100")
  ]);
  return Response.json({ok:true,contacts:{total:contacts.length,eligible:contacts.filter(x=>x.consent_status==="granted").length,optedOut:contacts.filter(x=>x.consent_status==="withdrawn"||x.consent_status==="declined").length},claims});
 }catch{return Response.json({ok:false,error:"CRM not configured"},{status:503});}
}
