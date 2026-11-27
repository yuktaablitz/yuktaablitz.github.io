import type { NextConfig } from "next";

// STATIC_PREVIEW=1 produces a plain static export (no API routes) for previews.
const isPreview = process.env.STATIC_PREVIEW === "1";

const config: NextConfig = {
  ...(isPreview ? { output: "export", trailingSlash: true, ...(process.env.RELATIVE_ASSETS === "1" ? { assetPrefix: "." } : {}) } : {}),
  images: isPreview
    ? { unoptimized: true }
    : { remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }] },
};

export default config;
