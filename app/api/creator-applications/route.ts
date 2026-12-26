import {creatorDb,dbHeaders} from "@/lib/creatorServer";

type CreatorApplication = {
  name: string;
  niche: string;
  followers: string;
  goals: string;
  portfolio: string;
  email: string;
  handle?: string;
  phone?: string;
  city?: string;
  services?: string;
  personalRate?: string;
  commercialNote?: string;
  whatsappConsent: boolean;
};

const MAX_LENGTHS = {
  name: 120,
  niche: 80,
  followers: 80,
  goals: 2000,
  portfolio: 2000,
  email: 254,
  handle: 120,
  phone: 40,
  city: 120,
  services: 1000,
  personalRate: 80,
  commercialNote: 1200,
} as const;

function normalise(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function parseApplication(body: unknown): CreatorApplication | null {
  if (!body || typeof body !== "object") return null;
  const input = body as Record<string, unknown>;
  const application: CreatorApplication = {
    name: normalise(input.name, MAX_LENGTHS.name),
    niche: normalise(input.niche, MAX_LENGTHS.niche),
    followers: normalise(input.followers, MAX_LENGTHS.followers),
    goals: normalise(input.goals, MAX_LENGTHS.goals),
    portfolio: normalise(input.portfolio, MAX_LENGTHS.portfolio),
    email: normalise(input.email, MAX_LENGTHS.email),
    handle: normalise(input.handle, MAX_LENGTHS.handle) || undefined,
    phone: normalise(input.phone, MAX_LENGTHS.phone) || undefined,
    city: normalise(input.city, MAX_LENGTHS.city) || undefined,
    services: normalise(input.services, MAX_LENGTHS.services) || undefined,
    personalRate: normalise(input.personalRate, MAX_LENGTHS.personalRate) || undefined,
    commercialNote: normalise(input.commercialNote, MAX_LENGTHS.commercialNote) || undefined,
    whatsappConsent: input.whatsappConsent === true,
  };

  const required = [application.name, application.niche, application.followers, application.goals, application.portfolio, application.email];
  if (required.some((value) => !value)) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(application.email)) return null;
  return application;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }

  const application = parseApplication(body);
  if (!application) {
    return Response.json(
      { ok: false, error: "Please complete the required fields and provide a valid email address." },
      { status: 400 }
    );
  }

  // Durable CRM intake is preferred; n8n remains an optional separate integration.
  const db = creatorDb();
  if (db) {
    const followers = Number(application.followers.replace(/[^0-9]/g, ""));
    const personalRate = Number(application.personalRate?.replace(/[^0-9]/g, "") || 0);
    const record = {
      full_name: application.name,
      email: application.email.toLowerCase(),
      instagram_handle: application.handle || null,
      phone_e164: application.phone || null,
      city: application.city || null,
      category: application.niche,
      followers: Number.isSafeInteger(followers) && followers >= 0 ? followers : null,
      whatsapp_opt_in: application.whatsappConsent,
      whatsapp_opt_in_at: application.whatsappConsent ? new Date().toISOString() : null,
      public_display_consent: false,
      source: "ttfm-creators-website",
      notes: [application.goals, application.commercialNote].filter(Boolean).join("\n\n").slice(0, 3200),
      portfolio_urls: /^https?:\/\//i.test(application.portfolio) ? [application.portfolio] : [],
      services: application.services?.split(",").map(s => s.trim()).filter(Boolean).slice(0, 15) || [],
      personal_video_rate_inr: personalRate > 0 && Number.isSafeInteger(personalRate) ? personalRate : null,
      status: "new",
    };
    try {
      const response = await fetch(db.url + "/rest/v1/creators_onboarding", {
        method: "POST",
        headers: dbHeaders(db.key, {Prefer:"return=representation"}),
        body: JSON.stringify(record),
        cache:"no-store",
        signal:AbortSignal.timeout(8000),
      });
      if (response.ok) {
        const inserted = await response.json() as Array<{id:string}>;
        return Response.json({ok:true, mode:"database", applicationId:inserted[0]?.id}, {status:201});
      }
      console.error("[TTFM Creators] CRM intake failure", response.status);
    } catch (error) {
      console.error("[TTFM Creators] CRM intake unavailable", error instanceof Error ? error.name : "unknown");
    }
  }
  const webhookUrl = process.env.CREATOR_APPLICATION_WEBHOOK_URL;
  if (!webhookUrl) {
    if (process.env.NODE_ENV !== "production") {
      console.info("[TTFM Creators] Application received (development mode)", application);
      return Response.json({ ok: true, mode: "development-log" });
    }

    return Response.json(
      {
        ok: false,
        error: "Applications are temporarily unavailable. Please contact connect@thetruefamemedia.com.",
      },
      { status: 503 }
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(process.env.CREATOR_APPLICATION_WEBHOOK_SECRET
          ? { "x-ttfm-webhook-secret": process.env.CREATOR_APPLICATION_WEBHOOK_SECRET }
          : {}),
      },
      body: JSON.stringify({
        source: "ttfm-creators-website",
        submittedAt: new Date().toISOString(),
        application,
      }),
      cache: "no-store",
      signal: controller.signal,
    });

    if (!response.ok) {
      console.error("[TTFM Creators] Application webhook failed", response.status);
      return Response.json(
        { ok: false, error: "We could not submit your application. Please try again." },
        { status: 502 }
      );
    }

    return Response.json({ ok: true });
  } catch (error) {
    console.error("[TTFM Creators] Application submission error", error);
    return Response.json(
      { ok: false, error: "We could not submit your application. Please try again." },
      { status: 502 }
    );
  } finally {
    clearTimeout(timeout);
  }
}
