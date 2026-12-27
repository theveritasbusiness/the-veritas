const path = require("path");

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  compiler: {
    removeConsole: process.env.NODE_ENV === "production"
  },
  async redirects() {
    return [
      {
        source: "/science",
        destination: "/tech",
        permanent: true
      }
    ];
  },
  webpack: (config) => {
    config.resolve.alias["react-router-dom"] = path.resolve(
      __dirname,
      "src/lib/router.js"
    );
    return config;
  }
};

module.exports = nextConfig;
