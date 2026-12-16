import { protectFromRewrite, affiliateUrl, affiliateLinkAttrs, affiliateRelFor, type Network } from '@/lib/affiliate';

interface Props {
  href: string;
  network?: Network;
  /** Article slug, passed to the network as a subID for per-article reporting. */
  subId?: string;
  className?: string;
  children: React.ReactNode;
}

/**
 * The only sanctioned way to link to a merchant. Applies network tracking and the
 * rel attributes Google requires on paid links.
 */
export default function AffiliateLink({ href, network, subId, className, children }: Props) {
  const url = affiliateUrl(href, { network, subId });
  return (
    <a
      href={url}
      className={protectFromRewrite(url) ? 'norewrite ' + (className ?? '') : className}
      target={affiliateLinkAttrs.target}
      rel={affiliateRelFor(url)}
    >
      {children}
    </a>
  );
}
