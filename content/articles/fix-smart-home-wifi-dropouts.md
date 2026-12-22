---
id: 2
faq:
  - answer: It depends on the hub. Aqara says the M3 runs automations locally, so they [keep working when the internet is down](https://eu.aqara.com/en-eu/products/aqara-smart-hub-m3). Its cloud push notifications [still need an internet connection](https://eu.aqara.com/en-eu/products/aqara-smart-hub-m3), so you may not get phone alerts during an outage.
    question: Will my automations still run if the internet drops out?
  - answer: Some do. eufy says the Video Doorbell E340 is [powered by its battery](https://www.eufy.com/products/t8214111), and the battery must stay installed even in wired mode. A flat or missing battery can take it offline whatever your Wi-Fi is doing.
    question: Does a wired video doorbell still need its battery?
  - answer: Limits vary by model. Aqara says the Hub M3 can connect [up to 127 Thread/Zigbee devices](https://eu.aqara.com/en-eu/products/aqara-smart-hub-m3).
    question: How many devices can one Zigbee or Thread hub handle?
slug: fix-smart-home-wifi-dropouts
tags:
  - Troubleshooting
  - Wi-Fi
  - Networking
  - Setup
title: How to Fix Smart Home Devices That Keep Dropping Off Wi-Fi
author:
  id: 1
  bio: Kritin Curtis writes practical smart home guides for NXT Smart Home, with a focus on Australian homes, rental-friendly installs, home networking, security cameras, video doorbells, and everyday automation. Kritin has an extensive background in IT and has worked remotely as a freelancer for the past five years. His work explains what smart devices actually do in real homes, where they fail, and what Australian buyers should check before choosing hubs, sensors, cameras, locks, plugs or connected appliances.
  name: K Curtis
  role: Editor
  slug: k-curtis
  avatar:
    id: 192
    alt: ''
    url: /media/uploads/my_Photo_Copy_d906a8ec01.jpg
    width: 741
    height: 834
    caption: ''
    filename: my_Photo_Copy_d906a8ec01.jpg
    filesize: 95777
    legacyId: '7598'
    mimeType: image/jpeg
    createdAt: '2026-10-16T16:37:23.627Z'
    updatedAt: '2026-10-16T16:37:46.186Z'
  sameAs:
    - href: https://www.linkedin.com/in/kritincurtis/
      label: LinkedIn
  _status: published
  legacyId: ud61ood1bcell6r9unpjogs1
  createdAt: '2026-08-22T21:05:59.312Z'
  updatedAt: '2026-10-18T01:59:10.245Z'
source: ai
_status: published
excerpt: 'Most smart device dropouts come down to five causes: weak signal, changed Wi-Fi details, an overloaded router, old firmware or the wrong band. Here''s how to match the symptom to the fix.'
gallery: []
featured: false
legacyId: cdz132nnpsm4gm473fv8qh4a
postType: how-to-guide
seoTitle: Fix Smart Home Devices Dropping Off Wi-Fi
createdAt: '2026-08-13T00:43:43.268Z'
sourceUrl: https://nxtsmarthome.com.au/setup-guides/fix-smart-home-wifi-dropouts/
updatedAt: '2026-12-10T13:50:33.711Z'
categories:
  - id: 9
    name: Setup Guides
    slug: setup-guides
    order: 0
    _status: published
    legacyId: k7tw9kzpxlnx8qy1mi6fz8fk
    createdAt: '2026-08-13T00:43:42.102Z'
    updatedAt: '2026-10-16T16:37:46.263Z'
coverImage:
  id: 966
  alt: How to Fix Smart Home Devices That Keep Dropping Off Wi-Fi
  url: /media/uploads/fix-smart-home-wifi-dropouts-cover-2026-10-18.webp
  width: 1024
  height: 576
  caption: AI-generated illustration
  filename: fix-smart-home-wifi-dropouts-cover-2026-10-18.webp
  filesize: 13060
  mimeType: image/webp
  createdAt: '2026-10-18T02:08:23.710Z'
  updatedAt: '2026-10-18T02:08:23.710Z'
publishDate: '2026-04-02T00:00:00.000Z'
publishedAt: '2026-10-06T18:42:59.399Z'
seoKeywords: ''
dateModified: '2026-12-10T13:50:33.711Z'
keyTakeaways: 'TP-Link says most smart devices drop off Wi-Fi for one of five reasons: weak signal, changed Wi-Fi details, an overloaded router, out-of-date firmware or the wrong band. Many devices only work on 2.4 GHz, and a router that steers them towards 5 GHz can cause repeated dropouts.'
coverImageAlt: How to Fix Smart Home Devices That Keep Dropping Off Wi-Fi
coverImageUrl: https://nxtsmarthome.com.au/covers/fix-smart-home-wifi-dropouts.webp
seoDescription: Smart plugs, cameras or doorbells keep disconnecting? Match the symptom to the cause, from 2.4 GHz and band steering to firmware, router load and mesh.
readingTimeMinutes: 6
---

TP-Link says most smart devices drop off Wi-Fi for one of [five reasons](https://www.tp-link.com/us/blog/2747/smart-devices-keep-disconnecting-from-wi-fi-here-are-the-causes-and-fixes/): weak signal, changed Wi-Fi details, an overloaded router, out-of-date firmware or the wrong band. Many devices only work on 2.4 GHz, and a router that steers them towards 5 GHz can cause repeated dropouts.

**Quick diagnosis: match the symptom to the likely cause**

- **Everything in the house is offline, phones included:** restart the router and modem, then check for an internet provider outage.
- **Every smart device dropped off at the same moment:** did someone change the Wi-Fi password or network name?
- **One device won't connect but the others are fine:** check that there's a 2.4 GHz network and that band steering isn't pushing it onto 5 GHz.
- **Drops started even though nothing changed:** check for firmware updates.
- **Drops get worse as you add more gear:** your router may be overloaded.
- **Drops happen in several rooms or on another floor:** you may need mesh Wi-Fi.

## Why do my smart plugs, cameras and sensors keep disconnecting?

TP-Link lists [five causes](https://www.tp-link.com/us/blog/2747/smart-devices-keep-disconnecting-from-wi-fi-here-are-the-causes-and-fixes/) behind most dropouts.

Changed credentials are the easiest to spot. If you change the Wi-Fi password or network name, [every device still using the old details drops off at once](https://www.tp-link.com/us/blog/2747/smart-devices-keep-disconnecting-from-wi-fi-here-are-the-causes-and-fixes/). Smart devices don't update saved details by themselves.

The fix is slow but simple. Reconnect each device through its own app, one at a time.

## Is it actually your Wi-Fi?

Rule out the other causes before you start changing router settings. A dropout isn't always a Wi-Fi fault.

**Check the internet connection.** If every device is offline, TP-Link suggests you [unplug the router and modem for 30 seconds](https://www.tp-link.com/us/blog/2527/wi-fi-not-working-how-to-diagnose-and-fix-it-fast/). Then check for an internet provider outage before you blame the hardware. Your provider's website or app is the place to look.

**Check firmware.** Skipping updates can leave [known stability bugs unpatched](https://www.tp-link.com/us/blog/2747/smart-devices-keep-disconnecting-from-wi-fi-here-are-the-causes-and-fixes/). TP-Link says that's often the real answer when devices keep dropping off and nothing else in your setup has changed.

**Check the battery.** A battery camera or doorbell goes offline when the battery runs flat, and charging it takes time. For example, the eufy Video Doorbell E340's battery pack [takes 5 hours to fully charge](https://www.eufy.com/products/t8214111). eufy suggests keeping a spare battery so the doorbell doesn't sit offline while one charges.

::product:eufy-video-doorbell-e340-dual-camera::

## Do smart home devices need 2.4 GHz Wi-Fi?

Many do. TP-Link says many smart devices [only support 2.4 GHz](https://www.tp-link.com/us/blog/2747/smart-devices-keep-disconnecting-from-wi-fi-here-are-the-causes-and-fixes/). If the router steers them towards 5 GHz, they may fail to connect or keep dropping off.

Check the spec sheet before you buy. The eufy Video Doorbell E340 is a good example. Its Wi-Fi is listed as [802.11 b/g/n](https://service.eufy.com/article-description/Understanding-the-Specifications-of-the-Video-Doorbell-E340), and eufy states plainly that it [only supports 2.4 GHz Wi-Fi](https://www.eufy.com/products/t8214111). It can't join a 5 GHz network at all.

When one device won't connect but the rest of the house is fine, TP-Link's advice is to [check your router settings](https://www.tp-link.com/us/blog/2527/wi-fi-not-working-how-to-diagnose-and-fix-it-fast/). Make sure a 2.4 GHz network is available and that band steering isn't forcing the device onto the wrong band. Our guide to [connecting smart devices to 2.4 GHz Wi-Fi](/setup-guides/connect-smart-devices-2-4ghz-wifi) walks through the setup when your router combines both bands under one name.

## What is band steering, and should you turn it off?

Band steering is a dual-band router feature that [automatically moves devices between 2.4 GHz and 5 GHz](https://www.tp-link.com/nordic/support/faq/3143/). Some brands call it "Smart Connect" or "Whole-Home Wi-Fi". TP-Link says it does this for good performance. TP-Link notes it can cause trouble with range extenders.

TP-Link's fix is to [turn off band steering and give each band its own network name](https://www.tp-link.com/nordic/support/faq/3143/). That advice is written for setups that use a range extender. Once the 2.4 GHz band has its own name, you know exactly which band a device joins.

## Should you create a separate network for smart devices?

TP-Link suggests putting smart devices on a [separate guest network](https://www.tp-link.com/us/blog/2747/smart-devices-keep-disconnecting-from-wi-fi-here-are-the-causes-and-fixes/). The benefit is practical. You can change the main Wi-Fi password later without knocking every plug and sensor offline.

Router menus differ between brands. Our step-by-step guide to [setting up a separate Wi-Fi network for smart devices](/setup-guides/separate-wifi-network-smart-devices) covers the options.

## Can too many connected devices make your router drop smart gear?

Yes. TP-Link says older or entry-level routers [struggle once a household adds several plugs, a camera or two and some smart bulbs](https://www.tp-link.com/us/blog/2747/smart-devices-keep-disconnecting-from-wi-fi-here-are-the-causes-and-fixes/) on top of phones and laptops.

Age matters too. TP-Link says routers [older than five or six years](https://www.tp-link.com/us/blog/2527/wi-fi-not-working-how-to-diagnose-and-fix-it-fast/) were designed for a different era of home networking.

Before you upgrade, open the router's admin page and look at the list of connected devices.

## When should you upgrade to mesh?

TP-Link says mesh is the better choice if [devices drop off in more than one spot](https://www.tp-link.com/us/blog/2747/smart-devices-keep-disconnecting-from-wi-fi-here-are-the-causes-and-fixes/), or if the home has several floors or is too big for one router to cover. For one or two problem spots, it suggests a range extender. Keep in mind TP-Link sells both.

Extenders cost less, but they [create a separate network name](https://www.tp-link.com/us/blog/2527/wi-fi-not-working-how-to-diagnose-and-fix-it-fast/). Devices may then stay connected to the weaker signal.

::product:tp-link-deco-x55-3-pack-ax3000-dual-band-wi-fi-6-mesh-wi-fi::

If you're weighing a whole-home upgrade against a simpler fix, read our comparison of [mesh Wi-Fi vs a dedicated IoT network](/buying-guides/mesh-wi-fi-vs-dedicated-iot-network-smart-homes).

## Which 2.4 GHz channel should you use?

The 2.4 GHz band has only [three channels that don't overlap](https://www.tp-link.com/us/blog/2527/wi-fi-not-working-how-to-diagnose-and-fix-it-fast/), and TP-Link says it's the most crowded band.

Automatic channel switching has a cost. TP-Link says each time a router's channel-optimising feature [changes channel, a connected extender loses its connection](https://www.tp-link.com/nordic/support/faq/3143/). Setting the channel manually stops this.

If you also run Zigbee devices, see our explainer on [Zigbee, Z-Wave, Thread and Wi-Fi](/hubs-and-platforms/zigbee-vs-zwave-vs-thread-vs-wifi) for how the protocols differ.

## Does a wired hub improve reliability?

Moving a hub onto Ethernet takes one device off your Wi-Fi. The Aqara Hub M3 is one option with both. It supports [dual-band Wi-Fi, Zigbee/Thread and Bluetooth 5.1](https://www.aqara.com/en/product/hub-m3-specs/), and its spec sheet lists a Power over Ethernet input rated at [48V and 0.27A](https://www.aqara.com/en/product/hub-m3-specs/).

Aqara markets the PoE port as giving [reliable wired connectivity](https://eu.aqara.com/en-eu/products/aqara-smart-hub-m3). That's the maker's own claim, not an independent result.

::product:aqara-hub-m3-matter-zigbee-coordinator::

## Useful resources

- [TP-Link: smart devices keep disconnecting from Wi-Fi](https://www.tp-link.com/us/blog/2747/smart-devices-keep-disconnecting-from-wi-fi-here-are-the-causes-and-fixes/) - the five common causes and a fix for each
- [TP-Link: Wi-Fi not working, how to diagnose it](https://www.tp-link.com/us/blog/2527/wi-fi-not-working-how-to-diagnose-and-fix-it-fast/) - general Wi-Fi troubleshooting, channels and router age
- [TP-Link support: band steering and extenders](https://www.tp-link.com/nordic/support/faq/3143/) - how to turn off band steering and automatic channel changes
- [Aqara Hub M3 specifications](https://www.aqara.com/en/product/hub-m3-specs/) - the hub's radios and PoE input rating
- [eufy Video Doorbell E340 specifications](https://service.eufy.com/article-description/Understanding-the-Specifications-of-the-Video-Doorbell-E340) - an example of a 2.4 GHz-only device spec sheet

## Sources

- [TP-Link: Smart devices keep disconnecting from Wi-Fi](https://www.tp-link.com/us/blog/2747/smart-devices-keep-disconnecting-from-wi-fi-here-are-the-causes-and-fixes/)
- [TP-Link: Wi-Fi not working? How to diagnose and fix it fast](https://www.tp-link.com/us/blog/2527/wi-fi-not-working-how-to-diagnose-and-fix-it-fast/)
- [TP-Link support FAQ 3143](https://www.tp-link.com/nordic/support/faq/3143/)
- [eufy Video Doorbell E340 specifications](https://service.eufy.com/article-description/Understanding-the-Specifications-of-the-Video-Doorbell-E340)
- [eufy Video Doorbell E340 product page](https://www.eufy.com/products/t8214111)
- [Aqara Hub M3 specifications](https://www.aqara.com/en/product/hub-m3-specs/)
- [Aqara Smart Hub M3 product page](https://eu.aqara.com/en-eu/products/aqara-smart-hub-m3)
