export const isCreatorsDeployment =
  (process.env.VERCEL_PROJECT_PRODUCTION_URL || "").startsWith("ttfm-creators-main") ||
  process.env.TTFM_CREATORS_STANDALONE === "true";

export const siteUrl = process.env.TTFM_SITE_URL ||
  (isCreatorsDeployment ? "https://ttfm-creators-main.vercel.app" : "https://thetruefamemedia.com");
