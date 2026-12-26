/**
 * Retailer brand marks in public/images/retailers, matched on the retailer
 * name. Wordmarks for the product cards (RetailerLogo), and square favicons
 * (RETAILER_FAVICONS, below) for the product page's price box, "Where to Buy"
 * table and review sources (RetailerFavicon).
 *
 * Amazon, eBay, BIG W, Dick Smith, Telstra and Bing Lee are public-domain marks from Wikimedia
 * Commons (Dick Smith cropped to the wordmark, without the old tagline); the
 * rest are supplied brand assets. Woolworths is the logo from woolworths.com.au
 * (fetched 17 Oct 2026, trimmed, transparent background); Anker SOLIX is the header
 * wordmark from ankersolix.com (its SVG sprite symbol "ankersolix", 17 Oct 2026); Kmart is the header
 * logo (inline SVG) from kmart.com.au, 17 Oct 2026; Appliances Online is the logo from
 * appliancesonline.com.au, cropped to the icon and wordmark (without the "legendary service" tagline). Most marks are drawn for a light background,
 * so consumers put them on white, in dark mode too; `dark` marks (white
 * lettering) go on black instead.
 *
 * Gaps are filled from data/snapshot/retailer-marks.json (generated from AtroPIM by
 * sync/bin/export-nxtsmarthome-logos.mjs, 10 Dec 2026; never hand-edited): a wordmark
 * where AtroPIM has one, else the retailer's square site icon, shown beside its name
 * (retailerIconSrc). The hand-picked list below always wins.
 *
 * Only a JSON import: client components use it.
 */
import { mediaUrl } from '@/lib/media';
import PIM_MARKS from '@/data/snapshot/retailer-marks.json';

type PimMark = { name: string; logo?: { src: string; ratio: number }; icon?: { src: string } };
const pimMark = (name: string): PimMark | undefined =>
  (PIM_MARKS as PimMark[]).find((m) => m.name.toLowerCase() === name.toLowerCase());
// ratio: the file's own width ÷ height, so an <img> can carry width and height (no layout shift).
type Mark = { match: string; src: string; ratio: number; dark?: boolean };
const RETAILER_LOGOS: Mark[] = [
  { match: 'jb hi-fi', src: '/images/retailers/jbhifi.png', ratio: 1.84 },
  { match: 'jbhifi', src: '/images/retailers/jbhifi.png', ratio: 1.84 },
  // White lettering: needs a dark backing, not the usual white.
  { match: 'good guys', src: '/images/retailers/thegoodguys.png', ratio: 5.21, dark: true },
  { match: 'harvey norman', src: '/images/retailers/HarveyNorman.svg', ratio: 7.43 },
  { match: 'officeworks', src: '/images/retailers/officeworks.png', ratio: 3.66 },
  { match: 'bunnings', src: '/images/retailers/bunnings.png', ratio: 3.05 },
  { match: 'kogan', src: '/images/retailers/kogan.png', ratio: 2.88 },
  { match: 'scorptec', src: '/images/retailers/scorptec.webp', ratio: 2.37 },
  { match: 'mwave', src: '/images/retailers/mwave-logo.png', ratio: 4.1 },
  { match: 'amazon', src: '/images/retailers/amazon-au.svg', ratio: 3.31 },
  { match: 'ebay', src: '/images/retailers/ebay-au.svg', ratio: 2.49 },
  { match: 'big w', src: '/images/retailers/big-w.png', ratio: 3.9 },
  { match: 'dick smith', src: '/images/retailers/dick-smith.png', ratio: 4.19 },
  { match: 'telstra', src: '/images/retailers/telstra.svg', ratio: 3.63 },
  { match: 'woolworths', src: '/images/retailers/woolworths.png', ratio: 4.4 },
  { match: 'kmart', src: '/images/retailers/kmart.svg', ratio: 3 },
  { match: 'appliances online', src: '/images/retailers/appliances-online.png', ratio: 5.95 },
  { match: 'appliancesonline', src: '/images/retailers/appliances-online.png', ratio: 5.95 },
  { match: 'anker au', src: '/images/retailers/anker-solix.svg', ratio: 7.25 },
  { match: 'anker solix', src: '/images/retailers/anker-solix.svg', ratio: 7.25 },
  { match: 'ankersolix', src: '/images/retailers/anker-solix.svg', ratio: 7.25 },
  { match: 'bing lee', src: '/images/retailers/bing-lee.png', ratio: 5.03 },
  { match: 'binglee', src: '/images/retailers/bing-lee.png', ratio: 5.03 },
  // Brand-direct stores. Each mark is the logo the retailer publishes in its own
  // schema.org markup (fetched 6 Nov 2026); LIFX resized to 600 px wide.
  { match: 'apple au', src: '/images/retailers/apple.png', ratio: 1 },
  { match: 'beacon lighting', src: '/images/retailers/beacon-lighting.svg', ratio: 2.04 },
  { match: 'eufy au', src: '/images/retailers/eufy.png', ratio: 1 },
  { match: 'lifx', src: '/images/retailers/lifx.png', ratio: 3.16 },
  { match: 'reolink', src: '/images/retailers/reolink-au.svg', ratio: 1 },
];

