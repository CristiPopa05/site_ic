import "server-only";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

let client: NeonQueryFunction<false, false> | null = null;

/**
 * Conexiunea la Neon (prin HTTPS, potrivită pentru serverless).
 * Întoarce null dacă DATABASE_URL lipsește, ca site-ul să meargă și fără bază de date.
 */
export function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  client ??= neon(url);
  return client;
}
