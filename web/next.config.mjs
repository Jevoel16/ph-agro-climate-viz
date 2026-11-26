/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // On Vercel the root vercel.json routes /api to the FastAPI service; locally, uvicorn does that job
  async rewrites() {
    if (process.env.VERCEL) return [];
    return [{ source: "/api/:path*", destination: "http://127.0.0.1:4113/api/:path*" }];
  },
};

export default nextConfig;
