import { analytics, analyticsOn } from "@/config/site";

/**
 * Counts visits, and nothing more.
 *
 * Cloudflare Web Analytics sets no cookies, stores no identifier for a
 * visitor and cannot follow anyone from one website to another, so the site
 * needs no consent banner and the privacy policy stays short. The beacon is
 * about 5 KB and is fetched after the page has rendered, which matters on the
 * 3G connections most buyers are reading this on.
 *
 * With no token set, nothing is rendered and no request is made.
 */
export function Analytics() {
  if (!analyticsOn) return null;
  return (
    <script
      defer
      src="https://static.cloudflareinsights.com/beacon.min.js"
      data-cf-beacon={JSON.stringify({ token: analytics.cloudflareToken })}
    />
  );
}
