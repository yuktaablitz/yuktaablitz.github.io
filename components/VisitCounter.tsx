"use client";

import { useEffect, useState } from "react";

/** Counts one visit per browser session through /api/views (Upstash Redis). Hidden if the API is off. */
export function VisitCounter() {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("counted") === "1";
    } catch {}
    fetch("/api/views", { method: seen ? "GET" : "POST" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { count: number | null } | null) => {
        if (d?.count) {
          setCount(d.count);
          try {
            sessionStorage.setItem("counted", "1");
          } catch {}
        }
      })
      .catch(() => {});
  }, []);

  if (!count) return null;
  return <span>{count.toLocaleString("en-US")} visits so far.</span>;
}
