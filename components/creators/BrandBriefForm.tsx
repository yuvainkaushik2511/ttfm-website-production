"use client";

import { useState } from "react";

export default function BrandBriefForm() {
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");
  const [message, setMessage] = useState("");
  const [campaignBrief, setCampaignBrief] = useState(() => typeof window === "undefined" ? "" : (new URLSearchParams(window.location.search).get("brief") || "").slice(0, 3000));
  const [targetCities, setTargetCities] = useState(() => typeof window === "undefined" ? "" : (new URLSearchParams(window.location.search).get("targetCities") || "").slice(0, 300));
  const field = "min-w-0 rounded-2xl border border-[#c4ad7e]/25 bg-[#15191f] px-5 py-4 text-base text-[#f6eee2] outline-none placeholder:text-[#8f9190] focus:border-[#d7ba81]";

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formElement = e.currentTarget;
    setStatus("submitting");
    setMessage("");
    const form = new FormData(e.currentTarget);
    const payload = {
      requestType: "brand",
      name: form.get("name"),
      email: form.get("email"),
      phone: form.get("phone"),
      company: form.get("company"),
      budget: form.get("budget"),
      date: form.get("date"),
      service: form.get("service"),
      objective: form.get("objective"),
      targetAudience: form.get("targetAudience"),
      targetCities: form.get("targetCities"),
      creatorTier: form.get("creatorTier"),
      usageRights: form.get("usageRights"),
      paidMedia: form.get("paidMedia"),
      exclusivity: form.get("exclusivity"),
      campaignLength: form.get("campaignLength"),
      brief: form.get("brief"),
    };
    try {
      const response = await fetch("/api/creator-requests", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Request failed");
      setStatus("done");
      setMessage(`Brief received${result.requestId ? ` · ${result.requestId}` : ""}. TTFM can now shortlist suitable creators and scope rates, rights and availability.`);
      formElement.reset();
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Request failed. Please try again.");
    }
  }

  if (status === "done") return <div className="rounded-[2rem] border border-emerald-400/20 bg-emerald-400/[.06] p-8"><span className="eyebrow text-emerald-300">Brief received</span><h2 className="font-display mt-3 text-3xl text-paper">Commercial scope captured.</h2><p className="mt-4 text-sm leading-6 text-paper-dim">{message}</p></div>;

  return (
    <form onSubmit={submit} className="rounded-[2.5rem] border border-[#c4ad7e]/30 bg-[linear-gradient(155deg,#1a1d22,#101419)] p-7 shadow-[0_24px_90px_rgba(0,0,0,.22)] md:p-10">
      <div className="mb-6 flex items-center justify-between gap-4 border-b border-white/10 pb-5"><div><span className="eyebrow text-ember">Campaign intelligence brief</span><h2 className="font-display mt-2 text-2xl font-semibold text-paper">Give us enough signal to negotiate properly.</h2></div><span className="hidden rounded-full border border-white/10 px-3 py-2 text-[10px] uppercase tracking-[.18em] text-steel sm:block">No vague briefs</span></div>

      <div className="grid gap-4 sm:grid-cols-2">
        <input required name="name" placeholder="Your name" className={field} />
        <input required name="company" placeholder="Brand / company" className={field} />
        <input required type="email" name="email" placeholder="Work email" className={field} />
        <input required name="phone" placeholder="Phone / WhatsApp" className={field} />
        <select required name="objective" defaultValue="" className={field}><option value="" disabled>Primary objective</option><option>Awareness / reach</option><option>Engagement / community</option><option>Sales / conversions</option><option>Launch / announcement</option><option>UGC / content production</option><option>Event footfall</option><option>Long-term brand building</option></select>
        <select required name="service" defaultValue="" className={field}><option value="" disabled>Primary deliverable</option><option>Instagram Reel</option><option>Instagram Collab Reel</option><option>Story / Static Post</option><option>Store / Showroom Visit</option><option>Event Appearance</option><option>Home-shot Brand Video</option><option>Brand Ambassador</option><option>Podcast / Interview</option><option>Multi-creator Campaign</option><option>Other</option></select>
        <select required name="budget" defaultValue="" className={field}><option value="" disabled>Budget range</option><option>Under ₹50K</option><option>₹50K–₹2L</option><option>₹2L–₹5L</option><option>₹5L–₹25L</option><option>₹25L–₹1Cr</option><option>₹1Cr+</option></select>
        <select name="creatorTier" defaultValue="" className={field}><option value="">Creator tier preference</option><option>Nano / micro</option><option>Mid-tier</option><option>Macro</option><option>Celebrity</option><option>Best fit — open to mix</option></select>
        <input name="targetAudience" placeholder="Target audience — age, interest, buyer type" className={field} />
        <input name="targetCities" value={targetCities} onChange={(e) => setTargetCities(e.target.value)} placeholder="Target markets / cities" className={field} />
        <select name="usageRights" defaultValue="Organic social only" className={field}><option>Organic social only</option><option>Digital + website / e-commerce</option><option>Digital + print</option><option>TV / OTT / broad commercial usage</option><option>Not sure — advise us</option></select>
        <select name="paidMedia" defaultValue="No paid amplification" className={field}><option>No paid amplification</option><option>Paid media / boosting required</option><option>Whitelisting / creator handle ads required</option><option>Not sure</option></select>
        <select name="exclusivity" defaultValue="No exclusivity" className={field}><option>No exclusivity</option><option>Category exclusivity needed</option><option>Competitor lockout needed</option><option>To be discussed</option></select>
        <select name="campaignLength" defaultValue="One-off" className={field}><option>One-off</option><option>1 month</option><option>3 months</option><option>6 months</option><option>12 months+</option></select>
        <input name="date" type="date" className={field} />
      </div>
      <textarea required name="brief" rows={7} value={campaignBrief} onChange={(e) => setCampaignBrief(e.target.value)} placeholder="Product / campaign context, desired creator personality, mandatory talking points, CTA, production expectations, approval process and anything the creator must know..." className={`${field} mt-4 w-full`} />

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {["Rights scoped before quote", "Creator acceptance required", "Production can be managed"].map((item) => <div key={item} className="rounded-xl border border-white/10 bg-black/20 px-3 py-3 text-center text-[11px] text-steel">{item}</div>)}
      </div>
      {status === "error" && <p className="mt-4 text-sm text-red-300">{message}</p>}
      <button disabled={status === "submitting"} className="mt-7 w-full rounded-2xl bg-[#cdb689] px-6 py-4 font-display font-semibold text-[#171719] transition hover:bg-[#eed5a0] disabled:opacity-60">{status === "submitting" ? "Submitting…" : "Build my creator shortlist"}</button>
    </form>
  );
}
