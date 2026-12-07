"use client";

import { createBrowserClient } from "@supabase/ssr";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import type { Database } from "@/lib/supabase/database.types";

export function createClient() {
  const config = getSupabasePublicConfig();
  if (!config) throw new Error("Supabase URL and publishable key are required.");
  return createBrowserClient<Database>(config.url, config.publishableKey);
}
