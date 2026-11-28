import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Knowledge-base markdown is read at runtime by the RAG API route.
  outputFileTracingIncludes: { "/api/chat": ["./knowledge-base/**/*", "./.rag/**/*"] },
  images: { formats: ["image/avif", "image/webp"] },
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};
export default nextConfig;
