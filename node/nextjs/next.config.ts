import type { NextConfig } from "next";

// In a Kendor sandbox the preview is served from its own host; Next only accepts dev requests
// (hot reload, /_next assets) from origins it knows.
const previewHost = process.env.KENDOR_PUBLIC_HOST;

const nextConfig: NextConfig = {
  allowedDevOrigins: previewHost ? [previewHost] : [],
};

export default nextConfig;
