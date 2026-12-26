import {creatorDb,creatorSelect,dbHeaders,verifiedCustomer} from "@/lib/creatorServer";
export const runtime="nodejs";
export const dynamic="force-dynamic";
type Contact={id:string;full_name:string;instagram_handle:string|null;email:string|null;phone:string|null;consent_status:string;outreach_status:string;opted_out_at:string|null};
async function admin(request:Request){
 const db=creatorDb();if(!db)return null;
 const user=await verifiedCustomer(request,db);if(!user)return null;
 const role=await creatorSelect<{role:string}>(db,"creator_staff_access","select=role&user_id=eq."+user.id+"&role=eq.admin&limit=1");
 return role.length?{db,user}:null;
}
export async function GET(request:Request){
 try{
  const access=await admin(request);
  if(!access)return Response.json({ok:false,error:"Admin access required"},{status:403});
  const rows=await creatorSelect<Contact>(access.db,"creator_outreach_contacts",
   "select=id,full_name,instagram_handle,email,phone,consent_status,outreach_status,opted_out_at&order=created_at.desc&limit=200");
  return Response.json({ok:true,contacts:rows},{headers:{"cache-control":"no-store"}});
 }catch{return Response.json({ok:false,error:"Outreach CRM not configured"},{status:503});}
}
export async function POST(request:Request){
 try{
  const access=await admin(request);
  if(!access)return Response.json({ok:false,error:"Admin access required"},{status:403});
  const {db,user}=access;
  const input=await request.json() as {contactId?:string;action?:string;evidenceReference?:string;channel?:string};
  if(!/^[0-9a-f-]{36}$/i.test(input.contactId||"")||!["record_consent","opt_out","queue_draft"].includes(input.action||""))
   return Response.json({ok:false,error:"Invalid action"},{status:400});
  const rows=await creatorSelect<Contact>(db,"creator_outreach_contacts",
   "select=id,full_name,instagram_handle,email,phone,consent_status,outreach_status,opted_out_at&id=eq."+input.contactId+"&limit=1");
  const contact=rows[0];if(!contact)return Response.json({ok:false,error:"Contact not found"},{status:404});
  if(input.action==="record_consent"){
   const evidence=(input.evidenceReference||"").trim();
   if(evidence.length<15||evidence.length>500)return Response.json({ok:false,error:"Documented opt-in source and timestamp required"},{status:400});
   if(contact.opted_out_at||["declined","withdrawn"].includes(contact.consent_status))
    return Response.json({ok:false,error:"Opted-out contact must give new documented consent directly"},{status:409});
   const response=await fetch(db.url+"/rest/v1/creator_outreach_contacts?id=eq."+contact.id,{
    method:"PATCH",headers:dbHeaders(db.key),body:JSON.stringify({consent_status:"granted",consent_evidence_reference:evidence,consent_recorded_at:new Date().toISOString()}),
    cache:"no-store",signal:AbortSignal.timeout(8000)});
   if(!response.ok)return Response.json({ok:false,error:"Consent record not saved"},{status:503});
   return Response.json({ok:true,status:"granted"});
  }
  if(input.action==="opt_out"){
   const response=await fetch(db.url+"/rest/v1/creator_outreach_contacts?id=eq."+contact.id,{
    method:"PATCH",headers:dbHeaders(db.key),body:JSON.stringify({consent_status:"withdrawn",outreach_status:"opted_out",opted_out_at:new Date().toISOString()}),
    cache:"no-store",signal:AbortSignal.timeout(8000)});
   if(!response.ok)return Response.json({ok:false,error:"Opt-out unavailable"},{status:503});
   await fetch(db.url+"/rest/v1/creator_outreach_queue?contact_id=eq."+contact.id+"&status=in.(draft,approved)",{
     method:"PATCH",headers:dbHeaders(db.key),body:JSON.stringify({status:"cancelled"}),cache:"no-store",signal:AbortSignal.timeout(8000)}).catch(()=>{});
   return Response.json({ok:true,status:"withdrawn"});
  }
  if(contact.consent_status!=="granted"||contact.opted_out_at)
   return Response.json({ok:false,error:"Current explicit outreach consent required"},{status:409});
  if(!["email","whatsapp"].includes(input.channel||""))
   return Response.json({ok:false,error:"Choose a channel"},{status:400});
  if(input.channel==="email"&&!contact.email||input.channel==="whatsapp"&&!contact.phone)
   return Response.json({ok:false,error:"Verified contact channel missing"},{status:409});
  const response=await fetch(db.url+"/rest/v1/creator_outreach_queue?on_conflict=contact_id,channel,template_code",{
   method:"POST",headers:dbHeaders(db.key,{Prefer:"resolution=ignore-duplicates,return=minimal"}),
   body:JSON.stringify({contact_id:contact.id,channel:input.channel,template_code:"ttfm_creator_invitation_v1",status:"draft"}),
   cache:"no-store",signal:AbortSignal.timeout(8000)});
  if(!response.ok)return Response.json({ok:false,error:"Unable to queue safe message draft"},{status:503});
  return Response.json({ok:true,status:"draft",message:"Queued for manual template review only. Nothing was sent.",reviewedBy:user.id});
 }catch{return Response.json({ok:false,error:"Outreach operation unavailable"},{status:503});}
}
