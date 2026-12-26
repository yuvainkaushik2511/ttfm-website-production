import {creatorDb,creatorSelect,dbHeaders,verifiedCustomer} from "@/lib/creatorServer";
export const runtime="nodejs";
export const dynamic="force-dynamic";
type Creator={id:string;instagram_handle:string|null;status:string;public_display_consent:boolean;followers:number|null};
export async function POST(request:Request){
 const db=creatorDb(),token=process.env.META_BUSINESS_DISCOVERY_TOKEN,igId=process.env.META_IG_BUSINESS_USER_ID;
 if(!db||!token||!igId)return Response.json({ok:false,error:"Meta Business Discovery integration is not configured"},{status:503});
 const user=await verifiedCustomer(request,db);
 if(!user)return Response.json({ok:false,error:"Sign-in required"},{status:401});
 try{
  const staff=await creatorSelect<{role:string}>(db,"creator_staff_access","select=role&user_id=eq."+user.id+"&role=eq.admin&limit=1");
  if(!staff.length)return Response.json({ok:false,error:"Admin permissions required"},{status:403});
  const input=await request.json() as {creatorId?:string};
  if(!/^[0-9a-f-]{36}$/i.test(input.creatorId||""))return Response.json({ok:false},{status:400});
  const matches=await creatorSelect<Creator>(db,"creators_onboarding","select=id,instagram_handle,status,public_display_consent,followers&id=eq."+input.creatorId+"&limit=1");
  const creator=matches[0];
  if(!creator||!["approved","published"].includes(creator.status))return Response.json({ok:false,error:"Only approved creators may sync"},{status:409});
  const handle=(creator.instagram_handle||"").trim().replace(/^@/,"").toLowerCase();
  if(!/^[a-z0-9._]{1,30}$/.test(handle))return Response.json({ok:false,error:"Invalid Instagram profile"},{status:400});
  const fields=`business_discovery.username(${handle}){id,username,followers_count,media_count}`;
  const url=new URL(`https://graph.facebook.com/v26.0/${encodeURIComponent(igId)}`);
  url.searchParams.set("fields",fields);url.searchParams.set("access_token",token);
  const api=await fetch(url.toString(),{cache:"no-store",signal:AbortSignal.timeout(9500)});
  if(!api.ok)return Response.json({ok:false,error:"Meta API did not return supported professional account data"},{status:502});
  const payload=await api.json() as {business_discovery?:{id?:string;username?:string;followers_count?:number}};
  const social=payload.business_discovery;
  if(!social||social.username?.toLowerCase()!==handle||!Number.isSafeInteger(social.followers_count)||social.followers_count!<0)
   return Response.json({ok:false,error:"Unsupported account or invalid follower data"},{status:422});
  const observedAt=new Date().toISOString();
  const result=await fetch(db.url+"/rest/v1/creator_social_metrics?on_conflict=creator_id,platform",{
   method:"POST",headers:dbHeaders(db.key,{Prefer:"resolution=merge-duplicates,return=minimal"}),
   body:JSON.stringify({creator_id:creator.id,platform:"instagram",handle,connection_type:"public_professional",
    followers:social.followers_count,source:"meta_api",observed_at:observedAt,next_sync_at:new Date(Date.now()+86400000).toISOString(),last_sync_error:null}),
   cache:"no-store",signal:AbortSignal.timeout(8000)
  });
  if(!result.ok)return Response.json({ok:false,error:"Metric snapshot could not be saved"},{status:503});
  const updated=await fetch(db.url+"/rest/v1/creators_onboarding?id=eq."+creator.id,{
   method:"PATCH",headers:dbHeaders(db.key),body:JSON.stringify({followers:social.followers_count}),
   cache:"no-store",signal:AbortSignal.timeout(8000)
  });
  if(!updated.ok)return Response.json({ok:false,error:"Metric snapshot saved; public count reconciliation needed"},{status:503});
  return Response.json({ok:true,followers:social.followers_count,source:"meta_api",observedAt});
 }catch{return Response.json({ok:false,error:"Instagram synchronization currently unavailable"},{status:503});}
}
