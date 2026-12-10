'use client';

/**
 * Skimlinks affiliate script, rendered at the end of <body> as Skimlinks'
 * install asks ("just before the </body> tag"), exactly as they give it.
 *
 * A client component for the same reason as VigLink: rendered from a server
 * component, the tag would also be serialised into Next's page-data JSON, and
 * install checkers can count that copy as a second instance.
 */
export default function Skimlinks() {
  return <script type="text/javascript" src="https://s.skimresources.com/js/314639X1803450.skimlinks.js" />;
}
