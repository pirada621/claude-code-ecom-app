import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Old or generic entry points all land on the product listing. Temporary (307)
  // so they can be repointed once dedicated pages exist; query strings such as
  // `?q=` are passed through.
  async redirects() {
    return [
      { source: "/search", destination: "/products", permanent: false },
      { source: "/collections", destination: "/products", permanent: false },
      { source: "/collections/featured", destination: "/products", permanent: false },
      { source: "/collections/trending", destination: "/products", permanent: false },
    ];
  },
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
