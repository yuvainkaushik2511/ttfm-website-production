"use client";
import {useState} from "react";
import type {SupabaseClient} from "@supabase/supabase-js";
type RazorpayCheckout=new (options:Record<string,unknown>)=>{open:()=>void};
declare global {interface Window {Razorpay?:RazorpayCheckout}}
async function checkoutReady(){
 if(window.Razorpay)return;
 await new Promise<void>((resolve,reject)=>{
  const existing=document.querySelector('script[data-ttfm-razorpay]');
  if(existing){existing.addEventListener("load",()=>resolve(),{once:true});existing.addEventListener("error",()=>reject(new Error("Checkout could not load")),{once:true});return;}
  const script=document.createElement("script");script.src="https://checkout.razorpay.com/v1/checkout.js";script.async=true;script.dataset.ttfmRazorpay="true";
  script.onload=()=>resolve();script.onerror=()=>reject(new Error("Checkout could not load"));document.body.appendChild(script);
 });
}
export default function PayApprovedBooking({client,bookingId}:{client:SupabaseClient;bookingId:string}){
 const [busy,setBusy]=useState(false),[message,setMessage]=useState("");
 async function start(){
  setBusy(true);setMessage("");
  try{
   const {data:{session}}=await client.auth.getSession();
   if(!session?.access_token)throw new Error("Sign in again to pay.");
   const res=await fetch("/api/creator-payments/orders",{method:"POST",headers:{"content-type":"application/json",Authorization:"Bearer "+session.access_token},body:JSON.stringify({bookingId})});
   const order=await res.json() as {ok?:boolean;error?:string;keyId?:string;orderId?:string;amount?:number;currency?:string};
   if(!res.ok||!order.ok||!order.keyId||!order.orderId||!order.amount)throw new Error(order.error||"Cannot create payment order.");
   await checkoutReady();
   if(!window.Razorpay)throw new Error("Checkout unavailable.");
   const checkout=new window.Razorpay({
    key:order.keyId,order_id:order.orderId,amount:order.amount,currency:order.currency,name:"TTFM Creators",
    description:"Approved creator booking",
    handler:()=>setMessage("Payment submitted. Awaiting server-side verification. Refresh your bookings to check confirmed status."),
    modal:{ondismiss:()=>setMessage("Checkout closed. Booking remains unpaid unless a payment was actually captured.")}
   });
   checkout.open();
  }catch(error){setMessage(error instanceof Error?error.message:"Checkout unavailable");}
  finally{setBusy(false);}
 }
 return <span><button type="button" disabled={busy} onClick={start} className="mt-3 rounded-lg bg-paper px-4 py-2 text-xs font-semibold text-ink disabled:opacity-50">{busy?"Loading checkout…":"Pay approved quote"}</button>{message&&<p role="status" className="mt-2 text-xs leading-5 text-amber-200">{message}</p>}</span>;
}
