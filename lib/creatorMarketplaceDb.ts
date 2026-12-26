import type { MarketplaceCreator, MarketplaceService, CreatorServiceType } from "@/data/creatorMarketplace";

const SUPABASE_URL = process.env.SUPABASE_URL?.replace(/\/$/, "");
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
const STORAGE_BUCKET = process.env.SUPABASE_STORAGE_BUCKET || "creator-assets";

interface DbCreator {
  id: string;
  full_name: string;
  instagram_handle: string | null;
  city: string | null;
  state: string | null;
  category: string | null;
  languages: string[] | null;
  followers: number | string | null;
  engagement_rate: number | string | null;
  services: string[] | null;
  personal_video_rate_inr: number | null;
  birthday_rate_inr: number | null;
  video_call_rate_inr: number | null;
  instagram_story_rate_inr: number | null;
  reel_rate_inr: number | null;
  collab_reel_rate_inr: number | null;
  store_visit_rate_inr: number | null;
  event_appearance_rate_inr: number | null;
  brand_campaign_rate_note: string | null;
  availability_note: string | null;
  ai_summary: string | null;
  profile_photo_url: string | null;
  sample_video_url: string | null;
  public_slug: string | null;
  status: string;
}

const SERVICE_META: Record<CreatorServiceType, Omit<MarketplaceService, "pricing" | "fromPrice">> = {
  "personal-video": { type: "personal-video", label: "Personal Video Bite", description: "A personalised recorded message for a fan, friend or family member.", delivery: "By creator availability", featured: true },
  birthday: { type: "birthday", label: "Birthday Wish", description: "A personalised birthday greeting with names and your brief.", delivery: "By creator availability" },
  anniversary: { type: "anniversary", label: "Anniversary Wish", description: "A personalised anniversary or milestone greeting.", delivery: "By creator availability" },
  "video-call": { type: "video-call", label: "Video Call", description: "A short scheduled video interaction, subject to availability.", delivery: "By schedule" },
  "instagram-story": { type: "instagram-story", label: "Instagram Story", description: "Brand story integration subject to creator approval and campaign fit." },
  "instagram-reel": { type: "instagram-reel", label: "Instagram Reel", description: "Commercial reel with deliverables and usage agreed before confirmation.", featured: true },
  "collab-reel": { type: "collab-reel", label: "Instagram Collab Reel", description: "Creator-led collaborative post/reel with agreed rights and deliverables.", featured: true },
  "store-visit": { type: "store-visit", label: "Store / Showroom Visit", description: "In-person launch, retail, showroom or venue appearance." },
  "event-appearance": { type: "event-appearance", label: "Event Appearance", description: "Event, launch, opening, gig or community appearance." },
  "brand-promotion": { type: "brand-promotion", label: "Brand Promotion", description: "Custom brand campaign, endorsement or commercial integration.", featured: true },
  ambassador: { type: "ambassador", label: "Brand Ambassador", description: "Long-term endorsement and ambassador enquiries.", featured: true },
  podcast: { type: "podcast", label: "Podcast / Interview", description: "Guest appearance, interview or sponsored conversation subject to fit." },
};

const RATE_FIELDS: Partial<Record<CreatorServiceType, keyof DbCreator>> = {
  "personal-video": "personal_video_rate_inr",
  birthday: "birthday_rate_inr",
  "video-call": "video_call_rate_inr",
  "instagram-story": "instagram_story_rate_inr",
  "instagram-reel": "reel_rate_inr",
  "collab-reel": "collab_reel_rate_inr",
  "store-visit": "store_visit_rate_inr",
  "event-appearance": "event_appearance_rate_inr",
};

function normalizeService(value: string): CreatorServiceType | null {
  const v = value.trim().toLowerCase().replace(/[ _/]+/g, "-");
  const aliases: Record<string, CreatorServiceType> = {
    "personal-video-bite": "personal-video",
    "video-bite": "personal-video",
    "birthday-wish": "birthday",
    "anniversary-wish": "anniversary",
    "video-call": "video-call",
    "instagram-story": "instagram-story",
    story: "instagram-story",
    reel: "instagram-reel",
    "instagram-reel": "instagram-reel",
    "collab-reel": "collab-reel",
    "store-showroom-visit": "store-visit",
    "store-visit": "store-visit",
    "event-appearance": "event-appearance",
    event: "event-appearance",
    "brand-campaign": "brand-promotion",
    "brand-promotion": "brand-promotion",
    ambassador: "ambassador",
    "brand-ambassador": "ambassador",
    podcast: "podcast",
    interview: "podcast",
  };
  return aliases[v] ?? (v in SERVICE_META ? (v as CreatorServiceType) : null);
}

function buildServices(row: DbCreator): MarketplaceService[] {
  const requested = new Set<CreatorServiceType>();
  for (const raw of row.services || []) {
    const service = normalizeService(raw);
    if (service) requested.add(service);
  }

  for (const [type, field] of Object.entries(RATE_FIELDS) as [CreatorServiceType, keyof DbCreator][]) {
    if (field && Number(row[field] || 0) > 0) requested.add(type);
  }
  if (row.brand_campaign_rate_note) requested.add("brand-promotion");
  if (!requested.size) requested.add("brand-promotion");

  return [...requested].map((type) => {
    const meta = SERVICE_META[type];
    const field = RATE_FIELDS[type];
    const rate = field ? Number(row[field] || 0) : 0;
    const commercial = ["instagram-story", "instagram-reel", "collab-reel", "store-visit", "event-appearance", "brand-promotion", "ambassador", "podcast"].includes(type);
    return {
      ...meta,
      pricing: commercial || !rate ? "custom" : "fixed",
      ...(rate && !commercial ? { fromPrice: rate } : {}),
    };
  });
}

