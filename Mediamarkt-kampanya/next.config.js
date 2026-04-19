const path = require("path");

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [
      { source: "/cart", destination: "/checkout", permanent: true },
    ];
  },
  productionBrowserSourceMaps: false,
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cms-images.mmst.eu"
      },
      {
        protocol: "https",
        hostname: "assets.mmsrg.com"
      }
    ]
  },
  sassOptions: {
    includePaths: [path.join(__dirname, "src/styles")],
    prependData: `@import "./base.scss";`
  }
};

module.exports = nextConfig;
