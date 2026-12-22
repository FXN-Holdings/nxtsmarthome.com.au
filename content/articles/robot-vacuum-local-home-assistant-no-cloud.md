---
id: 43
faq:
  - id: 6ad252dba25e2c0240e179ed
    answer: 'Check the manufacturer''s warranty terms before you root: modifying the firmware may affect the manufacturer''s warranty. Your consumer guarantees under the Australian Consumer Law are separate from a manufacturer''s warranty (the ACCC website explains them), but how they apply to a modified device isn''t something to assume either way - seek advice for your situation. If it''s an expensive appliance you can''t afford to brick, it''s not worth the risk.'
    question: Does rooting a robot vacuum for Valetudo void the warranty in Australia?
  - id: 6ad252dba25e2c0240e179ee
    answer: Yes. By default the Home Assistant integration authenticates to Ecovacs' servers and exposes plenty of controls, but everything relays through the internet, so automations stop if your WAN drops. The integration also offers a self-hosted server option during setup, based on the community Bumper project, which has its own requirements and limitations. Isolate it on an IoT VLAN or guest network and build automations that degrade gracefully rather than hanging on a vacuum.start call.
    question: Can I still automate an Ecovacs vacuum in Home Assistant if it only works through the cloud?
  - id: 6ad252dba25e2c0240e179ef
    answer: Not yet. Matter 1.2 added a robot vacuum device type and is local by design, but support is still a thin slice compared with vendor apps - Matter 1.2 covered start, progress notifications, cleaning modes and status details, cleaning by room or zone (service areas) came with Matter 1.4, and Home Assistant only added initial support for that in 2026.3. Don't expect live maps, and what you get depends on the vendor and your controller. It's reliable local control of the basics, not a Valetudo replacement.
    question: Will a Matter robot vacuum give me full local control without rooting?
  - id: 6ad252dba25e2c0240e179f0
    answer: Check the exact model number (regional and AU variants differ from EU listings), the firmware version it ships with, and whether Valetudo's supported robots page lists a working rooting method for that exact combination. Support is listed model by model, and rootability can hinge on the firmware version and even the hardware revision or manufacturing date, so check again right before you buy. Units shipping with patched firmware are the most common disappointment.
    question: What should I check before buying a vacuum specifically to run Valetudo on it?
  - id: 6ad252dba25e2c0240e179f1
    answer: USB 3 ports and SSDs throw 2.4 GHz interference, and that's the single biggest cause of flaky Zigbee networks. Use a USB 2.0 extension lead to move the coordinator dongle well away from those ports, and pick a Zigbee channel that doesn't overlap your Wi-Fi - 15, 20 and 25 are the usual safe picks.
    question: My Zigbee sensors keep dropping out near my Home Assistant box - what's causing it?
slug: robot-vacuum-local-home-assistant-no-cloud
tags:
  - Home Assistant
  - Robot Vacuums
  - Local Control
  - Valetudo
  - Zigbee
  - Matter
  - Privacy
title: Running a Robot Vacuum Locally in Home Assistant (No Cloud)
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
excerpt: Some robot vacuums will talk to Home Assistant entirely over your own LAN, others refuse to move without a server overseas. Here's how local control actually works, which brands are realistic, what rooting involves, and how to automate cleaning even when the vacuum itself stays cloud-tethered.
gallery: []
featured: false
legacyId: z1thwq33bfbc743zp3yvbsw6
postType: informative
seoTitle: Robot Vacuum Local Control in Home Assistant
createdAt: '2026-08-23T00:20:10.934Z'
updatedAt: '2026-10-18T01:35:14.739Z'
categories:
  - id: 7
    name: Robot Vacuums
    slug: robot-vacuums
    order: 0
    _status: published
    legacyId: y70h3kes2ecvck8ez2an3qwp
    createdAt: '2026-08-13T00:43:41.976Z'
    updatedAt: '2026-10-16T16:37:46.247Z'
coverImage:
  id: 122
  alt: ''
  url: /media/uploads/running_a_robot_vacuum_locally_in_home_assistant_n_cover_0873acdcda.webp
  width: 1536
  height: 768
  caption: AI-generated illustration
  filename: running_a_robot_vacuum_locally_in_home_assistant_n_cover_0873acdcda.webp
  filesize: 50614
  legacyId: '3992'
  mimeType: image/webp
  createdAt: '2026-10-16T16:37:23.219Z'
  updatedAt: '2026-10-18T01:47:52.569Z'
