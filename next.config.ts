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
    'localhost:3003',
    '127.0.0.1:3003',
    '192.168.15.5:3002',
    '192.168.15.10:3002',
    '192.168.15.5:3003',
    '192.168.15.10:3003',
    '172.16.181.233:3002',
    '172.16.181.233:3003',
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
            value: "SAMEORIGIN",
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
            value: "camera=(), microphone=(self), geolocation=(self), autoplay=(self \"https://www.youtube.com\" \"https://*.nasa.gov\")",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "Content-Security-Policy",
            value: "default-src 'self'; connect-src 'self' https://*.nasa.gov https://images-api.nasa.gov https://images-assets.nasa.gov https://svs.gsfc.nasa.gov https://api.wheretheiss.at https://*.alaska.edu; img-src 'self' data: blob: https://*.nasa.gov https://images-assets.nasa.gov https://svs.gsfc.nasa.gov https://i.ytimg.com https://*.ytimg.com; media-src 'self' data: blob: https://*.nasa.gov https://images-assets.nasa.gov https://svs.gsfc.nasa.gov; frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com https://*.nasa.gov https://svs.gsfc.nasa.gov; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; frame-ancestors 'self'; base-uri 'self'; form-action 'self';",
          },
          {
            key: "X-NASA-Cybersecurity-Framework",
            value: "NASA-NPR-2810.1F | NIST-SP-800-53-Rev5 | NIST-SP-800-207-ZeroTrust | NASA-SPD-41a-OpenScience",
          },
          {
            key: "X-AI-Anti-Hallucination-Guardrail",
            value: "NIST-AI-RMF-1.0 | NIST-AI-600-1 | Deterministic-Ground-Truth-RAG-Only",
          },
          {
            key: "X-W3C-Sustainability-Profile",
            value: "W3C-WSG-1.0 | Zero-Idle-GPU | Pure-SVG-Canvas-WebGL-EcoMode",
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

