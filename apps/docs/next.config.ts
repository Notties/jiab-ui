import { networkInterfaces } from "node:os";
import type { NextConfig } from "next";

const ownAddresses = Object.values(networkInterfaces()).flatMap((list) => list ?? []).filter((a) => a.family === "IPv4" && !a.internal).map((a) => a.address);

const nextConfig: NextConfig = {
  cacheComponents: true,
  // only affects `next dev`: phones on the same Wi-Fi can press buttons
  allowedDevOrigins: ownAddresses,
  partialPrefetching: true,
  // pages of the first version of this site. A #button at the end still lands on its card
  redirects: async () => [
    ...["/basics", "/forms", "/web"].map((source) => ({ source, destination: "/components", permanent: false })),
    { source: "/screens", destination: "/examples/gift-draw", permanent: false },
    { source: "/examples", destination: "/examples/invite-form", permanent: false },
  ],
  transpilePackages: ["@jiab-ui/party-map", "@jiab-ui/react", "@jiab-ui/tokens"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
