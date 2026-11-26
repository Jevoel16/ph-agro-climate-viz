// NEXT_PUBLIC_ values are baked in at build time, so a Vercel build without the API URL would ship a site that calls localhost
if (process.env.VERCEL && !process.env.NEXT_PUBLIC_API_URL) {
  throw new Error("NEXT_PUBLIC_API_URL is not set. Add it in Vercel → Settings → Environment Variables.");
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
};

export default nextConfig;
