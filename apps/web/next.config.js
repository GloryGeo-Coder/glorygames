// apps/web/next.config.js

const path = require("path");

/** @type {import("next").NextConfig} */
const nextConfig = {
  // The isolated practice window can read these public game assets with no credentials.
  async headers() {
    return ["/games/sky-temple-3d-rise-of-the-relic-master/preview3d/:path*", "/games/brick-blaster/game.json"].map(source => ({
      source, headers: [{ key: "Access-Control-Allow-Origin", value: "*" }],
    }));
  },
  async redirects() {
    return [
      { source: "/games/space-pilot-platformer/original-route", destination: "/games/space-pilot-platformer/original-route.html", permanent: true },
      { source: "/games/sky-temple-3d-rise-of-the-relic-master/preview3d", destination: "/games/sky-temple-3d-rise-of-the-relic-master/preview3d/launch.html", permanent: true },
    ];
  },
  async rewrites() {
    return { beforeFiles: [{ source: "/play/brick-playground-3d", destination: "/play/brick-playground-3d.html" }] };
  },

  turbopack: {
    root: path.resolve(__dirname),
  },

  webpack: (config) => {
    config.experiments = {
      ...(config.experiments || {}),
      asyncWebAssembly: true,
    };

    config.module.rules.push({
      test: /\.wasm$/,
      type: "webassembly/async",
    });

    return config;
  },
};

module.exports = nextConfig;
