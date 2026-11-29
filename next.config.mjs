/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ["firebase-admin"],
  experimental: { serverActions: { bodySizeLimit: "3mb" } },
};
export default nextConfig;
