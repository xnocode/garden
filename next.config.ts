import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  reactStrictMode: false,
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return [
      {
        source:
          "/:path((?!api|_next|notes|content-assets|favicon\\.svg|icon-.*|apple-touch-icon\\.png|manifest\\.webmanifest|opengraph-image|sitemap\\.xml|robots\\.txt|sw\\.js).*)",
        destination: "/",
      },
    ];
  },
};

export default nextConfig;
