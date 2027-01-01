"use client";

import { useEffect, useState } from "react";
import { flushOfflineQueue, readQueue, supabase } from "@/lib/offlineQueue";

export default function SyncStrip() {
  const [online, setOnline] = useState(true);
  const [queued, setQueued] = useState(0);
  const [syncing, setSyncing] = useState(false);

  const refresh = () => {
    setOnline(typeof navigator !== "undefined" ? navigator.onLine : true);
    setQueued(readQueue().length);
  };

  useEffect(() => {
    refresh();
    window.addEventListener("online", refresh);
    window.addEventListener("offline", refresh);
    const id = setInterval(refresh, 4000);
    return () => {
      window.removeEventListener("online", refresh);
      window.removeEventListener("offline", refresh);
      clearInterval(id);
    };
  }, []);

  async function handleSync() {
    setSyncing(true);
    await flushOfflineQueue();
    refresh();
    setSyncing(false);
  }

  const hasPending = !online || queued > 0;

  return (
    <div
      className={`border-b text-xs font-medium ${
        hasPending
          ? "bg-[#FFFBEB] text-[#92400E] border-[#FCD34D] dark:bg-[#1C1917] dark:text-[#F5D08A] dark:border-[#4D3A17]"
          : "bg-[#EFECE6] text-[#292524] border-[#D6D3CD] dark:bg-[#1D1511] dark:text-[#D5C3B3] dark:border-[#3A2B22]"
      }`}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-1.5 flex items-center justify-between gap-2">
        <span className="flex items-center gap-2">
          <span
            className={`inline-block h-2 w-2 rounded-full ${
              hasPending ? "bg-[#D97706]" : "bg-[#059669]"
            }`}
            aria-hidden="true"
          />
          <span>
            {online ? "Online" : "Offline Ready"} &middot;{" "}
            {supabase ? "Cloud Sync" : "Local Mode"} &middot;{" "}
            <span className="font-mono tabular-nums">
              {queued > 0 ? `${queued} queued` : "All synced"}
            </span>
          </span>
        </span>
        {queued > 0 && online && (
          <button
            type="button"
            onClick={handleSync}
            disabled={syncing}
            className="rounded-md px-2.5 py-0.5 bg-[#003654] hover:bg-[#002840] text-white font-semibold transition disabled:opacity-60"
          >
            {syncing ? "Syncing..." : "Sync Now"}
          </button>
        )}
      </div>
    </div>
  );
}
