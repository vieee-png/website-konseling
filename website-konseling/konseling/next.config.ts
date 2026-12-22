import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // PGlite memuat berkas WASM sendiri, jadi jangan ikut di-bundle.
  serverExternalPackages: ["@electric-sql/pglite", "pg"],
  // Netlify memakai DATABASE_URL, jadi database lokal tidak perlu ikut dan ukuran server tetap kecil.
  outputFileTracingExcludes: process.env.NETLIFY ? { "/*": ["./node_modules/@electric-sql/**/*"] } : {},
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "same-origin" },
          { key: "Permissions-Policy", value: "camera=(self), microphone=(self)" },
        ],
      },
    ];
  },
};

export default nextConfig;
