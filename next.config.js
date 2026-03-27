/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // World App / MiniKit headers
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'ALLOWALL' },
          { key: 'Content-Security-Policy', value: "frame-ancestors 'self' https://worldcoin.org https://*.worldcoin.org" },
        ],
      },
    ]
  },
}

module.exports = nextConfig
