/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  ...(process.env.SELF_HOST_STANDALONE === "true" ? { output: "standalone" } : {}),
  serverExternalPackages: ["firebase-admin", "pdfkit"],
  outputFileTracingIncludes: { "/api/cv": ["./node_modules/@fontsource/poppins/files/poppins-latin-*-normal.woff"] },
  // Only provider verification filenames are rewritten; existing pages and assets remain unchanged.
  async rewrites() {
    return [
      { source: '/:filename(google[A-Za-z0-9_-]{1,100}\\.html)', destination: '/api/integration-verification/:filename' },
      { source: '/BingSiteAuth.xml', destination: '/api/integration-verification/BingSiteAuth.xml' },
    ];
  },
  // Preserve existing external embeds; do not impose an untested CSP on the live site.
  async headers() {
    return [
      { source: '/:path*', headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      ] },
      { source: '/api/cron/:path*', headers: [{ key: 'Cache-Control', value: 'private, no-store' }, { key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
      { source: '/api/admin/:path*', headers: [
        { key: 'Cache-Control', value: 'private, no-store' },
        { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
      ] },
      { source: '/admin/:path*', headers: [
        { key: 'Cache-Control', value: 'private, no-store' },
        { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
      ] },
    ];
  },
  experimental: { serverActions: { bodySizeLimit: "3mb" } },
};
export default nextConfig;
