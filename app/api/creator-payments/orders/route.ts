import {creatorDb,creatorSelect,dbHeaders,verifiedCustomer} from "@/lib/creatorServer";
export const runtime="nodejs";
export const dynamic="force-dynamic";
type Booking={id:string;customer_id:string;status:string;payment_status:string;amount_inr:number;payment_order_id:string|null};
export async function POST(request:Request){
 const db=creatorDb(),keyId=process.env.RAZORPAY_KEY_ID,keySecret=process.env.RAZORPAY_KEY_SECRET;
 if(!db||!keyId||!keySecret||!process.env.RAZORPAY_WEBHOOK_SECRET)return Response.json({ok:false,error:"Verified payments not configured"},{status:503});
 const customer=await verifiedCustomer(request,db);
 if(!customer)return Response.json({ok:false,error:"Login required"},{status:401});
 let body:{bookingId?:string};
 try{body=await request.json()}catch{return Response.json({ok:false},{status:400});}
 const id=body?.bookingId||"";
 if(!/^[0-9a-f-]{36}$/i.test(id))return Response.json({ok:false,error:"Invalid booking"},{status:400});
 try{
  const matches=await creatorSelect<Booking>(db,"creator_bookings",
   "select=id,customer_id,status,payment_status,amount_inr,payment_order_id&id=eq."+encodeURIComponent(id)+"&customer_id=eq."+customer.id+"&limit=1");
  const booking=matches[0];
  if(!booking)return Response.json({ok:false,error:"Not found"},{status:404});
  if(booking.status!=="awaiting_payment"||!["unpaid","pending"].includes(booking.payment_status))return Response.json({ok:false,error:"Booking needs an approved quote"},{status:409});
  if(!Number.isSafeInteger(booking.amount_inr)||booking.amount_inr<=0||booking.amount_inr>100000000)return Response.json({ok:false,error:"Invalid approved amount"},{status:409});
  const amount=booking.amount_inr*100;
  if(booking.payment_order_id)return Response.json({ok:true,keyId,orderId:booking.payment_order_id,amount,currency:"INR",reused:true});
  const auth="Basic "+Buffer.from(keyId+":"+keySecret).toString("base64");
  const response=await fetch("https://api.razorpay.com/v1/orders",{
   method:"POST",headers:{Authorization:auth,"content-type":"application/json"},
   body:JSON.stringify({amount,currency:"INR",receipt:"ttfm_"+booking.id.slice(0,28),notes:{booking_id:booking.id}}),
   cache:"no-store",signal:AbortSignal.timeout(10000)
  });
  if(!response.ok)return Response.json({ok:false,error:"Payment provider unavailable"},{status:502});
  const order=await response.json() as {id?:string;amount?:number;currency?:string};
  if(!order.id||order.amount!==amount||order.currency!=="INR")return Response.json({ok:false,error:"Invalid payment order"},{status:502});
  const stored=await fetch(db.url+"/rest/v1/creator_bookings?id=eq."+id+"&customer_id=eq."+customer.id+"&payment_order_id=is.null&status=eq.awaiting_payment",{
   method:"PATCH",headers:dbHeaders(db.key,{Prefer:"return=representation"}),
   body:JSON.stringify({payment_order_id:order.id,payment_status:"pending"}),
   cache:"no-store",signal:AbortSignal.timeout(8000)
  });
  if(!stored.ok)return Response.json({ok:false,error:"Order was not saved; do not pay"},{status:503});
  const rows=await stored.json() as Array<{id:string}>;
  if(rows.length!==1)return Response.json({ok:false,error:"Concurrent order detected; retry safely"},{status:409});
  return Response.json({ok:true,keyId,orderId:order.id,amount,currency:"INR"});
 }catch{
  return Response.json({ok:false,error:"Payment initiation temporarily unavailable"},{status:503});
 }
}
