import type { MetadataRoute } from "next";
import {siteUrl} from "@/lib/siteUrl";
import { marketplaceCreators } from "@/data/creatorMarketplace";
import { getPublishedMarketplaceCreators, isMarketplaceDatabaseConfigured } from "@/lib/creatorMarketplaceDb";

const SITE_URL = siteUrl;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: new Date(), changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/creators`, lastModified: new Date(), changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/creators/join`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/creators/brands`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/creators/ugc`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.75 },
    { url: `${SITE_URL}/creators/media-kit`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.65 },
    { url: `${SITE_URL}/creators/content-studio`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.65 },
    { url: `${SITE_URL}/creators/analytics`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.65 },
    { url: `${SITE_URL}/creators/workspace`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.55 },
    { url: `${SITE_URL}/creators/campaign-planner`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.65 },
    { url: `${SITE_URL}/creators/talent-management`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.75 },
    { url: `${SITE_URL}/creators/promotion`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.55 },
    { url: `${SITE_URL}/creators/privacy`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/creators/terms`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/privacy-policy`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/terms`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.3 },
  ];

  let creators = marketplaceCreators.filter((creator) => creator.verified);
  if (isMarketplaceDatabaseConfigured()) {
    try {
      creators = await getPublishedMarketplaceCreators();
    } catch (error) {
      console.error("[TTFM Creators] sitemap creator fetch failed", error);
      creators = [];
    }
  } else if (process.env.NODE_ENV === "production") {
    creators = [];
  }

  const creatorRoutes: MetadataRoute.Sitemap = creators.map((creator) => ({
    url: `${SITE_URL}/creators/talent/${creator.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.75,
  }));

  return [...staticRoutes, ...creatorRoutes];
}
