import { getSql } from "./db";
import type { KodeLokalUserClaims } from "./sso";

export async function syncSsoUserToDatabase(
  claims: KodeLokalUserClaims
): Promise<string> {
  const sql = getSql();
  if (!sql) return claims.sub;
  try {
    await sql`insert into users (id, sub, email, name, app_role, picture)
      values (${claims.sub}, ${claims.sub}, ${claims.email}, ${claims.name}, ${claims.app_role}, ${claims.picture ?? null})
      on conflict (id) do update set email = excluded.email, name = excluded.name,
        app_role = excluded.app_role, picture = excluded.picture`;
    return claims.sub;
  } catch (err) {
    console.error("[sso] gagal sinkron user:", err instanceof Error ? err.message : err);
    return claims.sub;
  }
}
