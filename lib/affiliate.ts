/**
 * Affiliate link layer.
 *
 * Every outbound merchant link on the site goes through `affiliateUrl()`.
 * Amazon and eBay links are tagged here, server-side, with our own program
 * IDs (no third-party redirect). Every other retailer is left unchanged and
 * affiliated in the browser by Sovrn Commerce (VigLink): its script
 * (components/VigLink.tsx, inlined as Sovrn gives it) rewrites supported
 * merchant links when clicked. AFFILIATE_ENABLED is true while any of the
 * three is configured, so commission notices appear only while one is on.
 */

export type Network = 'direct';

/**
 * Sovrn Commerce (VigLink) publisher key. It is public (it ships in every page),
 * so a default lives here; NEXT_PUBLIC_VIGLINK_KEY overrides it, and setting
 * that to an empty value switches VigLink off at the next build.
 */
export const VIGLINK_KEY = (process.env.NEXT_PUBLIC_VIGLINK_KEY ?? '20be2ac7ea01bfc9ab29775bb26552ee').trim();

/**
 * Amazon Associates tracking ID (Associates Central AU -> Account -> your tag).
 * Public — it travels in plain sight on every outbound Amazon link — so a
 * default lives here; NEXT_PUBLIC_AMAZON_ASSOCIATE_TAG overrides it, and
 * setting that to an empty value stops tagging Amazon links.
 */
export const AMAZON_ASSOCIATE_TAG = (process.env.NEXT_PUBLIC_AMAZON_ASSOCIATE_TAG ?? 'nxtsmart-22').trim();

/**
 * eBay Partner Network campaign ID (Partner Portal -> campaigns). Public, same
 * reasoning as the Amazon tag. NEXT_PUBLIC_EBAY_CAMPAIGN_ID overrides it; empty
 * stops tagging eBay links.
 */
export const EBAY_CAMPAIGN_ID = (process.env.NEXT_PUBLIC_EBAY_CAMPAIGN_ID ?? '5339057923').trim();
/** Rotation IDs for the eBay marketplaces linked by this site. */
function ebayRotationId(host: string): string | undefined {
  if (/(^|\.)ebay\.com\.au$/i.test(host)) return '705-53470-19255-0';
  if (/(^|\.)ebay\.com$/i.test(host)) return '711-53200-19255-0';
  return undefined;
}

const EBAY_TOOL_ID = '10001';
const AMAZON_HOST = /(^|\.)amazon\.com\.au$/i;

export interface AffiliateOptions {
  /** Kept for compatibility with existing components. Links are no longer wrapped here. */
  network?: Network;
  subId?: string;
}

/** Links are handled directly. */
export function detectNetwork(rawUrl: string): Network {
  void rawUrl;
  return 'direct';
}

/**
 * Amazon and eBay URLs get our tracking params appended (overwriting any of
 * the same param names already on the URL, e.g. from a Shopping feed). Every
 * other retailer comes back unchanged — VigLink affiliates those in the
 * browser. An unparsable URL, a non-http(s) URL, or a missing tag/campaign ID
 * is also returned unchanged.
 */
export function affiliateUrl(rawUrl: string, options: AffiliateOptions = {}): string {
  let u: URL;
  try {
    u = new URL(rawUrl);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return rawUrl;
  } catch {
    return rawUrl;
  }
  if (u.searchParams.get('afsrc') === '1') return rawUrl;
  if (AMAZON_HOST.test(u.hostname) && AMAZON_ASSOCIATE_TAG) {
    u.searchParams.set('tag', AMAZON_ASSOCIATE_TAG);
    return u.toString();
  }
  const rotationId = ebayRotationId(u.hostname);
  if (rotationId && EBAY_CAMPAIGN_ID) {
    u.searchParams.set('mkevt', '1');
    u.searchParams.set('mkcid', '1');
    u.searchParams.set('mkrid', rotationId);
    u.searchParams.set('campid', EBAY_CAMPAIGN_ID);
    u.searchParams.set('toolid', EBAY_TOOL_ID);
    const placement = options.subId?.replace(/[^a-z0-9]/gi, '').slice(0, 256);
    if (placement) u.searchParams.set('customid', placement);
    return u.toString();
  }
  return rawUrl;
}

