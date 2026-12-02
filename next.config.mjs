/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ["firebase-admin", "pdfkit"],
  outputFileTracingIncludes: { "/api/cv": ["./node_modules/@fontsource/poppins/files/poppins-latin-*-normal.woff"] },
  // Only provider verification filenames are rewritten; existing pages and assets remain unchanged.
  async rewrites() {
    return [
      { source: '/:filename(google[A-Za-z0-9_-]{1,100}\\.html)', destination: '/api/integration-verification/:filename' },
      { source: '/BingSiteAuth.xml', destination: '/api/integration-verification/BingSiteAuth.xml' },
    ];
  },
  experimental: { serverActions: { bodySizeLimit: "3mb" } },
};
export default nextConfig;
