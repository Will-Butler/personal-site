/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return {
      fallback: [
        {
          source: '/:any*',
          destination: '/',
        },
      ],
    };
  },
};

export default nextConfig;