publishDate: '2026-08-23T00:44:31.254Z'
publishedAt: '2026-10-06T22:52:21.173Z'
seoKeywords: robot vacuum home assistant, local robot vacuum control, valetudo australia, dreame home assistant, ecovacs home assistant, matter robot vacuum, zigbee dongle home assistant
dateModified: '2026-09-24T08:10:19.989Z'
keyTakeaways: Only some robot vacuums can run fully locally in Home Assistant — the reliable route is rooting a supported Dreame or Roborock with Valetudo, which gives you MQTT control, live maps and zero internet dependency. If your robot is cloud-only, keep it on an isolated IoT network and make the triggers local with Zigbee sensors instead.
seoDescription: 'How to run a robot vacuum locally in Home Assistant without the manufacturer''s cloud: Valetudo rooting, local APIs, Matter limits and Zigbee triggers.'
readingTimeMinutes: 7
---
Most robot vacuums sold in Australia ship as cloud appliances. You press "clean" in the app, the command goes to a server (often in China, sometimes Singapore or the US), and the server tells the robot sitting six metres away to start. It works, right up until the internet drops out, the vendor changes the API, or you'd simply rather your floor plan wasn't sitting on someone else's hardware.

The good news: a meaningful subset of robots can be made to run entirely on your LAN with Home Assistant. The less good news is that it depends heavily on the model, and the best options involve rooting.

## The short version: three tiers of "local"

It helps to be precise about what people mean by local control, because the marketing blurs it.

**Tier 1 — Cloud only.** The Home Assistant integration logs into the vendor's account and relays commands via the internet. Nothing works offline. Most Ecovacs, Roborock (stock firmware), Eufy and Samsung robots sit here by default. It's still automatable — it's just not resilient. If you decide stock cloud features are enough, see how [Roborock, Ecovacs and Dreame compare](/robot-vacuums/roborock-vs-ecovacs-vs-dreame-australia/) across different Australian floor types and pet households.

**Tier 2 — Local API, cloud-assisted setup.** The robot speaks a documented or reverse-engineered protocol on your LAN, and Home Assistant talks to it directly once you've extracted a token or key. Older Xiaomi/Roborock models are the classic example via the `xiaomi_miio` integration. Commands are local; maps and firmware updates may still involve the cloud.

