import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    agentUpgrade: "security",
  },
  allowedDevOrigins: [
    'localhost:3002',
    '127.0.0.1:3002',
    '192.168.15.5:3002',
    '192.168.15.10:3002',
    '172.16.181.233:3002',
    '*.loca.lt'
  ],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "X-XSS-Protection",
            value: "1; mode=block",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(self), geolocation=(self)",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "X-MVP29-Intellectual-Property",
            value: "Autoria e Direito Intelectual: Marcus Vinicius Mattos de Pinho (MVP HOLDING | MVP29-PROD-002 - NASA STACK BRASIL 2026)",
          },
        ],
      },
    ];
  },
};

export default nextConfig;

