import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

/**
 * The Content-Security-Policy is set per-request in `src/proxy.ts` (it carries a
 * fresh nonce). These are the static headers, applied to every response
 * including the assets the proxy matcher skips.
 */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  },
  ...(isProd
    ? [
        {
          key: "Strict-Transport-Security",
          value: "max-age=63072000; includeSubDomains; preload",
        },
      ]
    : []),
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  compress: true,
  // Native / binary deps used only on the server — keep them out of the bundle
  // so their binary path resolution keeps working.
  serverExternalPackages: ["sharp", "ffmpeg-static"],
  experimental: {
    // Media uploads go through a Server Action; the default cap is 1 MB.
    // Matches the video size limit in src/lib/media/validate.ts.
    serverActions: { bodySizeLimit: "220mb" },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    // Local uploads are served from /uploads; remote patterns added when a CDN is introduced.
    remotePatterns: [],
  },
  async headers() {
    // Uploaded media (/uploads/*) sets its own caching in the route handler.
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
