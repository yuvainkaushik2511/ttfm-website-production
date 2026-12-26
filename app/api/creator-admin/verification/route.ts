import {createHash,timingSafeEqual} from "node:crypto";
import {creatorDb,creatorSelect,dbHeaders,verifiedCustomer} from "@/lib/creatorServer";
export const runtime="nodejs";
type Claim={id:string;applicant_user_id:string;creator_id:string|null;instagram_handle:string;method:string;code_hash:string;expires_at:string;status:string};
function match(code:string,hash:string){
 const computed=Buffer.from(createHash("sha256").update(code).digest("hex"),"hex");
 const expected=/^[a-f0-9]{64}$/i.test(hash)?Buffer.from(hash,"hex"):Buffer.alloc(0);
 return computed.length===expected.length&&timingSafeEqual(computed,expected);
}
export async function POST(request:Request){
 const db=creatorDb();
 if(!db)return Response.json({ok:false,error:"Admin DB unavailable"},{status:503});
 const admin=await verifiedCustomer(request,db);
 if(!admin)return Response.json({ok:false,error:"Sign in required"},{status:401});
 try{
  const staff=await creatorSelect<{role:string}>(db,"creator_staff_access","select=role&user_id=eq."+admin.id+"&role=eq.admin&limit=1");
  if(!staff.length)return Response.json({ok:false,error:"Admin role required"},{status:403});
  let input:{claimId?:string;decision?:string;code?:string;senderHandle?:string;evidenceReference?:string;independentContactConfirmed?:boolean};
  try{input=await request.json()}catch{return Response.json({ok:false},{status:400});}
  if(!/^[0-9a-f-]{36}$/i.test(input.claimId||"")||!["verify","reject"].includes(input.decision||""))
   return Response.json({ok:false,error:"Invalid verification request"},{status:400});
  const rows=await creatorSelect<Claim>(db,"creator_claim_requests",
   "select=id,applicant_user_id,creator_id,instagram_handle,method,code_hash,expires_at,status&id=eq."+input.claimId+"&limit=1");
  const claim=rows[0];
  if(!claim||claim.status!=="submitted")return Response.json({ok:false,error:"Claim not awaiting review"},{status:409});
  if(input.decision==="verify"){
   const evidence=(input.evidenceReference||"").trim();
   if(evidence.length<12||evidence.length>500||!input.independentContactConfirmed)
    return Response.json({ok:false,error:"Independent verification and documented evidence required"},{status:400});
   if(Date.now()>new Date(claim.expires_at).getTime())
    return Response.json({ok:false,error:"Expired code; creator must request a new verification"},{status:409});
   if(!match(input.code||"",claim.code_hash))return Response.json({ok:false,error:"Verification code mismatch"},{status:422});
   if(["instagram_dm","instagram_bio"].includes(claim.method)){
    if((input.senderHandle||"").trim().replace(/^@/,"").toLowerCase()!==claim.instagram_handle)
     return Response.json({ok:false,error:"Independent sender/profile mismatch"},{status:422});
   }
  }
  const verified=input.decision==="verify";
  const result=await fetch(db.url+"/rest/v1/creator_claim_requests?id=eq."+claim.id+"&status=eq.submitted",{
   method:"PATCH",headers:dbHeaders(db.key,{Prefer:"return=representation"}),
   body:JSON.stringify({status:verified?"verified":"rejected",verified_by:admin.id,
    verified_at:verified?new Date().toISOString():null,
    verified_sender_handle:verified?(input.senderHandle||"").trim().replace(/^@/,"").toLowerCase():null,
    evidence_reference:(input.evidenceReference||"").slice(0,500)||null}),
   cache:"no-store",signal:AbortSignal.timeout(8000)
  });
  if(!result.ok)return Response.json({ok:false,error:"Unable to persist verification"},{status:503});
  const updated=await result.json() as Array<{id:string}>;
  if(!updated.length)return Response.json({ok:false,error:"Concurrent review; reload"},{status:409});
  // Account control and representation are deliberately distinct checks.
  if(verified&&claim.creator_id){
   const ownership=["instagram_dm","instagram_bio"].includes(claim.method);
   const record=await fetch(db.url+"/rest/v1/creator_verification_checks",{
    method:"POST",headers:dbHeaders(db.key),
    body:JSON.stringify({creator_id:claim.creator_id,check_type:ownership?"account_ownership":"management_authority",
      status:"passed",reviewed_by:admin.id,reviewed_at:new Date().toISOString(),evidence_path:input.evidenceReference}),
    cache:"no-store",signal:AbortSignal.timeout(8000)
   });
   if(!record.ok)return Response.json({ok:false,error:"Claim verified but verification record needs reconciliation"},{status:503});
   if(ownership){
    const linked=await fetch(db.url+"/rest/v1/creators_onboarding?id=eq."+claim.creator_id+"&owner_user_id=is.null",{
      method:"PATCH",headers:dbHeaders(db.key),body:JSON.stringify({owner_user_id:claim.applicant_user_id}),
      cache:"no-store",signal:AbortSignal.timeout(8000)
    });
    if(!linked.ok)return Response.json({ok:false,error:"Claim verified; account link requires manual review"},{status:503});
   }
  }
  return Response.json({ok:true,status:verified?"verified":"rejected",method:claim.method});
 }catch{return Response.json({ok:false,error:"Verification service unavailable"},{status:503});}
}
