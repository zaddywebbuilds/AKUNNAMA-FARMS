import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  // Static export: the whole site builds to /out and can be hosted on
  // GitHub Pages, Netlify, Vercel or any plain static web server.
  output: "export",
  trailingSlash: true,
  images: {
    // Responsive WebP derivatives are generated ahead of time in /public/assets,
    // so the built-in optimizer (which needs a server) is not used.
    unoptimized: true,
  },
  turbopack: {
    // Keeps the workspace root at this project, not the home directory.
    root: path.resolve("."),
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