/** The hand-picked mark for a retailer, else its AtroPIM wordmark. */
function findLogo(name: string): Mark | undefined {
  if (/amazon|ebay|walmart/i.test(name)) return undefined;
  const lower = name.toLowerCase();
  const own = RETAILER_LOGOS.find((l) => lower === l.match || lower.includes(l.match));
  if (own) return own;
  const pim = pimMark(name)?.logo;
  return pim ? { match: lower, src: pim.src, ratio: pim.ratio } : undefined;
}

/** Logo path for a retailer name, or null when there is no mark on file. */
export function retailerLogoSrc(name: string): string | null {
  return mediaUrl(findLogo(name)?.src) || null;
}

/** Width that keeps a retailer's mark in proportion at the given height, or null when there is no mark on file. */
export function retailerLogoWidth(name: string, height: number): number | null {
  const logo = findLogo(name);
  return logo ? Math.round(height * logo.ratio) : null;
}

/** Whether a retailer's mark needs a dark backing (white lettering). */
export function retailerLogoIsDark(name: string): boolean {
  return Boolean(findLogo(name)?.dark);
}

/** The retailer's square site icon, for a retailer with no wordmark (shown beside its name), or null. */
export function retailerIconSrc(name: string): string | null {
  return /amazon|ebay|walmart/i.test(name) || findLogo(name) ? null : mediaUrl(pimMark(name)?.icon?.src) || null;
}

/*
 * Square site icons (favicons), 64px, in public/images/icons/retailers: in Git, served by the site itself.
 * Each is the retailer's own favicon (from its site, AtroPIM or Google's favicon service, 27 Dec 2026).
 * Amazon, eBay and Walmart marks stay off the site (17 Dec 2026), so they are absent here too.
 */
const RETAILER_FAVICONS: Array<[match: string, file: string]> = [
  ['jb hi-fi', 'jbhifi'],
  ['jbhifi', 'jbhifi'],
  ['good guys', 'thegoodguys'],
  ['harvey norman', 'harveynorman'],
  ['officeworks', 'officeworks'],
  ['bunnings', 'bunnings'],
  ['kogan', 'kogan'],
  ['scorptec', 'scorptec'],
  ['mwave', 'mwave'],
  ['big w', 'bigw'],
  ['dick smith', 'dicksmith'],
  ['telstra', 'telstra'],
  ['woolworths', 'woolworths'],
  ['kmart', 'kmart'],
  ['appliances online', 'appliancesonline'],
  ['anker', 'anker'],
  ['bing lee', 'binglee'],
  ['apple au', 'apple'],
  ['beacon lighting', 'beaconlighting'],
  ['eufy', 'eufy'],
  ['lifx', 'lifx'],
  ['reolink', 'reolink'],
  ['domayne', 'domayne'],
  ['joyce mayne', 'joycemayne'],
  ['jaycar', 'jaycar'],
  ['mobileciti', 'mobileciti'],
  ['videopro', 'videopro'],
  ['sonos', 'sonos'],
  ['oz smart things', 'ozsmartthings'],
  ['centre com', 'centrecom'],
  ['umart', 'umart'],
  ['reebelo', 'reebelo'],
  ['eb games', 'ebgames'],
  ['nanoleaf', 'nanoleaf'],
  ['target au', 'target'],
  ['ple computers', 'ple'],
];

/** The retailer's favicon, or null when there is none on file. */
export function retailerFaviconSrc(name: string): string | null {
  if (/amazon|ebay|walmart/i.test(name)) return null;
  const lower = name.toLowerCase();
  const file = RETAILER_FAVICONS.find(([match]) => lower.startsWith(match) || lower.startsWith(`the ${match}`))?.[1];
  return file ? `/images/icons/retailers/${file}.png` : null;
}
