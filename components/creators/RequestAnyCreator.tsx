"use client";

import { useState } from "react";

export default function RequestAnyCreator() {
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");
  const [message, setMessage] = useState("");
  const field = "rounded-xl border border-white/10 bg-ink-raised px-4 py-3 text-sm text-paper outline-none placeholder:text-steel focus:border-ember";

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");
    setMessage("");
    const form = new FormData(e.currentTarget);
    const payload = {
      requestType: "sourcing",
      desiredCreator: form.get("desiredCreator"),
      platform: form.get("platform"),
      service: form.get("service"),
      name: form.get("name"),
      email: form.get("email"),
      phone: form.get("phone"),
      budget: form.get("budget"),
      date: form.get("date"),
      brief: form.get("brief"),
    };

    try {
      const response = await fetch("/api/creator-requests", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Request failed");
      setStatus("done");
      setMessage(`Sourcing request received${result.requestId ? ` · ${result.requestId}` : ""}. TTFM can verify the creator, check availability and coordinate an approach.`);
      e.currentTarget.reset();
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Request failed. Please try again.");
    }
  }

  return (
    <section id="request-any" className="relative overflow-hidden border-y border-white/10 bg-[#0d0d10] py-24">
      <div className="pointer-events-none absolute -right-24 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full bg-cyan-400/10 blur-[100px]" />
      <div className="container-px relative mx-auto max-w-7xl">
        <div className="grid gap-8 lg:grid-cols-[.85fr_1.15fr] lg:items-start">
          <div className="lg:sticky lg:top-28">
            <span className="eyebrow text-ember">Open network sourcing</span>
            <h2 className="font-display mt-4 text-4xl font-semibold leading-[.96] text-paper md:text-6xl">Not listed? Request them anyway.</h2>
            <p className="mt-5 max-w-xl text-sm leading-7 text-paper-dim">Your demand should not stop at our public directory. Tell us the creator, celebrity or influencer you want. TTFM can verify identity/representation, check availability and route the enquiry through the right contact path.</p>
            <div className="mt-8 grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
              {["Creator not yet listed", "Celebrity / manager-led enquiry", "Specific influencer requested by a brand"].map((item) => <div key={item} className="rounded-2xl border border-white/10 bg-white/[.03] px-4 py-3 text-sm text-paper-dim">✓ {item}</div>)}
            </div>
            <p className="mt-5 text-xs leading-5 text-steel">TTFM does not claim representation of a requested creator until that relationship is verified. Availability and commercial terms remain subject to creator/manager approval.</p>
          </div>

          {status === "done" ? (
            <div className="rounded-[2rem] border border-emerald-400/20 bg-emerald-400/[.06] p-8"><span className="eyebrow text-emerald-300">Request captured</span><h3 className="font-display mt-3 text-3xl text-paper">We know who to source.</h3><p className="mt-4 text-sm leading-6 text-paper-dim">{message}</p><button onClick={() => setStatus("idle")} className="mt-6 text-sm font-semibold text-ember">Request another creator →</button></div>
          ) : (
            <form onSubmit={submit} className="rounded-[2rem] border border-white/10 bg-white/[.035] p-6 backdrop-blur md:p-8">
              <div className="grid gap-4 sm:grid-cols-2">
                <input required name="desiredCreator" placeholder="Creator / celebrity name or @handle" className={`${field} sm:col-span-2`} />
                <select name="platform" defaultValue="Instagram" className={field}><option>Instagram</option><option>YouTube</option><option>LinkedIn</option><option>Multiple platforms</option><option>Not sure</option></select>
                <select required name="service" defaultValue="" className={field}><option value="" disabled>What do you need?</option><option>Personal video / wish</option><option>Instagram Reel</option><option>Collab Reel</option><option>Story / Post</option><option>Store / showroom visit</option><option>Event appearance</option><option>Brand ambassador</option><option>Other</option></select>
                <input required name="name" placeholder="Your name" className={field} />
                <input required type="email" name="email" placeholder="Email" className={field} />
                <input required name="phone" placeholder="Phone / WhatsApp" className={field} />
                <select name="budget" defaultValue="" className={field}><option value="">Budget (optional)</option><option>Under ₹10K</option><option>₹10K–₹50K</option><option>₹50K–₹2L</option><option>₹2L–₹5L</option><option>₹5L–₹25L</option><option>₹25L+</option></select>
                <input name="date" type="date" className={field} />
              </div>
              <textarea required name="brief" rows={5} placeholder="Tell us why you need this creator, occasion/campaign, deliverables, city, timeline and any must-have terms..." className={`${field} mt-4 w-full`} />
              {status === "error" && <p className="mt-4 text-sm text-red-300">{message}</p>}
              <button disabled={status === "submitting"} className="mt-5 w-full rounded-xl bg-paper px-5 py-4 font-display font-semibold text-ink transition hover:bg-ember disabled:opacity-60">{status === "submitting" ? "Sending…" : "Request creator sourcing"}</button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