function formatReach(followers: number) {
  if (followers >= 1_000_000) return `${(followers / 1_000_000).toFixed(followers >= 10_000_000 ? 0 : 1).replace(/\.0$/, "")}M`;
  if (followers >= 1_000) return `${Math.round(followers / 1_000)}K`;
  return String(followers || 0);
}

async function signStoragePath(path: string | null, expiresIn = 3600) {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  if (!SUPABASE_URL || !SERVICE_KEY) return null;
  const cleanPath = path.replace(/^\/+/, "");
  try {
    const response = await fetch(`${SUPABASE_URL}/storage/v1/object/sign/${STORAGE_BUCKET}/${cleanPath}`, {
      method: "POST",
      headers: {
        apikey: SERVICE_KEY,
        Authorization: `Bearer ${SERVICE_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ expiresIn }),
      cache: "no-store",
    });
    if (!response.ok) return null;
    const data = (await response.json()) as { signedURL?: string; signedUrl?: string };
    const signed = data.signedURL || data.signedUrl;
    if (!signed) return null;
    return signed.startsWith("http") ? signed : `${SUPABASE_URL}/storage/v1${signed.startsWith("/") ? "" : "/"}${signed}`;
  } catch {
    return null;
  }
}

async function mapCreator(row: DbCreator): Promise<MarketplaceCreator> {
  const followers = Number(row.followers || 0);
  const engagement = Number(row.engagement_rate || 0);
  const [image, sampleVideo] = await Promise.all([
    signStoragePath(row.profile_photo_url),
    signStoragePath(row.sample_video_url),
  ]);
  const category = row.category || "Creator";
  const city = row.city || row.state || "India";
  const handle = row.instagram_handle ? (row.instagram_handle.startsWith("@") ? row.instagram_handle : `@${row.instagram_handle}`) : "";
  return {
    slug: row.public_slug || row.id,
    name: row.full_name,
    handle,
    category,
    city,
    languages: row.languages || [],
    reach: formatReach(followers),
    followers,
    engagement: engagement ? `${engagement}%` : "—",
    verified: true,
    responseTime: row.availability_note || "Managed by TTFM Creators",
    image: image || "/creators/creator-placeholder.svg",
    sampleVideo: sampleVideo || undefined,
    bio: row.ai_summary || `${category} creator available for approved personal and commercial enquiries through TTFM Creators.`,
    tags: [...new Set([category, city, ...(row.services || []).slice(0, 4)])],
    services: buildServices(row),
  };
}

function dbConfigured() {
  return Boolean(SUPABASE_URL && SERVICE_KEY);
}

async function fetchRows(query: string): Promise<DbCreator[]> {
  if (!SUPABASE_URL || !SERVICE_KEY) return [];
  const response = await fetch(`${SUPABASE_URL}/rest/v1/creators_onboarding?${query}`, {
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
    },
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Creator DB request failed: ${response.status}`);
  return (await response.json()) as DbCreator[];
}

export async function getPublishedMarketplaceCreators(): Promise<MarketplaceCreator[]> {
  if (!dbConfigured()) return [];
  const select = [
    "id","full_name","instagram_handle","city","state","category","languages","followers","engagement_rate","services",
    "personal_video_rate_inr","birthday_rate_inr","video_call_rate_inr","instagram_story_rate_inr","reel_rate_inr","collab_reel_rate_inr",
    "store_visit_rate_inr","event_appearance_rate_inr","brand_campaign_rate_note","availability_note","ai_summary","profile_photo_url","sample_video_url","public_slug","status",
  ].join(",");
  const rows = await fetchRows(`select=${select}&status=eq.published&public_display_consent=eq.true&public_slug=not.is.null&order=published_at.desc&limit=500`);
  return Promise.all(rows.map(mapCreator));
}

export async function getPublishedMarketplaceCreator(slug: string): Promise<MarketplaceCreator | null> {
  if (!dbConfigured()) return null;
  const select = [
    "id","full_name","instagram_handle","city","state","category","languages","followers","engagement_rate","services",
    "personal_video_rate_inr","birthday_rate_inr","video_call_rate_inr","instagram_story_rate_inr","reel_rate_inr","collab_reel_rate_inr",
    "store_visit_rate_inr","event_appearance_rate_inr","brand_campaign_rate_note","availability_note","ai_summary","profile_photo_url","sample_video_url","public_slug","status",
  ].join(",");
  const rows = await fetchRows(`select=${select}&status=eq.published&public_display_consent=eq.true&public_slug=eq.${encodeURIComponent(slug)}&limit=1`);
  return rows[0] ? mapCreator(rows[0]) : null;
}

export function isMarketplaceDatabaseConfigured() {
  return dbConfigured();
}
