import {creatorDb,creatorSelect,dbHeaders,verifiedCustomer} from "@/lib/creatorServer";
export const runtime="nodejs";
export async function POST(request:Request){
 const db=creatorDb();
 if(!db)return Response.json({ok:false,error:"Admin database unavailable"},{status:503});
 const user=await verifiedCustomer(request,db);
 if(!user)return Response.json({ok:false,error:"Sign-in required"},{status:401});
 try{
  const roles=await creatorSelect<{role:string}>(db,"creator_staff_access",
   "select=role&user_id=eq."+user.id+"&role=eq.admin&limit=1");
  if(!roles.length)return Response.json({ok:false,error:"Admin access required"},{status:403});
  let body:{bookingId?:string;amountInr?:number};
  try{body=await request.json()}catch{return Response.json({ok:false},{status:400});}
  if(!/^[0-9a-f-]{36}$/i.test(body.bookingId||"")||!Number.isSafeInteger(body.amountInr)||body.amountInr!<1||body.amountInr!>100000000)return Response.json({ok:false,error:"Invalid request"},{status:400});
  const id=body.bookingId!;
  const bookings=await creatorSelect<{id:string;status:string;payment_status:string}>(db,"creator_bookings",
   "select=id,status,payment_status&id=eq."+id+"&limit=1");
  if(bookings[0]?.status!=="requested"||bookings[0]?.payment_status!=="unpaid")return Response.json({ok:false,error:"Only new unpaid requests can be quoted"},{status:409});
  const response=await fetch(db.url+"/rest/v1/creator_bookings?id=eq."+id+"&status=eq.requested&payment_status=eq.unpaid",{
    method:"PATCH",headers:dbHeaders(db.key,{Prefer:"return=representation"}),
    body:JSON.stringify({amount_inr:body.amountInr,status:"awaiting_payment"}),
    cache:"no-store",signal:AbortSignal.timeout(10000)
  });
  if(!response.ok)return Response.json({ok:false,error:"Quote could not be stored"},{status:503});
  const updated=await response.json() as Array<{id:string}>;
  if(!updated.length)return Response.json({ok:false,error:"Concurrent update"},{status:409});
  const event=await fetch(db.url+"/rest/v1/creator_booking_events",{
   method:"POST",headers:dbHeaders(db.key),
   body:JSON.stringify({booking_id:id,event_type:"approved_quote",actor_id:user.id,metadata:{amount_inr:body.amountInr}}),
   cache:"no-store",signal:AbortSignal.timeout(8000)
  });
  if(!event.ok)console.error("[Creators] quote audit event failed",event.status);
  return Response.json({ok:true,id,status:"awaiting_payment",amountInr:body.amountInr});
 }catch{return Response.json({ok:false,error:"Admin operation unavailable"},{status:503});}
}
