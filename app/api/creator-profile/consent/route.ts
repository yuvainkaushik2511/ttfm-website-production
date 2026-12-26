import {creatorDb,creatorSelect,dbHeaders,verifiedCustomer} from "@/lib/creatorServer";
export const runtime="nodejs";
type Creator={id:string;owner_user_id:string|null;status:string;public_display_consent:boolean};
export async function POST(request:Request){
 const db=creatorDb();
 if(!db)return Response.json({ok:false,error:"Profile database unavailable"},{status:503});
 const user=await verifiedCustomer(request,db);
 if(!user)return Response.json({ok:false,error:"Sign in required"},{status:401});
 let input:{creatorId?:string;allowPublicProfile?:boolean;confirmRights?:boolean};
 try{input=await request.json()}catch{return Response.json({ok:false},{status:400});}
 if(!/^[0-9a-f-]{36}$/i.test(input.creatorId||"")||typeof input.allowPublicProfile!=="boolean"||input.allowPublicProfile&&!input.confirmRights)
  return Response.json({ok:false,error:"Explicit listing permission and rights confirmation required"},{status:400});
 try{
  const rows=await creatorSelect<Creator>(db,"creators_onboarding",
   "select=id,owner_user_id,status,public_display_consent&id=eq."+input.creatorId+"&owner_user_id=eq."+user.id+"&limit=1");
  const creator=rows[0];
  if(!creator)return Response.json({ok:false,error:"Verified profile ownership required"},{status:403});
  const checks=await creatorSelect<{status:string}>(db,"creator_verification_checks",
   "select=status&creator_id=eq."+creator.id+"&check_type=eq.account_ownership&status=eq.passed&limit=1");
  if(!checks.length)return Response.json({ok:false,error:"Account ownership must be independently verified first"},{status:409});
  const withdrawing=!input.allowPublicProfile;
  const patch:Record<string,unknown>={
   public_display_consent:input.allowPublicProfile,
   public_display_consent_at:input.allowPublicProfile?new Date().toISOString():null,
  };
  // Make withdrawal effective immediately: public marketplace only selects 'published'.
  if(withdrawing&&creator.status==="published")patch.status="approved";
  const response=await fetch(db.url+"/rest/v1/creators_onboarding?id=eq."+creator.id+"&owner_user_id=eq."+user.id,{
   method:"PATCH",headers:dbHeaders(db.key,{Prefer:"return=representation"}),body:JSON.stringify(patch),
   cache:"no-store",signal:AbortSignal.timeout(8000)
  });
  if(!response.ok)return Response.json({ok:false,error:"Consent update failed"},{status:503});
  const changed=await response.json() as Array<{id:string}>;
  if(!changed.length)return Response.json({ok:false,error:"Profile changed; retry"},{status:409});
  return Response.json({ok:true,publicDisplayConsent:input.allowPublicProfile,profileStatus:patch.status||creator.status,
   message:withdrawing?"Public profile removed from discovery.":"Consent saved; publishing still requires staff approval."});
 }catch{return Response.json({ok:false,error:"Consent service not configured"},{status:503});}
}
