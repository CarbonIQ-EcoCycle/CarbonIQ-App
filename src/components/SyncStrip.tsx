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

  return (
    <div
      className={`border-b text-xs font-medium ${
        !online || queued > 0
          ? "bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-900"
          : "bg-[#EEF6F2] text-[#193B33] border-[#D6E3DC] dark:bg-[#132924] dark:text-[#AEEDCB] dark:border-[#24483F]"
      }`}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-1.5 flex items-center justify-between">
        <span>
          {online ? "Online" : "Offline Ready"} | {supabase ? "Live Supabase" : "Supabase Not Configured"} |{" "}
          <span className="font-mono">
            {queued > 0 ? `${queued} queued` : "All synced"}
          </span>
        </span>
        {queued > 0 && online && (
          <button
            onClick={handleSync}
            disabled={syncing}
            className="rounded px-2.5 py-0.5 bg-[#306D52] text-white font-semibold"
          >
            {syncing ? "Syncing..." : "Sync Now"}
          </button>
        )}
      </div>
    </div>
  );
}