const A_TAG = /<a\b[^>]*>/gi;
const HREF_ATTR = /\shref\s*=\s*(["'])(.*?)\1/i;
const REL_TARGET_ATTR = /\s(?:rel|target)\s*=\s*(["']).*?\1/gi;
/**
 * The stores in the merchant list, by their shop host only (help., catalogue.
 * and brand sites such as apple.com stay plain: articles cite those as sources).
 * Sovrn affiliates these on click, so in-text links to them are paid links.
 */
const RETAILER_HOST =
  /^(?:www\.)?(?:(?:jbhifi|thegoodguys|bunnings|harveynorman|officeworks|bigw|binglee|dicksmith|domayne|jaycar|kmart|mobileciti|mwave|scorptec|videopro|beaconlighting|appliancesonline|woolworths|reebelo)\.com\.au|kogan\.com)$/i;

/**
 * Affiliate handling for every link in an HTML fragment: article bodies,
 * product descriptions, research notes and CMS pages carry hand-written links
 * that never pass through AffiliateLink. Amazon/eBay links are tagged by
 * affiliateUrl(); those and links to the retailers Sovrn affiliates get the
 * buy-button target/rel. Every other link is left as it is.
 */
export function affiliateHtmlLinks(html: string): string {
  if (!AFFILIATE_ENABLED || !html) return html;
  return html.replace(A_TAG, (tag) => {
    const m = tag.match(HREF_ATTR);
    if (!m) return tag;
    // The Markdown renderer emits numeric ampersands in multi-parameter URLs.
    const raw = m[2].replace(/&(?:amp|#0*38|#x0*26);/gi, '&');
    if (/^https?:\/\/(?:[a-z0-9-]+\.)*walmart\.(?:com|ca)(?:\/|$)/i.test(raw)) return '<a>';
    const out = affiliateUrl(raw);
    if (out === raw && !isTaggedNetworkUrl(raw)) {
      let host = '';
      try {
        host = new URL(raw).hostname;
      } catch {
        return tag;
      }
      if (!VIGLINK_KEY || !RETAILER_HOST.test(host)) return noRewrite(tag);
    }
    const protectedLink = protectFromRewrite(out);
    const anchor = protectedLink ? noRewrite(tag) : tag;
    return ' <small class="font-medium">(Ad · We may earn commission)</small> ' + anchor
      .replace(m[0], ` href="${out.replace(/&/g, '&amp;')}"`)
      .replace(REL_TARGET_ATTR, '')
      .replace(/^<a\b/i, `<a target="${affiliateLinkAttrs.target}" rel="${affiliateRelFor(out)}"`);
  });
}

/** Whether an HTML fragment holds a paid link (run affiliateHtmlLinks first). */
export const hasSponsoredLink = (html: string): boolean => /\srel="sponsored\b/i.test(html);

/**
 * Which networks are live. Surfaced on /affiliate-disclosure/ so the disclosure page
 * always matches reality instead of drifting out of date.
 */
export function configuredNetworks(): string[] {
  const live: string[] = [];
  if (AMAZON_ASSOCIATE_TAG) live.push('Amazon Associates (Amazon Australia)');
  if (EBAY_CAMPAIGN_ID) live.push('eBay Partner Network');
  if (VIGLINK_KEY) live.push('Sovrn Commerce (VigLink)');
  return live;
}

/**
 * Whether each script actually loads (components/HeadScripts.tsx uses the same
 * tests). The cookie banner and /cookies/ describe only what is on, so the
 * copy never claims tracking the site is not doing. No server-only imports:
 * the cookie banner (a client component) reads these.
 */
/** Any affiliate tracking at all. Off: every "we may earn a commission" notice is hidden. */
export const AFFILIATE_ENABLED = Boolean(VIGLINK_KEY || AMAZON_ASSOCIATE_TAG || EBAY_CAMPAIGN_ID);

/** Attributes every outbound commercial link must carry. */
export const affiliateLinkAttrs = {
  target: '_blank',
  rel: 'sponsored nofollow noopener',
} as const;

/**
 * Sovrn Commerce (VigLink) rewrites a link on click unless the link is marked
 * `noskim` (or `norewrite`) in rel. Its script checks the rel of each link it
 * would rewrite (isRewritable in vglnk.js). Our Amazon and eBay links carry
 * their own affiliate tags, and a VigLink rewrite replaces them: Amazon's
 * Associates terms bar another tool altering Amazon links. So each tagged Amazon
 * and eBay link is marked noskim. Other retailers stay open to Sovrn.
 */
export function isTaggedNetworkUrl(rawUrl: string): boolean {
  let host: string;
  try {
    const u = new URL(rawUrl);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return false;
    host = u.hostname;
  } catch {
    return false;
  }
  return (AMAZON_HOST.test(host) && Boolean(AMAZON_ASSOCIATE_TAG)) || (Boolean(ebayRotationId(host)) && Boolean(EBAY_CAMPAIGN_ID));
}

/** rel for an outbound link to `url`: the standard set, plus noskim for tagged Amazon/eBay links. */
export function affiliateRelFor(url: string): string {
  return protectFromRewrite(url) ? `${affiliateLinkAttrs.rel} noskim` : affiliateLinkAttrs.rel;
}

export function protectFromRewrite(url: string): boolean {
  try {
    const u = new URL(url);
    return /(^|\.)(amazon\.com(\.au)?|ebay\.com(\.au)?|walmart\.(com|ca)|tdwarp\.com)$/i.test(u.hostname)
      || u.searchParams.get('afsrc') === '1';
  } catch { return true; }
}
function noRewrite(tag: string): string {
  return /\sclass=["']/.test(tag)
    ? tag.replace(/(\sclass=["'])/, '$1norewrite ')
    : tag.replace(/^<a\b/i, '<a class="norewrite"');
}
