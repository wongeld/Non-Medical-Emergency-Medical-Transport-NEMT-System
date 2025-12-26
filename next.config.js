/** @type {import('next').NextConfig} */
const nextConfig = {
  // Add trailing slashes to URLs so they work with static hosting
  trailingSlash: true,

  // Disable image optimization for static export compatibility
  images: {
    unoptimized: true,
  },

  // Allow build even if ESLint has errors
  eslint: {
    ignoreDuringBuilds: true,
  },

  // Allow build even if TypeScript has errors
  typescript: {
    ignoreBuildErrors: true,
  },
  output: "standalone",
};

module.exports = nextConfig;
