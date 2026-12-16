import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Product and editorial photography is served from Picsum until the real
    // asset pipeline exists.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "picsum.photos",
        pathname: "/seed/**",
      },
      {
        protocol: "https",
        hostname: "fastly.picsum.photos",
      },
    ],
  },
};

export default nextConfig;