**Tier 3 — Fully local, cloud severed.** The vacuum runs replacement firmware or a patched interface — [Valetudo](https://valetudo.cloud) is the main project — that removes the vendor cloud entirely and exposes MQTT to Home Assistant. Live maps, zone cleaning, fan speed, consumable counters, all on your network. This is the real thing.

If resilience matters to you, aim for Tier 3 and treat Tier 1 as a fallback.

## Valetudo: the genuinely local route

Valetudo is open-source firmware-side software that replaces the cloud connection on supported Dreame, Roborock, Viomi and a few other robots. It doesn't replace the robot's core navigation firmware — it hijacks the bit that phones home and gives you a local web UI plus MQTT with Home Assistant auto-discovery.

What you get once it's running:

- Start, stop, spot and zone cleaning as native HA entities
- Live map with room segmentation (via the `valetudo-map-card` or the ICantBelieveItsNotValetudo camera add-on)
- Fan speed, water flow, mop settings
- Consumable life sensors — brush, filter, sensors — which are perfect for maintenance reminders
- No internet dependency at all

The catch is installation. Rooting is model-and-firmware-specific. On many Dreame units it means opening the case, shorting test pads or connecting a USB cable to an internal port, and flashing a patched image. On some models the process is fully documented and takes half an hour; on others it requires soldering, or the current firmware has closed the hole.

Dreame's mid-to-upper range has historically been the most Valetudo-friendly family, and the L10s Ultra generation is well documented in the project's device list.

::product:dreame-l10s-ultra-robot-vacuum-and-mop::

Before you buy anything specifically to root it, check three things. Look at the exact model number (regional variants differ), the firmware version it ships with, and whether [Valetudo's supported robots page](https://valetudo.cloud/pages/general/supported-robots) lists a working method for that combination. Support is listed model by model. The notes on that page show rootability can hinge on the firmware version and even the hardware revision or manufacturing date, so check it again right before you buy. Buying a unit and finding it shipped with patched firmware is the most common disappointment.

And be clear-eyed about warranty: modifying the firmware may affect the manufacturer's warranty, so check the manufacturer's warranty terms before you start. Your consumer guarantees under the Australian Consumer Law are separate from a manufacturer's warranty (the [ACCC explains consumer guarantees](https://www.accc.gov.au/consumers/buying-products-and-services/consumer-rights-and-guarantees)), but how they apply to a modified device isn't something to assume either way. Seek advice for your situation. If the vacuum is a $1,500 appliance you can't afford to brick, this isn't the hobby for you.

## When the robot stays cloud-tethered

Some brands offer no easy local path. Ecovacs is the clearest example — by default the Home Assistant integration authenticates to Ecovacs' servers and relays everything through them. It exposes plenty of controls, but pull the WAN cable and your automations stop. The [Home Assistant integration](https://www.home-assistant.io/integrations/ecovacs/) does let you choose a self-hosted server instead of the cloud during setup (based on the community Bumper project). That comes with its own requirements and limitations, and device support relies on reverse engineering.

::product:ecovacs-deebot-x2-omni-square-robot-vacuum::

That's not automatically a dealbreaker. A cloud-connected vacuum with a strong app, good edge-cleaning geometry and a reliable auto-empty dock may still be the better appliance for your house than a rootable one you fight with monthly. Just decide deliberately: are you buying a smart-home component or a floor cleaner that happens to have an app?

If you go cloud, mitigate it:

- Put the vacuum on an IoT VLAN or guest network so it can reach the internet but not your NAS or cameras
- Build automations that degrade gracefully — don't make your morning routine depend on a `vacuum.start` call succeeding
- Keep a physical button or dock control in the loop for when the API has a bad day

## Local triggers matter more than local commands

Here's the part people miss. Even with a cloud vacuum, you can make the *decision-making* local, which is where most of the reliability lives.

The pattern that works best in Australian homes: a Zigbee sensor network feeding Home Assistant, with the vacuum as the actuator. Door sensors on the laundry so the robot doesn't run while the dog's food bowl is out. A presence sensor so it only cleans when the house is empty. A vibration sensor on the dryer. All of that runs on your own coordinator with zero internet.

A USB Zigbee coordinator plugged into whatever runs Home Assistant is the cheapest way in, and it's one of the cheapest, highest-value purchases you'll make for a local-first setup. Prices vary by retailer and model, so check current listings.

::product:sonoff-zigbee-3-0-usb-dongle::

Use a USB 2.0 extension lead to get the dongle away from USB 3 ports and SSDs — the 2.4 GHz interference is real and it's the number one cause of flaky Zigbee networks. Also pick a Zigbee channel that doesn't overlap your Wi-Fi; channels 15, 20 and 25 are the usual safe picks.

## Matter won't rescue you yet

[Matter 1.2 added a robot vacuum device type](https://csa-iot.org/newsroom/matter-1-2-arrives-with-nine-new-device-types-improvements-across-the-board/), and Matter is local by design — commands travel over your LAN, not a vendor server. On paper that solves everything.

In practice, Matter's vacuum support is still a fairly thin slice compared with a vendor app. Matter 1.2 covered remote start, progress notifications, cleaning modes (dry vacuuming vs wet mopping) and status details such as brush status, errors and charging. Cleaning by room or zone came later, as the service area feature in Matter 1.4, and Home Assistant only added [initial support for Matter service areas](https://www.matteralpha.com/news/home-assistant-2026-3-beta-adds-initial-support-for-matter-rvc-service-areas) in 2026.3. Don't expect live maps. Vendors that support Matter typically keep the rich features in their own app. What you actually get depends on the vendor's firmware and your controller, so check the [Home Assistant Matter integration page](https://www.home-assistant.io/integrations/matter/) for current support. So Matter gets you reliable local control of the basics, which is genuinely useful for automations, but it isn't a replacement for Valetudo or a full local integration today.

It's worth checking Matter support when buying, because it costs nothing and it's the most likely long-term path to local control without rooting.

## A sensible plan

If you want local control and you're starting from scratch:

1. Decide your tolerance for tinkering *before* you shop. Be honest.
2. If it's high, cross-reference the Valetudo supported-devices list against what Australian retailers are actually stocking, and check the model suffix carefully — AU stock sometimes differs from EU listings.
3. If it's low, buy the best appliance for your floors, accept the cloud integration, isolate it on an IoT network, and put your effort into local Zigbee triggers instead.
4. Either way, build automations that fail quietly. A vacuum that doesn't start is an annoyance; a morning routine that hangs waiting for a cloud response is a support ticket from your household.

Nothing here involves mains wiring — robot vacuums and docks run from a standard Type I 240 V outlet — so there's no licensed electrician required. If you're adding a dedicated outlet in a cupboard for the dock, that's fixed wiring, and that's a licensed electrician's job under AS/NZS 3000.
