import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "standalone",
  async redirects() {
    // The shakshuka recipe was renamed from a misspelled id; keep old links working.
    return [{ source: "/recipes/shashuka", destination: "/recipes/shakshuka", permanent: true }];
  },
};

export default nextConfig;
