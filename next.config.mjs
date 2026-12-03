/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  experimental: { agentUpgrade: "security" },
  allowedDevOrigins: ['10.134.83.148'],
  async redirects() {
    return [
      { source: "/tv", destination: "/series", permanent: true },
      { source: "/tv/:id", destination: "/series/:id", permanent: true },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "image.tmdb.org",
        pathname: "/t/p/**",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "www.themoviedb.org",
        pathname: "/assets/**",
      },
    ],
  },
};

export default nextConfig;
