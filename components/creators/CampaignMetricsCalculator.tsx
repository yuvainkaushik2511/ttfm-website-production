"use client";
import {useMemo,useState} from "react";
const fields = [
  ["spend", "Total campaign spend (₹)"],["impressions","Impressions"],["reach","Unique reach"],["engagements","Engagements"],["clicks","Tracked clicks"],["leads","Qualified leads"],["orders","Attributed orders"],["revenue","Attributed revenue (₹)"],
] as const;
type Key=typeof fields[number][0];
type Data=Record<Key,number>;
const initial:Data={spend:50000,impressions:100000,reach:65000,engagements:5000,clicks:1200,leads:80,orders:20,revenue:75000};
const calc=(a:number,b:number)=>b>0?a/b:null;
const fmt=(v:number|null,percentage=false)=>v==null?"—":percentage?(v*100).toFixed(2)+"%":new Intl.NumberFormat("en-IN",{maximumFractionDigits:2}).format(v);
export default function CampaignMetricsCalculator(){
  const [data,setData]=useState<Data>(initial);
  const metrics=useMemo(()=>[
    ["Engagement rate (by reach)",calc(data.engagements,data.reach),true],
    ["Click-through rate (impressions)",calc(data.clicks,data.impressions),true],
    ["Lead conversion from clicks",calc(data.leads,data.clicks),true],
    ["Order conversion from clicks",calc(data.orders,data.clicks),true],
    ["Cost per 1,000 impressions",calc(data.spend*1000,data.impressions),false],
    ["Cost per lead",calc(data.spend,data.leads),false],
    ["Cost per attributed order",calc(data.spend,data.orders),false],
    ["Revenue / spend (ROAS)",calc(data.revenue,data.spend),false],
    ["Attributed gross revenue less spend",data.revenue-data.spend,false],
  ] as const,[data]);
  return <div className="grid gap-6 lg:grid-cols-[.85fr_1.15fr]">
    <div className="rounded-3xl border border-white/10 bg-white/[.035] p-7">
      <h2 className="font-display text-2xl text-paper">Enter actual campaign data</h2>
      <p className="mt-4 text-xs leading-6 text-steel">Illustrative sample values are prefilled—replace all with your own verified metrics. Do not present sample results as real campaign performance.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">{fields.map(([key,label])=><label key={key} className="text-xs text-paper-dim">{label}<input type="number" min={0} max={100000000000} value={data[key]} onChange={e=>setData(prev=>({...prev,[key]:Math.max(0,Number(e.target.value)||0)}))} className="mt-2 w-full rounded-xl border border-white/15 bg-ink-raised p-3 text-paper"/></label>)}</div>
      <button onClick={()=>{const summary=metrics.map(([label,value,isPercent])=>label+": "+fmt(value,isPercent)).join("\n"); const blob=new Blob([summary],{type:"text/plain"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="ttfm-campaign-metrics.txt";a.click();URL.revokeObjectURL(url);}} className="mt-6 rounded-xl bg-paper px-6 py-3 text-sm font-semibold text-ink">Export report</button>
    </div>
    <div className="rounded-3xl border border-white/10 p-7"><h2 className="font-display text-2xl text-paper">Performance snapshot</h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">{metrics.map(([label,value,isPercent])=><div key={label} className="rounded-2xl border border-white/10 bg-white/[.035] p-5"><p className="text-xs leading-5 text-steel">{label}</p><strong className="mt-3 block break-words font-display text-2xl text-paper">{fmt(value,isPercent)}</strong></div>)}</div>
      <p className="mt-7 text-xs leading-6 text-paper-dim">This is a manual calculator, not a connected Instagram/YouTube analytics integration. Revenue attribution does not prove causality; numbers omit taxes, returns and operating costs. ROAS is revenue divided by spend, not net ROI.</p>
    </div>
  </div>;
}
