import { marketplaceCreators } from "@/data/creatorMarketplace";
import {
  getPublishedMarketplaceCreator,
  getPublishedMarketplaceCreators,
  isMarketplaceDatabaseConfigured,
} from "@/lib/creatorMarketplaceDb";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const slug = url.searchParams.get("slug")?.trim();
  const configured = isMarketplaceDatabaseConfigured();

  if (configured) {
    try {
      if (slug) {
        const creator = await getPublishedMarketplaceCreator(slug);
        if (!creator) return Response.json({ ok: false, creator: null }, { status: 404 });
        return Response.json({ ok: true, source: "database", creator });
      }
      const creators = await getPublishedMarketplaceCreators();
      return Response.json({ ok: true, source: "database", creators });
    } catch (error) {
      console.error("[TTFM Creators] marketplace database error", error);
      return Response.json({ ok: false, error: "Creator directory is temporarily unavailable." }, { status: 503 });
    }
  }

  // Never present seed/demo profiles as real approved listings in production.
  if (process.env.NODE_ENV === "production") {
    return Response.json({ ok: true, source: "unconfigured", creators: [] });
  }

  if (slug) {
    const creator = marketplaceCreators.find((item) => item.slug === slug) ?? null;
    return creator
      ? Response.json({ ok: true, source: "demo", creator })
      : Response.json({ ok: false, creator: null }, { status: 404 });
  }
  return Response.json({ ok: true, source: "demo", creators: marketplaceCreators });
}
