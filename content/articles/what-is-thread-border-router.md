---
id: 73
faq:
  - answer: Check that IPv6 is turned on in your router. Google says that without IPv6, setup [may appear to succeed](https://support.google.com/googlenest/answer/12391458?hl=en), but control eventually fails because Matter needs it.
    question: Why did my Matter device set up fine, then stop working?
  - answer: In the Google TV Streamer's case, it means the streamer's Thread is [not currently active](https://support.google.com/googletv/answer/15178609?hl=en&co=GENIE.Platform%3DAndroid) and isn't communicating with Thread devices. Check that Thread hasn't been switched off in its settings.
    question: What does "Your device requires a Thread border router" mean?
  - answer: |-
      Thread-enabled iPhones on iOS 18 can pair and manage Thread accessories locally. Apple notes this [may require an update](https://support.apple.com/en-us/102135) from the accessory maker, so check the maker's app for firmware.

      For more on how Matter ties border routers, hubs and devices together, see our guide to [what Matter is](/hubs-and-platforms/what-is-matter-smart-home-australia).
    question: My iPhone won't pair a Thread accessory directly. Why?
slug: what-is-thread-border-router
title: What Is a Thread Border Router (and Do You Already Own One)?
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
excerpt: A Thread border router links your Thread smart devices to your home Wi-Fi or Ethernet. Many Apple TV, HomePod and Google Nest devices already act as one. Here's how to check which ones you have.
gallery:
  - id: 76
    alt: ''
    url: /media/uploads/what_is_a_thread_border_router_and_do_you_already_gallery_1_78711976c1.jpg
    width: 1024
    height: 768
    caption: AI-generated illustration
    filename: what_is_a_thread_border_router_and_do_you_already_gallery_1_78711976c1.jpg
    filesize: 79439
    legacyId: '7476'
    mimeType: image/jpeg
    createdAt: '2026-10-16T16:37:22.991Z'
    updatedAt: '2026-10-18T01:47:52.268Z'
  - id: 77
    alt: ''
    url: /media/uploads/what_is_a_thread_border_router_and_do_you_already_gallery_2_c2c0265b88.jpg
    width: 1024
    height: 768
    caption: AI-generated illustration
    filename: what_is_a_thread_border_router_and_do_you_already_gallery_2_c2c0265b88.jpg
    filesize: 86328
    legacyId: '7475'
    mimeType: image/jpeg
    createdAt: '2026-10-16T16:37:22.996Z'
    updatedAt: '2026-10-18T01:47:52.272Z'
featured: false
legacyId: xl60ycgfpnb0ay9twhuc08n5
postType: informative
seoTitle: What Is a Thread Border Router? Do You Already Own One?
createdAt: '2026-09-25T21:32:47.001Z'
updatedAt: '2026-12-10T08:32:38.530Z'
categories:
  - id: 5
    name: Hubs & Platforms
    slug: hubs-and-platforms
    order: 0
    _status: published
    legacyId: rdw596573jt32mz2tvel8fjw
    createdAt: '2026-08-13T00:43:41.866Z'
    updatedAt: '2026-10-16T16:37:46.228Z'
coverImage:
  id: 977
  alt: What Is a Thread Border Router (and Do You Already Own One)?
  url: /media/uploads/what-is-thread-border-router-cover-2026-10-18.webp
  width: 1024
  height: 576
  caption: AI-generated illustration
  filename: what-is-thread-border-router-cover-2026-10-18.webp
  filesize: 18754
  mimeType: image/webp
  createdAt: '2026-10-18T02:08:24.092Z'
  updatedAt: '2026-10-18T02:08:24.092Z'
publishDate: '2026-09-25T21:32:47.026Z'
publishedAt: '2026-10-06T18:43:00.434Z'
seoKeywords: ''
dateModified: '2026-12-10T08:32:38.530Z'
keyTakeaways: A Thread border router creates a Thread wireless network and connects it to your home Wi-Fi or Ethernet. You may already own one. Apple's HomePod mini, HomePod (2nd generation) and Apple TV 4K are all on Apple's list of Thread-enabled home hubs. So are Google's Nest Hub (2nd gen), Nest Hub Max and Google TV Streamer.
seoDescription: A Thread border router links Thread smart devices to your Wi-Fi. See which Apple TV, HomePod and Google Nest devices already act as one in your home.
readingTimeMinutes: 6
---

A Thread border router creates a Thread wireless network and connects it to your home Wi-Fi or Ethernet. You may already own one. Apple's HomePod mini, HomePod (2nd generation) and Apple TV 4K are [all on Apple's list](https://support.apple.com/en-us/102135) of Thread-enabled home hubs. So are Google's [Nest Hub (2nd gen), Nest Hub Max](https://support.google.com/googletv/answer/15178609?hl=en&co=GENIE.Platform%3DAndroid) and Google TV Streamer.

**Quick check: do you already have one?**

- **Apple TV 4K (3rd generation) with an Ethernet port (128GB):** yes. The Wi-Fi-only 64GB model does not list Thread.
- **HomePod mini or HomePod (2nd generation):** yes.
- **Nest Hub (2nd gen), Nest Hub Max or Google TV Streamer:** yes.
- **Google Home Speaker (2026):** yes. Nest Audio and Nest Mini are Wi-Fi only.
- **Home Assistant Yellow:** it runs Zigbee, not Thread, out of the box.

## What does a Thread border router actually do?

Google describes a Thread border router as [a special hub](https://support.google.com/googlenest/answer/12391458?hl=en) that connects all your Thread devices by creating a wireless Thread network. That network is a mesh. Each Thread device you add makes the mesh stronger, and if one device goes down, signals get rerouted through others.

The border router is the bridge out of that mesh. It lets devices [communicate between a Thread network and other networks](https://support.google.com/googletv/answer/15178609?hl=en&co=GENIE.Platform%3DAndroid), usually Wi-Fi or Ethernet. That's how your phone app or voice assistant reaches a Thread lock or sensor.

It doesn't do much thinking. According to [Home Assistant](https://www.home-assistant.io/connectivity/thread/), the border router forwards packets between your local network and the Thread mesh without looking at their contents. Control comes from your platform, such as Apple Home, Google Home or Home Assistant.

## How is Thread different from Zigbee and Wi-Fi?

Thread and Zigbee share the same radio standard, IEEE 802.15.4. The difference is that Thread gives devices [IP connectivity similar to Wi-Fi](https://www.home-assistant.io/connectivity/thread/). Unlike Zigbee, Thread can't control devices on its own. It is just a communication protocol.

Google says battery-powered Thread devices [last longer](https://support.google.com/googlenest/answer/12391458?hl=en) than battery-powered Wi-Fi devices. That matters for door sensors and locks that you don't want to recharge often.

For a side-by-side look at all the main protocols, see our guide to [Zigbee vs Z-Wave vs Thread vs Wi-Fi](/hubs-and-platforms/zigbee-vs-zwave-vs-thread-vs-wifi). If the Thread and Matter labels still blur together, our explainer on [Thread vs Matter](/hubs-and-platforms/thread-vs-matter-difference) separates them.

## Which Apple TV 4K models have Thread?

On Apple's spec sheet for the Apple TV 4K (3rd generation), Thread networking appears [only in the Wi-Fi + Ethernet model's](https://support.apple.com/en-us/111839) connectivity list. That model has 128GB of storage. The Wi-Fi-only model has 64GB and doesn't list Thread, so it isn't a border router. The 3rd generation came out in 2022.

Apple's Matter guidance names the [Apple TV 4K (3rd generation or later) Wi-Fi + Ethernet](https://support.apple.com/en-us/102557) as a Thread-enabled home hub. Home Assistant's list of working border routers also includes the [Apple TV 4K (2nd generation)](https://www.home-assistant.io/connectivity/thread/).

The easy way to tell: look at the back. An Ethernet port on a 3rd-generation box means you have the Thread model.

::product:apple-tv-4k-128gb-wi-fi-ethernet-thread::

An Apple TV only becomes a home hub once you [add it to a room](https://support.apple.com/en-us/102557) in the Home app. HomePods become home hubs automatically when you set them up.

## Which HomePods and Google devices count?

Apple lists the [HomePod (2nd generation)](https://support.apple.com/en-us/111843) as a Thread-enabled home hub that works with HomeKit or Matter Thread accessories. It came out in 2023. HomePod mini is also on Apple's list.

On the Google side, the [Nest Hub (2nd gen) and Nest Hub Max](https://support.google.com/googletv/answer/15178609?hl=en&co=GENIE.Platform%3DAndroid) displays are border routers, as is the Google TV Streamer. For speakers, the only one on Google's list of hubs that handle Matter over both Wi-Fi and Thread is the [Google Home Speaker (2026)](https://support.google.com/googlenest/answer/12391458?hl=en). Nest Audio and Nest Mini sit on the Wi-Fi-only list.

## Do you need a border router for Matter-over-Thread locks and sensors?

Apple and Google both say yes, with an exception for newer iPhones. Look for the "Built on Thread: requires border router" logo. It means [Thread is the only protocol](https://www.home-assistant.io/connectivity/thread/) the device supports, and it can't talk over Wi-Fi.

Google says that if your Matter devices use a [mix of Thread and Wi-Fi](https://support.google.com/googlenest/answer/12391458?hl=en), you need a hub that is also a Thread border router.

Apple's position has some nuance. Apple states that Thread accessories [require a Thread-enabled home hub](https://support.apple.com/en-us/102135) or a compatible third-party border router. The same page says an iPhone on iOS 18 or later can add and control Matter accessories without a home hub. iPhone 15 Pro, 15 Pro Max and later models can also control Thread accessories without one. Even so, Apple recommends setting up a home hub for the best experience.

## Can you have more than one border router, from different brands?

Yes. Thread can use [multiple border routers in a single network](https://www.home-assistant.io/connectivity/thread/), which widens coverage and lowers the risk of a single point of failure.

Mixing brands has one catch. Border router configuration isn't part of the Thread standard, so Apple and Google border routers are set up by their own ecosystems. Google offers a workaround with credential sharing. It lets devices, [even from a different ecosystem](https://support.google.com/googletv/answer/15178609?hl=en&co=GENIE.Platform%3DAndroid), join an existing Google TV Streamer Thread network.

::product:aqara-hub-m3-matter-zigbee-coordinator::

Our [smart home hub buying guide](/buying-guides/smart-home-hub-buying-guide-australia) covers how to pick a main platform if you're running more than one.

## Which hubs combine Zigbee and Thread?

Be careful with assumptions here. Home Assistant says its Yellow, Connect ZBT-1 and Connect ZBT-2 [run Zigbee, not Thread](https://www.home-assistant.io/connectivity/thread/) out of the box. If Thread is the reason you're buying one, check the current product documentation before you rely on it.

## What happens if the border router is turned off or unplugged?

Expect some devices to drop out. Google warns that turning off Thread on the Google TV Streamer stops it acting as a border router, and [some smart home devices may lose connection or functions](https://support.google.com/googletv/answer/15178609?hl=en&co=GENIE.Platform%3DAndroid).

More than one border router helps here. Google notes a home can have several Thread mesh extenders. If one goes offline, Thread devices can find another and keep communicating.

When something stops responding, start with Apple's basic check. Confirm the home hub is [in your home, connected to your Wi-Fi and powered on](https://support.apple.com/en-us/102557). Keep the Apple TV or HomePod on mains power rather than a switched outlet someone turns off at night.

## Useful resources

- [Apple: Set up a home hub](https://support.apple.com/en-us/102135) - which Apple devices act as home hubs and what iOS 18 iPhones can do without one
- [Apple TV 4K (3rd generation) tech specs](https://support.apple.com/en-us/111839) - connectivity and storage for the Wi-Fi and Wi-Fi + Ethernet models
- [Google Nest Help: Matter hubs and Thread border routers](https://support.google.com/googlenest/answer/12391458?hl=en) - Google's hub lists and its IPv6 requirement
- [Google TV Help: Thread on Google TV Streamer](https://support.google.com/googletv/answer/15178609?hl=en&co=GENIE.Platform%3DAndroid) - turning Thread on or off and sharing credentials
- [Home Assistant: Thread](https://www.home-assistant.io/connectivity/thread/) - how border routers work and which ones Home Assistant lists

## Sources

- [Apple Support: Set up a home hub](https://support.apple.com/en-us/102135)
- [Apple Support: Apple TV 4K (3rd generation) tech specs](https://support.apple.com/en-us/111839)
- [Apple Support: Matter accessories in the Home app](https://support.apple.com/en-us/102557)
- [Apple Support: HomePod (2nd generation) tech specs](https://support.apple.com/en-us/111843)
- [Google Nest Help: Matter hubs and Thread border routers](https://support.google.com/googlenest/answer/12391458?hl=en)
- [Google TV Help: Thread on Google TV Streamer](https://support.google.com/googletv/answer/15178609?hl=en&co=GENIE.Platform%3DAndroid)
- [Home Assistant: Thread](https://www.home-assistant.io/connectivity/thread/)
