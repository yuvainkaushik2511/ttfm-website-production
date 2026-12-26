import {randomBytes,createHash} from "node:crypto";
import {creatorDb,creatorSelect,dbHeaders,verifiedCustomer} from "@/lib/creatorServer";
export const runtime="nodejs";
export const dynamic="force-dynamic";
type Claim={id:string;status:string;created_at:string};
function normalizeHandle(raw:unknown){
 if(typeof raw!=="string")return null;
 const name=raw.trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i,"").replace(/^@/,"").replace(/\/?(?:\?.*)?$/,"").toLowerCase();
 return /^[a-z0-9._]{1,30}$/.test(name)?name:null;
}
function digest(code:string){return createHash("sha256").update(code).digest("hex");}
export async function POST(request:Request){
 const db=creatorDb();
 if(!db)return Response.json({ok:false,error:"Secure verification is not yet configured."},{status:503});
 const user=await verifiedCustomer(request,db);
 if(!user)return Response.json({ok:false,error:"Please sign in to your creator account first."},{status:401});
 let body:{handle?:string;method?:string;creatorId?:string;contactEmail?:string};
 try{body=await request.json()}catch{return Response.json({ok:false,error:"Invalid request."},{status:400});}
 const handle=normalizeHandle(body.handle);
 const method=body.method;
 if(!handle||!["instagram_dm","instagram_bio","business_email","manager"].includes(method||""))
  return Response.json({ok:false,error:"Select a valid verification method and Instagram account."},{status:400});
 if(body.creatorId&&!/^[0-9a-f-]{36}$/i.test(body.creatorId))
  return Response.json({ok:false,error:"Invalid creator profile."},{status:400});
 if(["business_email","manager"].includes(method||"")&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.contactEmail||""))
  return Response.json({ok:false,error:"A professional contact email is required."},{status:400});
 try{
  const prior=await creatorSelect<Claim>(db,"creator_claim_requests","select=id,status,created_at&applicant_user_id=eq."+user.id+"&created_at=gte."+encodeURIComponent(new Date(Date.now()-86400000).toISOString())+"&limit=6");
  if(prior.length>=5)return Response.json({ok:false,error:"Daily verification limit reached. Try again tomorrow."},{status:429});
  if(body.creatorId){
   const creators=await creatorSelect<{id:string;instagram_handle:string|null;owner_user_id:string|null}>(db,"creators_onboarding","select=id,instagram_handle,owner_user_id&id=eq."+body.creatorId+"&limit=1");
   if(!creators.length||normalizeHandle(creators[0].instagram_handle)!==handle||creators[0].owner_user_id&&creators[0].owner_user_id!==user.id)
    return Response.json({ok:false,error:"That profile cannot be claimed automatically. Contact TTFM support."},{status:409});
  }
  let targetCreatorId=body.creatorId||null;
  if(!targetCreatorId){
   const found=await creatorSelect<{id:string;instagram_handle:string|null;owner_user_id:string|null}>(db,"creators_onboarding",
    "select=id,instagram_handle,owner_user_id&instagram_handle=ilike."+encodeURIComponent("*"+handle)+"&limit=100");
   const matches=found.filter(row=>normalizeHandle(row.instagram_handle)===handle);
   if(matches.length>1)return Response.json({ok:false,error:"Multiple matching profiles require manual ownership review."},{status:409});
   if(matches.length===1){
    if(matches[0].owner_user_id&&matches[0].owner_user_id!==user.id)
     return Response.json({ok:false,error:"Account already claimed. Please contact talent support."},{status:409});
    targetCreatorId=matches[0].id;
   }
  }
  const code="TTFM-"+randomBytes(5).toString("hex").toUpperCase();
  const expiresAt=new Date(Date.now()+30*60000).toISOString();
  const rowsResponse=await fetch(db.url+"/rest/v1/creator_claim_requests",{
   method:"POST",headers:dbHeaders(db.key,{Prefer:"return=representation"}),
   body:JSON.stringify({applicant_user_id:user.id,creator_id:targetCreatorId,instagram_handle:handle,method,
    contact_email:body.contactEmail?.trim().toLowerCase()||null,code_hash:digest(code),expires_at:expiresAt}),
   cache:"no-store",signal:AbortSignal.timeout(8000)
  });
  if(!rowsResponse.ok)return Response.json({ok:false,error:"Unable to issue verification. Please retry."},{status:503});
  const rows=await rowsResponse.json() as Array<{id:string}>;
  return Response.json({ok:true,claimId:rows[0]?.id,code,handle,method,expiresAt,manualReviewRequired:true});
 }catch{return Response.json({ok:false,error:"Verification temporarily unavailable."},{status:503});}
}
export async function PATCH(request:Request){
 const db=creatorDb();
 if(!db)return Response.json({ok:false,error:"Verification unavailable."},{status:503});
 const user=await verifiedCustomer(request,db);
 if(!user)return Response.json({ok:false,error:"Sign in required."},{status:401});
 let body:{claimId?:string};
 try{body=await request.json()}catch{return Response.json({ok:false},{status:400});}
 if(!/^[0-9a-f-]{36}$/i.test(body.claimId||""))return Response.json({ok:false},{status:400});
 try{
  const claims=await creatorSelect<{id:string;status:string;expires_at:string}>(db,"creator_claim_requests","select=id,status,expires_at&id=eq."+body.claimId+"&applicant_user_id=eq."+user.id+"&limit=1");
  const claim=claims[0];
  if(!claim)return Response.json({ok:false,error:"Claim not found."},{status:404});
  if(claim.status!=="issued"||new Date(claim.expires_at).getTime()<Date.now())
   return Response.json({ok:false,error:"Code expired or previously submitted."},{status:409});
  const updated=await fetch(db.url+"/rest/v1/creator_claim_requests?id=eq."+claim.id+"&status=eq.issued",{
   method:"PATCH",headers:dbHeaders(db.key,{Prefer:"return=representation"}),body:JSON.stringify({status:"submitted",submitted_at:new Date().toISOString()}),
   cache:"no-store",signal:AbortSignal.timeout(8000)
  });
  if(!updated.ok)return Response.json({ok:false,error:"Submission unavailable."},{status:503});
  return Response.json({ok:true,status:"submitted",message:"Submitted for independent review. Sending a code does not automatically verify account ownership."});
 }catch{return Response.json({ok:false,error:"Review temporarily unavailable."},{status:503});}
}

export async function GET(request:Request){
 const db=creatorDb();
 if(!db)return Response.json({ok:false,error:"Secure verification not configured"},{status:503});
 const user=await verifiedCustomer(request,db);
 if(!user)return Response.json({ok:false,error:"Sign in required"},{status:401});
 try{
  const claims=await creatorSelect<{id:string;instagram_handle:string;method:string;status:string;created_at:string;expires_at:string}>(db,
   "creator_claim_requests","select=id,instagram_handle,method,status,created_at,expires_at&applicant_user_id=eq."+user.id+"&order=created_at.desc&limit=10");
  return Response.json({ok:true,claims},{headers:{"cache-control":"no-store"}});
 }catch{return Response.json({ok:false,error:"Verification history is not ready"},{status:503});}
}
