import {creatorDb,creatorSelect,dbHeaders,verifiedCustomer} from "@/lib/creatorServer";
export const runtime="nodejs";
export const dynamic="force-dynamic";
type Booking={id:string;creator_id:string;customer_id:string;status:string;payment_status:string};
type Creator={id:string;owner_user_id:string|null};
export async function POST(request:Request){
 const db=creatorDb();
 if(!db)return Response.json({ok:false,error:"Database not connected"},{status:503});
 const user=await verifiedCustomer(request,db);
 if(!user)return Response.json({ok:false,error:"Sign in required"},{status:401});
 let payload:{bookingId?:string;action?:string};
 try{payload=await request.json()}catch{return Response.json({ok:false},{status:400});}
 const bookingId=payload.bookingId||"";
 if(!/^[0-9a-f-]{36}$/i.test(bookingId)||!["start","deliver","complete"].includes(payload.action||""))
  return Response.json({ok:false,error:"Invalid fulfillment request"},{status:400});
 try{
  const rows=await creatorSelect<Booking>(db,"creator_bookings",
   "select=id,creator_id,customer_id,status,payment_status&id=eq."+bookingId+"&limit=1");
  const booking=rows[0];
  if(!booking)return Response.json({ok:false,error:"Not found"},{status:404});
  const owners=await creatorSelect<Creator>(db,"creators_onboarding",
   "select=id,owner_user_id&id=eq."+booking.creator_id+"&limit=1");
  const creatorOwner=owners[0]?.owner_user_id===user.id;
  const customer=booking.customer_id===user.id;
  const action=payload.action;
  const transition=action==="start"?["paid","in_progress"]:action==="deliver"?["in_progress","delivered"]:["delivered","completed"];
  if(booking.payment_status!=="paid"||booking.status!==transition[0])
   return Response.json({ok:false,error:"Booking is not in a valid state for this action"},{status:409});
  if(action==="complete"?!customer:!creatorOwner)
   return Response.json({ok:false,error:"Only the authorized booking participant can perform this action"},{status:403});
  const patch:Record<string,unknown>={status:transition[1]};
  if(action==="deliver")patch.delivered_at=new Date().toISOString();
  if(action==="complete")patch.completed_at=new Date().toISOString();
  const update=await fetch(db.url+"/rest/v1/creator_bookings?id=eq."+bookingId+"&status=eq."+transition[0]+"&payment_status=eq.paid",{
   method:"PATCH",headers:dbHeaders(db.key,{Prefer:"return=representation"}),body:JSON.stringify(patch),
   cache:"no-store",signal:AbortSignal.timeout(9000)
  });
  if(!update.ok)return Response.json({ok:false,error:"Cannot update booking"},{status:503});
  const result=await update.json() as Array<{id:string}>;
  if(!result.length)return Response.json({ok:false,error:"Booking changed; reload"},{status:409});
  const audit=await fetch(db.url+"/rest/v1/creator_booking_events",{
   method:"POST",headers:dbHeaders(db.key),body:JSON.stringify({booking_id:bookingId,event_type:action,actor_id:user.id}),
   cache:"no-store",signal:AbortSignal.timeout(7000)
  });
  if(!audit.ok)console.error("[Creators] fulfillment audit missing",audit.status);
  return Response.json({ok:true,status:transition[1]});
 }catch{return Response.json({ok:false,error:"Fulfillment temporarily unavailable"},{status:503});}
}
