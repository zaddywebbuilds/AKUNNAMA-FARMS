import type { NextConfig } from "next";
import path from "node:path";

// Set when the site is served from a sub-folder (e.g. GitHub Pages project
// pages). Leave unset for a custom domain.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  ...(basePath ? { basePath, assetPrefix: basePath } : {}),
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
