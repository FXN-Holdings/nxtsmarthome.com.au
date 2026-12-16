import { getAllArticles, type Article } from './content';
import { guideMentions } from './product-mentions';

// Match a device type to a published guide about that type. These guides can
// help buyers even when the article does not discuss their particular model.
const topicGuides: [RegExp, string][] = [
  [/alarm (system|kit|\d+-piece)|security kit/i, 'diy-vs-monitored-alarm-systems-australia'],
  [/mesh wi-?fi|wi-?fi.{0,10}mesh/i, 'mesh-wi-fi-vs-dedicated-iot-network-smart-homes'],
  [/portable power station/i, 'keep-security-cameras-running-blackout-nbn-outage'],
  [/power ?board|power strip/i, 'standby-power-costs-appliances-australia'],
  [/purifier/i, 'smart-home-devices-home-office'],
  [/downlight/i, 'smart-downlights-australian-ceilings-insulation-clearance-rules'],
  [/outdoor lighting|outdoor.*(?:spot ?light|floodlight|path light)/i, 'garage-entryway-automation-arrival-departure-routines'],
  [/bluetooth (?:shower )?speaker|portable wireless speaker/i, 'outdoor-tvs-projectors-speakers-australian-summer'],
  [/bathroom fan|temperature.{0,8}humidity|humidity (?:sensor|monitor)/i, 'bathroom-humidity-sensor-exhaust-fan-automation-australia'],
  [/motion sensor|smart button/i, 'smart-home-automation-scenes-routines-sensors-how-they-work'],
  [/echo show|nest hub\b/i, 'echo-show-vs-nest-hub'],
  [/doorbell/i, 'video-doorbell-buying-guide-australia'],
  [/security (?:wi-?fi )?camera|indoor cam|outdoor (?:wi-?fi )?cam|floodlight cam|solar camera|solocam/i, 'wired-vs-battery-security-cameras-australia'],
  [/deadbolt|door lock|smart lock|(?:electronic|smart) door knob/i, 'smart-lock-compatibility-australian-doors'],
  [/robot vacuum|self.emptying dock/i, 'robot-vacuum-buying-guide-australia'],
  [/smart (?:led )?bulb|light bulb|smart home globe|gu10 smart led spot light/i, 'how-to-choose-and-set-up-your-first-smart-bulb-australia'],
  [/wall switch|light switch|wireless smart switch/i, 'best-smart-light-switches-australia'],
  [/lightstrip|light strip|strip light|led strip|led rope light|rgbic tv light|smart rgb led neon light|neon smart flex strip/i, 'smart-lighting-scene-ideas'],
  [/smart plug/i, 'smart-plug-buying-guide-australia'],
  [/energy meter|energy monitor|energy relay/i, 'smart-energy-monitors-australia'],
  [/soundbar/i, 'how-to-connect-soundbar-to-tv'],
  [/smart speaker|echo dot|homepod/i, 'smart-speakers-multiroom-audio-australia'],
  [/streaming (?:box|media player|device)|google tv (?:streamer|dongle)|fire tv stick|apple tv 4k|stream 4k/i, 'streaming-box-australia-free-to-air-catch-up-tv'],
  [/air quality monitor/i, 'indoor-air-quality-monitor-co2-pm25'],
  [/air conditioner|ac control/i, 'make-split-system-aircon-smart-australia'],
  [/thermostat/i, 'smart-thermostat-gas-ducted-hydronic-heating-australia'],
  [/smart (pedestal )?fan/i, 'best-smart-fans-australia'],
  [/smart home controller|iot hub|hub m[123]\b|smart home hub|matter.{0,6}thread hubs?|automation controller/i, 'smart-home-hub-buying-guide-australia'],
  [/zigbee.*(?:coordinator|dongle)/i, 'zigbee-vs-zwave-vs-thread-vs-wifi'],
];

function buildGuideIndex(articles: Article[]) {
  const mentions = guideMentions(articles);
  for (const article of articles) {
    const slugs = new Set(article.html.includes('::compare::') ? article.compare?.products : []);
    for (const match of article.html.matchAll(/<a\b[^>]*?\shref=["']\/products\/([a-z0-9-]+)\/(?:[?#][^"']*)?["']/gi)) {
      slugs.add(match[1]);
    }
    for (const slug of slugs) {
      const guides = mentions.get(slug) ?? [];
      if (!guides.includes(article)) guides.push(article);
      mentions.set(slug, guides);
    }
  }
  return { mentions, bySlug: new Map(articles.map((article) => [article.slug, article])) };
}

// getAllArticles returns the same array while its publication cache is fresh.
const indices = new WeakMap<Article[], ReturnType<typeof buildGuideIndex>>();

export async function getProductGuides(product: { slug: string; name: string; subCategory?: string | null }) {
  const articles = await getAllArticles();
  let index = indices.get(articles);
  if (!index) {
    index = buildGuideIndex(articles);
    indices.set(articles, index);
  }
  const guides = (index.mentions.get(product.slug) ?? []).slice(0, 3);
  // Accessory listings often include a compatible device name in their title.
  if (/bracket|mounting plate|wedge kit|(?:mount|cover|case) for|replacement (?:filter|battery|cover)|grow tent|reptile/i.test(product.name)) return guides;
  for (const label of [product.name, product.subCategory]) {
    if (!label || guides.length >= 3) continue;
    const match = topicGuides.find(([pattern]) => pattern.test(label));
    const guide = match && index.bySlug.get(match[1]);
    if (guide && !guides.includes(guide)) guides.push(guide);
    if (guide) break;
  }
  return guides;
}
