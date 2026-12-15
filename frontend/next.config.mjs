/** @type {import('next').NextConfig} */
const nextConfig = {
  skipTrailingSlashRedirect: true,
  images: {
    unoptimized: true,
  },
  async rewrites() {
    const backend = process.env.BACKEND_URL || 'http://127.0.0.1:8000'
    return [
      {
        source: '/media/:path*',
        destination: `${backend}/media/:path*`,
      },
    ]
  },
}

export default nextConfig
