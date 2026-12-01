import { neon } from "@neondatabase/serverless";

type Client = ReturnType<typeof neon>;

let client: Client | null = null;

export function getSql(): Client | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  if (!client) client = neon(url);
  return client;
}

export const adaDatabase = () => Boolean(process.env.DATABASE_URL);

export async function ambil<T>(query: unknown): Promise<T[]> {
  return (await query) as T[];
}
