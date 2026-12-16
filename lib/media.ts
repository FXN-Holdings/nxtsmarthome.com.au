/** Keep branding, interface icons and third-party URLs on their current hosts. */
export function mediaUrl(src?: string | null): string {
  if (!src) return '';
  const path = src.replace(/^https?:\/\/(?:www\.)?nxtsmarthome\.com\.au\//i, '/');
  return /^\/(?:media\/uploads|covers|heroes|images\/(?!icons\/)[^/]+)\//.test(path)
    ? 'https://media.nxtsmarthome.com.au' + path : src;
}
