/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ["firebase-admin", "pdfkit"],
  outputFileTracingIncludes: { "/api/cv": ["./node_modules/@fontsource/poppins/files/poppins-latin-*-normal.woff"] },
  experimental: { serverActions: { bodySizeLimit: "3mb" } },
};
export default nextConfig;
