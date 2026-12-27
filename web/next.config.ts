import type { NextConfig } from "next";

// GitHub Pages などサブフォルダに置くときは BASE_PATH=/リポジトリ名 を付けて作る
const basePath = process.env.BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  images: { unoptimized: true },
  turbopack: { root: "../" },
};

export default nextConfig;
