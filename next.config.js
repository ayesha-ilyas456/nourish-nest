/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  webpack(config, { isServer }) {
    if (isServer) {
      config.resolve.alias['firebase/auth'] = false;
    }
    return config;
  },
}

module.exports = nextConfig
