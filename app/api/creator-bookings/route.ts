import { creatorDb, creatorSelect, dbHeaders, verifiedCustomer } from "@/lib/creatorServer";
export const dynamic = "force-dynamic";
type DbCreator = { id: string; full_name: string; services: string[] | null; status: string };
type Booking = { id: string; status: string; payment_status: string; service_type: string; created_at: string };

export async function GET(request: Request) {
  const db = creatorDb();
  if (!db) return Response.json({ ok: false, error: "Booking database is not configured." }, { status: 503 });
  const customer = await verifiedCustomer(request, db);
  if (!customer) return Response.json({ ok: false, error: "Sign in to view bookings." }, { status: 401 });
  try {
    const rows = await creatorSelect<Booking>(db, "creator_bookings",
      `select=id,status,payment_status,service_type,created_at&customer_id=eq.${customer.id}&order=created_at.desc&limit=50`);
    return Response.json({ ok: true, bookings: rows }, { headers: { "cache-control": "no-store" } });
  } catch {
    return Response.json({ ok: false, error: "Bookings are temporarily unavailable." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const db = creatorDb();
  if (!db) return Response.json({ ok: false, error: "Booking database is not configured." }, { status: 503 });
  const customer = await verifiedCustomer(request, db);
  if (!customer) return Response.json({ ok: false, error: "Sign in to request a booking." }, { status: 401 });
  if (Number(request.headers.get("content-length") || 0) > 20000) return Response.json({ ok: false, error: "Request too large." }, { status: 413 });
  let data: Record<string, unknown>;
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("Invalid");
    data = body as Record<string, unknown>;
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON request." }, { status: 400 });
  }
  const val = (v: unknown, max: number) => typeof v === "string" ? v.trim().slice(0, max) : "";
  const slug = val(data.creatorSlug, 120);
  const service = val(data.service, 120);
  const brief = val(data.brief, 3000);
  const name = val(data.customerName, 120);
  const phone = val(data.phone, 40);
  const date = val(data.date, 10);
  if (!slug || !service || !brief || brief.length < 15 || !name) return Response.json({ ok: false, error: "Provide a creator, service, customer name and detailed brief." }, { status: 400 });
  if (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)))) return Response.json({ ok: false, error: "Invalid date." }, { status: 400 });
  try {
    const creators = await creatorSelect<DbCreator>(db,"creators_onboarding",
      `select=id,full_name,services,status&public_slug=eq.${encodeURIComponent(slug)}&status=eq.published&limit=1`);
    const creator = creators[0];
    if (!creator) return Response.json({ ok: false, error: "Creator is not available for bookings." }, { status: 404 });
    if (!Array.isArray(creator.services) || !creator.services.map(s => s.toLowerCase().replace(/[\s_/]+/g,"-")).includes(service.toLowerCase().replace(/[\s_/]+/g,"-"))) {
      return Response.json({ ok: false, error: "This service is not enabled for the creator." }, { status: 400 });
    }
    const response = await fetch(`${db.url}/rest/v1/creator_bookings`,{
      method:"POST",
      headers:dbHeaders(db.key, { Prefer:"return=representation" }),
      body:JSON.stringify({
        creator_id:creator.id, customer_id:customer.id, customer_name:name, customer_email:customer.email,
        customer_phone:phone || null, service_type:service, brief, requested_date:date || null,
        status:"requested", payment_status:"unpaid",
      }),
      cache:"no-store",signal:AbortSignal.timeout(9000)
    });
    if (!response.ok) {
      console.error("[TTFM Creators] booking persistence failed", response.status);
      return Response.json({ ok:false,error:"Booking could not be saved. Please try again." },{status:503});
    }
    const rows = await response.json() as Array<{id:string}>;
    return Response.json({ok:true,requestId:rows[0]?.id,status:"requested",paymentStatus:"unpaid"},{status:201});
  } catch {
    return Response.json({ok:false,error:"Booking service is temporarily unavailable."},{status:503});
  }
}
