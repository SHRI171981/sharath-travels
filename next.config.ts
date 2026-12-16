import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The site is a static export: it is served as plain files, and the "backend" is the
  // in-browser mock in lib/mock (no server needed).
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
