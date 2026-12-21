import type { NextConfig } from "next";
import { PHASE_PRODUCTION_SERVER } from "next/constants";

export default function config(phase: string): NextConfig {
  return {
    // Only the optional local `next start` preview reads the server build.
    output: phase === PHASE_PRODUCTION_SERVER ? undefined : "export",
    images: { unoptimized: true },
    basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
    devIndicators: false,
  };
}
