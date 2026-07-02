/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    // Lint separately in CI; keep production builds deterministic.
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
