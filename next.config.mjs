/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**" },
    ],
  },
  experimental: {
    // Server Actions are stable in 14.x; keep the bodySizeLimit generous for admin uploads.
    serverActions: {
      bodySizeLimit: "2mb",
    },
  },
};

export default nextConfig;
