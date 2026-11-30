/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    const mediaCacheHeaders = [
      {
        key: "Cache-Control",
        value: "public, max-age=86400, stale-while-revalidate=604800",
      },
    ];

    return [
      { source: "/hero/:path*", headers: mediaCacheHeaders },
      { source: "/inspiration/:path*", headers: mediaCacheHeaders },
      { source: "/model/:path*", headers: mediaCacheHeaders },
      { source: "/scent/:path*", headers: mediaCacheHeaders },
      { source: "/logo.png", headers: mediaCacheHeaders },
      { source: "/gallery/videos/:path*", headers: mediaCacheHeaders },
    ];
  },
};

module.exports = nextConfig;
