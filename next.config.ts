import type { NextConfig } from "next";

const securityHeaders = [
  // Nadie puede meter la web en un marco para robar clics
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  images: {
    // AVIF primero (más liviano), WebP para navegadores sin soporte
    formats: ["image/avif", "image/webp"],
    // Los anchos que TMDB ya tiene hechos (ver lib/catalog-image-loader.ts)
    imageSizes: [32, 48, 64, 92, 185, 342, 500],
    deviceSizes: [780, 1280, 1920, 3840],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "image.tmdb.org",
      },
      {
        protocol: "https",
        hostname: "*.mzstatic.com",
      },
    ],
  },
};

export default nextConfig;
