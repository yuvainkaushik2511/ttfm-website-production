import {createHmac,timingSafeEqual} from "node:crypto";
import {creatorDb,dbHeaders,creatorSelect} from "@/lib/creatorServer";
export const runtime="nodejs";
export const dynamic="force-dynamic";
function signatureValid(raw:string,supplied:string,secret:string){
  if(!/^[a-f0-9]{64}$/i.test(supplied))return false;
  const expected=Buffer.from(createHmac("sha256",secret).update(raw).digest("hex"),"hex");
  const received=Buffer.from(supplied,"hex");
  return expected.length===received.length&&timingSafeEqual(expected,received);
}
type Payment={id:string;order_id:string;amount:number;currency:string;status:string};
type Booking={id:string;payment_order_id:string;amount_inr:number;payment_status:string;status:string};
export async function POST(request:Request){
 const db=creatorDb();
 const secret=process.env.RAZORPAY_WEBHOOK_SECRET;
 const keyId=process.env.RAZORPAY_KEY_ID;
 const keySecret=process.env.RAZORPAY_KEY_SECRET;
 if(!db||!secret||!keyId||!keySecret)return Response.json({ok:false,error:"Payment processing unavailable"},{status:503});
 if(Number(request.headers.get("content-length")||0)>200000)return Response.json({ok:false},{status:413});
 const raw=await request.text();
 if(raw.length>200000)return Response.json({ok:false},{status:413});
 if(!signatureValid(raw,request.headers.get("x-razorpay-signature")||"",secret))return Response.json({ok:false},{status:401});
 let event:{event?:string;payload?:{payment?:{entity?:Partial<Payment>}}};
 try{event=JSON.parse(raw)}catch{return Response.json({ok:false},{status:400});}
 if(event.event!=="payment.captured")return Response.json({ok:true,ignored:true});
 const claimed=event.payload?.payment?.entity;
 if(!claimed?.id||!claimed.order_id)return Response.json({ok:false},{status:400});
 try{
  const paymentsResponse=await fetch("https://api.razorpay.com/v1/payments/"+encodeURIComponent(claimed.id),{
   headers:{Authorization:"Basic "+Buffer.from(keyId+":"+keySecret).toString("base64")},
   cache:"no-store",signal:AbortSignal.timeout(10000)
  });
  if(!paymentsResponse.ok)return Response.json({ok:false,error:"Cannot verify payment"},{status:502});
  const payment=await paymentsResponse.json() as Payment;
  if(payment.id!==claimed.id||payment.order_id!==claimed.order_id||payment.currency!=="INR"||payment.status!=="captured")return Response.json({ok:false},{status:422});
  const matches=await creatorSelect<Booking>(db,"creator_bookings",
   "select=id,payment_order_id,amount_inr,payment_status,status&payment_order_id=eq."+encodeURIComponent(payment.order_id)+"&limit=1");
  const booking=matches[0];
  if(!booking)return Response.json({ok:false,error:"Unknown order"},{status:404});
  if(!Number.isSafeInteger(booking.amount_inr)||booking.amount_inr<=0||payment.amount!==booking.amount_inr*100)return Response.json({ok:false,error:"Amount mismatch"},{status:422});
  if(booking.payment_status==="paid")return Response.json({ok:true,duplicate:true});
  if(booking.payment_status!=="pending"||booking.status!=="awaiting_payment")return Response.json({ok:false,error:"Order not payable"},{status:409});
  const updated=await fetch(db.url+"/rest/v1/creator_bookings?id=eq."+encodeURIComponent(booking.id)+"&payment_status=eq.pending&status=eq.awaiting_payment",{
   method:"PATCH",headers:dbHeaders(db.key,{Prefer:"return=representation"}),
   body:JSON.stringify({payment_status:"paid",status:"paid",payment_id:payment.id}),
   cache:"no-store",signal:AbortSignal.timeout(10000)
  });
  if(!updated.ok)return Response.json({ok:false,error:"Database update unavailable"},{status:503});
  const rows=await updated.json() as Array<{id:string}>;
  return rows.length?Response.json({ok:true}):Response.json({ok:false,error:"Concurrent update"},{status:409});
 }catch{return Response.json({ok:false,error:"Temporary processing error"},{status:503});}
}
