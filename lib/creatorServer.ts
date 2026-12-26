import "server-only";

export function creatorDb() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return null;
  return { url: url.replace(/\/$/, ""), key };
}

export function dbHeaders(key: string, extra: HeadersInit = {}) {
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    "content-type": "application/json",
    ...extra,
  };
}

export async function verifiedCustomer(request: Request, db: NonNullable<ReturnType<typeof creatorDb>>) {
  const authorization = request.headers.get("authorization") || "";
  if (!/^Bearer [A-Za-z0-9_.-]+$/.test(authorization)) return null;
  const token = authorization.slice(7);
  try {
    const response = await fetch(`${db.url}/auth/v1/user`, {
      headers: { apikey: db.key, Authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(7000),
    });
    if (!response.ok) return null;
    const data = (await response.json()) as { id?: string; email?: string };
    return data.id && /^[0-9a-f-]{36}$/i.test(data.id) ? { id: data.id, email: data.email || "" } : null;
  } catch {
    return null;
  }
}

export async function creatorSelect<T>(db: NonNullable<ReturnType<typeof creatorDb>>, table: string, query: string): Promise<T[]> {
  const response = await fetch(`${db.url}/rest/v1/${table}?${query}`, {
    headers: dbHeaders(db.key), cache: "no-store", signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`Database query failed: ${response.status}`);
  return (await response.json()) as T[];
}
