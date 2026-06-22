/** @type {import('next').NextConfig} */
const nextConfig = {
  // Required: prevents Next.js from bundling mongoose for the serverless runtime.
  // Without this, native bindings and connection caching break on Vercel.
  serverExternalPackages: ['mongoose'],
};

export default nextConfig;
