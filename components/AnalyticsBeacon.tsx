"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { initAnalytics, noteAnalyticsPath } from "@/lib/analytics";

/**
 * Mount once in the root layout. Tracks page views, dwell time and clicks
 * without blocking rendering. Skips /intern-stats itself.
 */
export function AnalyticsBeacon() {
  const pathname = usePathname();

  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    if (!pathname) return;
    noteAnalyticsPath(pathname);
  }, [pathname]);

  return null;
}
