import type { NextConfig } from "next";
const config: NextConfig = {
  output: process.env.CENT_STANDALONE === "1" ? "standalone" : undefined,
  devIndicators: false,
  poweredByHeader: false,
  outputFileTracingIncludes: { "/*": ["./data/seed.json"] },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
};
export default config;
