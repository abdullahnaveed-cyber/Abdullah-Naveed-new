/** Explicit verification links take precedence. Only infer a regular Coursera course URL. */
export function credentialVerification(issuer: string, credentialId: string, explicitLink: string): { href: string; coursera: boolean } | null {
  const link = explicitLink.trim();
  if (link) {
    try {
      const url = new URL(link);
      if (url.protocol !== 'https:' || url.username || url.password || !url.hostname) return null;
      const host = url.hostname.toLowerCase();
      return { href: url.href, coursera: host === 'coursera.org' || host.endsWith('.coursera.org') };
    } catch { return null; }
  }
  const id = credentialId.trim();
  if (!/\bcoursera\b/i.test(issuer) || !/^[A-Za-z0-9]{6,64}$/.test(id)) return null;
  return { href: `https://www.coursera.org/verify/${encodeURIComponent(id)}`, coursera: true };
}
