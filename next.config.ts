import type { NextConfig } from "next";

const securityHeaders = [
  // Stop other sites embedding these pages in a frame (clickjacking).
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  images: {
    // `images.domains` was removed in Next 16 — remotePatterns is the replacement.
    remotePatterns: [
      { protocol: "https", hostname: "cdn.sanity.io" },
      { protocol: "https", hostname: "image.thum.io" },
    ],
    // Next 16 requires every non-default `quality` prop to be declared here.
    qualities: [75, 95, 100],
  },
};

export default nextConfig;
