import { isIP } from 'node:net';
import type { Request } from 'express';

/**
 * Where the visitor's own address arrives. Cloudflare sets this header on every request it
 * proxies and overwrites any value the visitor sent, and the web app passes it on through both
 * its `/v1` rewrite and its server-side API calls. `X-Forwarded-For` is not used: its leftmost
 * entry is whatever the visitor chose to put there.
 *
 * Only as trustworthy as the rule that the origin answers Cloudflare alone. A request that
 * reaches the server some other way can set this header to anything, which lets it pick its own
 * rate-limit bucket - no worse than having no limit, and nothing here grants access on it.
 */
export const CLIENT_IP_HEADER = 'cf-connecting-ip';

export function clientIpFromRequest(request: Pick<Request, 'headers' | 'ip'>): string | undefined {
  const header = request.headers[CLIENT_IP_HEADER];
  const forwarded = (Array.isArray(header) ? header[0] : header)?.trim();
  if (forwarded && isIP(forwarded) !== 0) {
    return forwarded;
  }

  return request.ip;
}
