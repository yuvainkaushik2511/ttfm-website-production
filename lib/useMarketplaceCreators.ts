"use client";

import { useEffect, useState } from "react";
import { marketplaceCreators, type MarketplaceCreator } from "@/data/creatorMarketplace";

interface CreatorFeedState {
  creators: MarketplaceCreator[];
  loading: boolean;
  source: "database" | "demo" | "unconfigured" | "unknown";
}

export function useMarketplaceCreators(): CreatorFeedState {
  const [creators, setCreators] = useState<MarketplaceCreator[]>(
    process.env.NODE_ENV === "production" ? [] : marketplaceCreators
  );
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState<CreatorFeedState["source"]>("unknown");

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/creators", { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Creator feed failed: ${response.status}`);
        return response.json() as Promise<{ creators?: MarketplaceCreator[]; source?: CreatorFeedState["source"] }>;
      })
      .then((data) => {
        if (Array.isArray(data.creators)) setCreators(data.creators);
        if (data.source) setSource(data.source);
      })
      .catch((error) => {
        if ((error as Error).name !== "AbortError") console.error("[TTFM Creators] feed error", error);
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, []);

  return { creators, loading, source };
}
