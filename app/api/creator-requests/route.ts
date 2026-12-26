import { creatorDb, dbHeaders } from "@/lib/creatorServer";

type CreatorRequest = {
  requestType: "personal" | "brand" | "sourcing";
  creatorSlug?: string;
  creatorName?: string;
  desiredCreator?: string;
  platform?: string;
  service?: string;
  recipientName?: string;
  senderName?: string;
  occasion?: string;
  tone?: string;
  name: string;
  email: string;
  phone: string;
  company?: string;
  budget?: string;
  date?: string;
  objective?: string;
  targetAudience?: string;
  targetCities?: string;
  creatorTier?: string;
  usageRights?: string;
  paidMedia?: string;
  exclusivity?: string;
  campaignLength?: string;
  brief: string;
};

function text(value: unknown, max = 2000) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function parse(body: unknown): CreatorRequest | null {
  if (!body || typeof body !== "object") return null;
  const input = body as Record<string, unknown>;
  const requestType = input.requestType === "brand" ? "brand" : input.requestType === "sourcing" ? "sourcing" : "personal";
  const data: CreatorRequest = {
    requestType,
    creatorSlug: text(input.creatorSlug, 120) || undefined,
    creatorName: text(input.creatorName, 120) || undefined,
    desiredCreator: text(input.desiredCreator, 160) || undefined,
    platform: text(input.platform, 80) || undefined,
    service: text(input.service, 120) || undefined,
    recipientName: text(input.recipientName, 120) || undefined,
    senderName: text(input.senderName, 120) || undefined,
    occasion: text(input.occasion, 120) || undefined,
    tone: text(input.tone, 120) || undefined,
    name: text(input.name, 120),
    email: text(input.email, 254),
    phone: text(input.phone, 40),
    company: text(input.company, 160) || undefined,
    budget: text(input.budget, 80) || undefined,
    date: text(input.date, 80) || undefined,
    objective: text(input.objective, 160) || undefined,
    targetAudience: text(input.targetAudience, 500) || undefined,
    targetCities: text(input.targetCities, 300) || undefined,
    creatorTier: text(input.creatorTier, 120) || undefined,
    usageRights: text(input.usageRights, 300) || undefined,
    paidMedia: text(input.paidMedia, 120) || undefined,
    exclusivity: text(input.exclusivity, 160) || undefined,
    campaignLength: text(input.campaignLength, 120) || undefined,
    brief: text(input.brief, 3000),
  };
  if (!data.name || !data.email || !data.phone || !data.brief) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return null;
  if (requestType === "personal" && (!data.creatorSlug || !data.service || !data.recipientName || !data.senderName || !data.occasion)) return null;
  if (requestType === "sourcing" && (!data.desiredCreator || !data.service)) return null;
  return data;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }

  const data = parse(body);
  if (!data) return Response.json({ ok: false, error: "Please complete all required fields." }, { status: 400 });

  const db = creatorDb();
  if (db) {
    try {
      const response = await fetch(db.url + "/rest/v1/creator_leads", {
        method: "POST",
        headers: dbHeaders(db.key, {Prefer:"return=representation"}),
        body: JSON.stringify({kind:data.requestType,contact_name:data.name,contact_email:data.email.toLowerCase(),contact_phone:data.phone,payload:data,status:"new"}),
        signal: AbortSignal.timeout(8000),
        cache: "no-store"
      });
      if (response.ok) {
        const rows = await response.json() as Array<{id:string}>;
        return Response.json({ok:true,requestId:rows[0]?.id,mode:"database"}, {status:201});
      }
      console.error("Lead storage failure",response.status);
    } catch { console.error("Lead database unavailable"); }
  }
  const webhookUrl = process.env.CREATOR_REQUEST_WEBHOOK_URL;
  if (!webhookUrl) {
    if (process.env.NODE_ENV !== "production") {
      console.info("[TTFM Creators] Request received (development mode)", data);
      return Response.json({ ok: true, mode: "development-log", requestId: `DEV-${Date.now()}` });
    }
    return Response.json({ ok: false, error: "Requests are temporarily unavailable. Please contact connect@thetruefamemedia.com." }, { status: 503 });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(process.env.CREATOR_REQUEST_WEBHOOK_SECRET ? { "x-ttfm-webhook-secret": process.env.CREATOR_REQUEST_WEBHOOK_SECRET } : {}),
      },
      body: JSON.stringify({ source: "ttfm-creators-marketplace", submittedAt: new Date().toISOString(), request: data }),
      cache: "no-store",
      signal: controller.signal,
    });
    if (!response.ok) return Response.json({ ok: false, error: "We could not submit the request. Please try again." }, { status: 502 });
    return Response.json({ ok: true, requestId: `TTFM-${Date.now()}` });
  } catch (error) {
    console.error("[TTFM Creators] Request submission error", error);
    return Response.json({ ok: false, error: "We could not submit the request. Please try again." }, { status: 502 });
  } finally {
    clearTimeout(timeout);
  }
}
