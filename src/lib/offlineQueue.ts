import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase: SupabaseClient | null =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

export type QueueItem = {
  event_uuid: string;
  table: "vendor_requests" | "supplier_quotes" | "matches" | "pack_checks";
  payload: Record<string, unknown>;
  created_at: string;
};

const STORAGE_KEY = "carboniq_v2_offline_queue";

function makeUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function readQueue(): QueueItem[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

export async function enqueueOrSend(
  table: QueueItem["table"],
  payload: Record<string, unknown>
): Promise<{ synced: boolean; event_uuid: string }> {
  const event_uuid = makeUuid();
  const row = { ...payload, event_uuid };

  if (supabase && typeof navigator !== "undefined" && navigator.onLine) {
    const { error } = await supabase
      .from(table)
      .upsert(row, { onConflict: "event_uuid", ignoreDuplicates: true });
    if (!error) return { synced: true, event_uuid };
  }

  const queue = readQueue();
  queue.push({ event_uuid, table, payload: row, created_at: new Date().toISOString() });
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(queue));
  }
  return { synced: false, event_uuid };
}

export async function flushOfflineQueue(): Promise<{ flushed: number; remaining: number }> {
  const queue = readQueue();
  if (!supabase || !queue.length || (typeof navigator !== "undefined" && !navigator.onLine)) {
    return { flushed: 0, remaining: queue.length };
  }

  const failed: QueueItem[] = [];
  let flushed = 0;

  for (const item of queue) {
    const { error } = await supabase
      .from(item.table)
      .upsert(item.payload, { onConflict: "event_uuid", ignoreDuplicates: true });
    if (error) failed.push(item);
    else flushed++;
  }

  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(failed));
  }
  return { flushed, remaining: failed.length };
}
