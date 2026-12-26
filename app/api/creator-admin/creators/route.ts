import {creatorDb,creatorSelect,dbHeaders,verifiedCustomer} from "@/lib/creatorServer";
export const runtime="nodejs";
type Creator={id:string;status:string;public_display_consent:boolean;public_slug:string|null;profile_completeness:number;approved_at:string|null;profile_photo_url:string|null};
export async function POST(request:Request){
 const db=creatorDb();
 if(!db)return Response.json({ok:false,error:"Database not connected"},{status:503});
 const user=await verifiedCustomer(request,db);
 if(!user)return Response.json({ok:false,error:"Authentication required"},{status:401});
 try{
  const staff=await creatorSelect<{role:string}>(db,"creator_staff_access",`select=role&user_id=eq.${user.id}&role=eq.admin&limit=1`);
  if(!staff.length)return Response.json({ok:false,error:"Admin permission required"},{status:403});
  let action:{creatorId?:string;operation?:string;slug?:string};
  try{action=await request.json()}catch{return Response.json({ok:false},{status:400});}
  if(!/^[0-9a-f-]{36}$/i.test(action.creatorId||"")||!["approve","publish","decline"].includes(action.operation||""))
   return Response.json({ok:false,error:"Invalid moderation action"},{status:400});
  const creatorId=action.creatorId!;
  const found=await creatorSelect<Creator>(db,"creators_onboarding",
   "select=id,status,public_display_consent,public_slug,profile_completeness,approved_at,profile_photo_url&id=eq."+creatorId+"&limit=1");
  const creator=found[0];
  if(!creator)return Response.json({ok:false,error:"Creator not found"},{status:404});
  let patch:Record<string,unknown>;
  if(action.operation==="approve"){
   if(!["pending_approval","qualified","needs_human"].includes(creator.status))return Response.json({ok:false,error:"Creator requires completed vetting"},{status:409});
   patch={status:"approved",approved_by:user.id,approved_at:new Date().toISOString()};
  }else if(action.operation==="publish"){
   if(creator.status!=="approved"||!creator.public_display_consent||!creator.approved_at||creator.profile_completeness<70)
    return Response.json({ok:false,error:"Approval, consent and 70% complete profile required"},{status:409});
   const verification=await creatorSelect<{status:string}>(db,"creator_verification_checks",
    "select=status&creator_id=eq."+creatorId+"&check_type=eq.account_ownership&status=eq.passed&limit=1");
   if(!verification.length)return Response.json({ok:false,error:"Account ownership verification is required"},{status:409});
   const slug=action.slug?.trim().toLowerCase();
   if(!creator.public_slug&&!slug)return Response.json({ok:false,error:"Profile slug required"},{status:400});
   if(slug&&!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))return Response.json({ok:false,error:"Invalid profile slug"},{status:400});
   patch={status:"published",published_at:new Date().toISOString(),...(slug?{public_slug:slug}:{})};
  }else{
   if(creator.status==="published")return Response.json({ok:false,error:"Unpublish through audited review first"},{status:409});
   if(!["new","invited","engaged","collecting_profile","awaiting_sample","qualified","needs_human","pending_approval","approved"].includes(creator.status))return Response.json({ok:false,error:"Creator cannot be declined from this state"},{status:409});
   patch={status:"declined"};
  }
  const update=await fetch(db.url+"/rest/v1/creators_onboarding?id=eq."+creatorId+"&status=eq."+encodeURIComponent(creator.status),{
   method:"PATCH",headers:dbHeaders(db.key,{Prefer:"return=representation"}),body:JSON.stringify(patch),
   cache:"no-store",signal:AbortSignal.timeout(10000)
  });
  if(!update.ok)return Response.json({ok:false,error:"Could not complete moderation"},{status:503});
  const rows=await update.json() as Array<{id:string;status:string}>;
  if(!rows.length)return Response.json({ok:false,error:"Creator record changed; reload"},{status:409});
  return Response.json({ok:true,creatorId, status:rows[0].status});
 }catch{return Response.json({ok:false,error:"Moderation service unavailable"},{status:503});}
}
