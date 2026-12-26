"use client";

import { useState } from "react";
import type { MarketplaceCreator } from "@/data/creatorMarketplace";
import { formatINR } from "@/data/creatorMarketplace";

export default function BookingRequestForm({ creator }: { creator: MarketplaceCreator }) {
  const [service, setService] = useState(creator.services[0]?.type ?? "");
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  const selected = creator.services.find((item) => item.type === service);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formElement = e.currentTarget;
    setStatus("submitting");
    setMessage("");
    const form = new FormData(e.currentTarget);
    const payload = {
      requestType: selected?.pricing === "custom" ? "brand" : "personal",
      creatorSlug: creator.slug,
      creatorName: creator.name,
      service: selected?.label ?? service,
      name: form.get("name"),
      email: form.get("email"),
      phone: form.get("phone"),
      company: form.get("company"),
      budget: form.get("budget"),
      recipientName: form.get("recipientName"),
      senderName: form.get("senderName"),
      occasion: form.get("occasion"),
      tone: form.get("tone"),
      date: form.get("date"),
      brief: form.get("brief"),
    };

    try {
      const response = await fetch("/api/creator-requests", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Request failed");
      setStatus("done");
      setMessage(`Request received${result.requestId ? ` · ${result.requestId}` : ""}. TTFM will confirm creator availability and final terms before fulfilment.`);
      formElement.reset();
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Request failed. Please try again.");
    }
  }

  if (status === "done") {
    return <div className="rounded-[2rem] border border-emerald-400/20 bg-emerald-400/[.06] p-7"><span className="eyebrow text-emerald-300">Request submitted</span><p className="mt-3 text-sm leading-6 text-paper-dim">{message}</p></div>;
  }

  return (
    <form onSubmit={submit} className="rounded-[2rem] border border-white/10 bg-white/[.035] p-6 md:p-7">
      <span className="eyebrow text-ember">Request this creator</span>
      <h2 className="font-display mt-3 text-2xl font-semibold text-paper">Choose a service</h2>

      <div className="mt-5 grid gap-2">
        {creator.services.map((item) => (
          <label key={item.type} className={`cursor-pointer rounded-2xl border p-4 transition ${service === item.type ? "border-ember bg-ember/[.08]" : "border-white/10 hover:border-white/25"}`}>
            <input className="sr-only" type="radio" name="serviceChoice" value={item.type} checked={service === item.type} onChange={() => setService(item.type)} />
            <span className="flex items-center justify-between gap-3">
              <span><strong className="block text-sm text-paper">{item.label}</strong><span className="mt-1 block text-xs text-steel">{item.description}</span></span>
              <span className="shrink-0 text-right text-xs text-paper-dim">{item.pricing === "fixed" && item.fromPrice ? <>from<br/><strong className="text-paper">{formatINR(item.fromPrice)}</strong></> : <strong className="text-ember">Custom quote</strong>}</span>
            </span>
          </label>
        ))}
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <input required name="name" placeholder="Your name" className="rounded-xl border border-white/10 bg-ink-raised px-4 py-3 text-sm text-paper outline-none focus:border-ember" />
        <input required type="email" name="email" placeholder="Email" className="rounded-xl border border-white/10 bg-ink-raised px-4 py-3 text-sm text-paper outline-none focus:border-ember" />
        <input required name="phone" placeholder="Phone / WhatsApp" className="rounded-xl border border-white/10 bg-ink-raised px-4 py-3 text-sm text-paper outline-none focus:border-ember" />
        <input name="date" type="date" className="rounded-xl border border-white/10 bg-ink-raised px-4 py-3 text-sm text-paper outline-none focus:border-ember" />
        {selected?.pricing === "custom" && <>
          <input name="company" placeholder="Brand / company" className="rounded-xl border border-white/10 bg-ink-raised px-4 py-3 text-sm text-paper outline-none focus:border-ember" />
          <select name="budget" className="rounded-xl border border-white/10 bg-ink-raised px-4 py-3 text-sm text-paper outline-none focus:border-ember"><option value="">Budget range</option><option>Under ₹50K</option><option>₹50K–₹2L</option><option>₹2L–₹5L</option><option>₹5L+</option></select>
        </>}
      </div>

      {selected?.pricing !== "custom" && (
        <div className="mt-4 rounded-2xl border border-white/10 bg-black/20 p-4">
          <div className="mb-3 flex items-center justify-between"><span className="text-xs font-semibold uppercase tracking-[.14em] text-paper-dim">Personalisation</span><span className="text-[10px] text-steel">Creator-ready brief</span></div>
          <div className="grid gap-3 sm:grid-cols-2">
            <input required name="recipientName" placeholder="Who is the message for?" className="rounded-xl border border-white/10 bg-ink-raised px-4 py-3 text-sm text-paper outline-none focus:border-ember" />
            <input required name="senderName" placeholder="From / sender name" className="rounded-xl border border-white/10 bg-ink-raised px-4 py-3 text-sm text-paper outline-none focus:border-ember" />
            <select required name="occasion" defaultValue="" className="rounded-xl border border-white/10 bg-ink-raised px-4 py-3 text-sm text-paper outline-none focus:border-ember"><option value="" disabled>Occasion</option><option>Birthday</option><option>Anniversary</option><option>Congratulations</option><option>Motivation</option><option>Wedding / engagement</option><option>Festival / greeting</option><option>Just because</option><option>Other</option></select>
            <select name="tone" defaultValue="Warm & natural" className="rounded-xl border border-white/10 bg-ink-raised px-4 py-3 text-sm text-paper outline-none focus:border-ember"><option>Warm & natural</option><option>Funny / playful</option><option>Emotional</option><option>High-energy</option><option>Formal</option></select>
          </div>
        </div>
      )}

      <textarea required name="brief" rows={5} placeholder={selected?.pricing === "custom" ? "Campaign objective, deliverables, platform, usage rights, city/date..." : "Key points, names/pronunciation, inside joke, context and anything the creator should mention or avoid..."} className="mt-3 w-full rounded-xl border border-white/10 bg-ink-raised px-4 py-3 text-sm text-paper outline-none placeholder:text-steel focus:border-ember" />

      {status === "error" && <p className="mt-3 text-sm text-red-300">{message}</p>}
      <button disabled={status === "submitting"} className="mt-5 w-full rounded-xl bg-paper px-5 py-4 font-display font-semibold text-ink transition hover:bg-ember disabled:opacity-60">{status === "submitting" ? "Submitting…" : selected?.pricing === "custom" ? "Request custom quote" : "Request booking"}</button>
      <p className="mt-3 text-center text-[11px] leading-5 text-steel">Submitting a request does not guarantee acceptance. Creator availability, content approval and final commercial terms are confirmed before fulfilment.</p>
    </form>
  );
}
