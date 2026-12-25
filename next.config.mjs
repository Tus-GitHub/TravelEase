/**
 * Content-Security-Policy. Pages are cached/prerendered (ISR), so a per-request nonce is not possible;
 * Next's own inline bootstrap scripts and the theme-init script need 'unsafe-inline'. Everything else is locked down:
 * no external scripts, no plugins, no framing by other sites, no <base> hijack, XHR/fetch only to our own origin.
 * Images allow https: because admins can paste image URLs and map tiles load from OpenStreetMap.
 */
const policy = (framing) => [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "worker-src 'self'",
  "manifest-src 'self'",
  "frame-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  `frame-ancestors ${framing}`,
].join("; ");

// Our own pages may show each other: the walk-in street opens them in a window, and the page editor previews drafts.
const framing = (allowed) => [
  { key: "Content-Security-Policy", value: policy(allowed ? "'self'" : "'none'") },
  { key: "X-Frame-Options", value: allowed ? "SAMEORIGIN" : "DENY" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // AVIF is far smaller than WebP for photos; browsers without it fall back to WebP.
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**/image/upload/**",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  async redirects() {
    // The old address of the street. TS Labs and saved links may still use it.
    return [{ source: "/hifi", destination: "/walk", permanent: false }];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          ...framing(true),
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self)" },
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
        ],
      },
      // Nothing may show the staff screens or the API in a window, not even our own pages.
      { source: "/(admin|drive|api)", headers: framing(false) },
      { source: "/(admin|drive|api)/:path*", headers: framing(false) },
    ];
  },
};

export default nextConfig;
