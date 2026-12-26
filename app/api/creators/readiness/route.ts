export const dynamic = "force-dynamic";
export async function GET() {
  const database = Boolean(process.env.SUPABASE_URL && (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY));
  const applicationIntake = Boolean(process.env.CREATOR_APPLICATION_WEBHOOK_URL);
  const bookingIntake = Boolean(process.env.CREATOR_REQUEST_WEBHOOK_URL);
  const payments = Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET && process.env.RAZORPAY_WEBHOOK_SECRET);
  return Response.json({
    ok: true,
    site: "ttfm-creators",
    capabilities: { databaseConfigured: database, applicationsConfigured: applicationIntake, bookingsConfigured: bookingIntake, paymentsConfigured: payments,
      creatorAccountsConfigured: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
      verificationBackendConfigured: database,
      socialDiscoveryConfigured: Boolean(process.env.META_IG_BUSINESS_USER_ID && process.env.META_BUSINESS_DISCOVERY_TOKEN),
      whatsappOutboundConfigured: Boolean(process.env.META_WHATSAPP_ACCESS_TOKEN && process.env.META_WHATSAPP_PHONE_NUMBER_ID),
      creatorOutreachWebhookConfigured: Boolean(process.env.CREATOR_OUTREACH_WEBHOOK_URL)
    },
    message: "Configured flags indicate presence of credentials, not downstream service health.",
  }, { headers: { "cache-control": "no-store" } });
}
