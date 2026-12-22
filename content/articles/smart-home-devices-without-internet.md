---
id: 11
faq:
  - answer: Yes, in Google Home. Removing a Matter device from your home [resets its settings and any automations or routines](https://support.google.com/googlehome/answer/13127223?hl=en) set up for it. Note your routines before you remove it.
    question: Will I lose automations if I remove a Matter device and add it again?
  - answer: Yes. Under the Matter standard, each device should support [at least 5 controllers at once](https://www.home-assistant.io/connectivity/matter/). Remember that each app needs [its own Matter hub](https://support.google.com/googlehome/answer/13127223?hl=en).
    question: Can one Matter device work with Google Home and Apple Home at the same time?
  - answer: Some. Through Matter, Hue lights get [only basic controls](https://www.home-assistant.io/connectivity/matter/). Features like dynamic scenes and entertainment mode need the official Hue integration.
    question: Do Philips Hue lights lose features over Matter?
  - answer: Apple says footage is processed [on your Apple Home hub or in Private Cloud Compute](https://www.apple.com/newsroom/2026/10/introducing-apple-home-collection-a-new-lineup-of-smart-home-accessories/). For iCloud+ users, it's stored encrypted in iCloud for 10 days.
    question: Where does Apple Home camera footage go?
slug: smart-home-devices-without-internet
tags:
  - Local control
  - Reliability
  - Hubs
  - Matter
  - Australia
title: Do Smart Home Devices Still Work When the Internet Drops?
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
excerpt: Locally controlled Zigbee, Z-Wave, Thread and Matter devices keep working when the NBN drops. Cloud-dependent gear doesn't. Here's how to tell which is which and what to make local first.
gallery: []
featured: false
legacyId: pe4wurwf69gcoh3dx0y7nltr
postType: informative
seoTitle: Do Smart Home Devices Work When the Internet Drops?
createdAt: '2026-08-13T00:43:45.212Z'
sourceUrl: https://nxtsmarthome.com.au/hubs-and-platforms/smart-home-devices-without-internet/
updatedAt: '2026-12-10T07:03:30.735Z'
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
  id: 958
  alt: Do Smart Home Devices Still Work When the Internet Drops?
  url: /media/uploads/smart-home-devices-without-internet-cover-2026-10-18.webp
  width: 1024
  height: 576
  caption: AI-generated illustration
  filename: smart-home-devices-without-internet-cover-2026-10-18.webp
  filesize: 13850
  mimeType: image/webp
  createdAt: '2026-10-18T02:08:23.407Z'
  updatedAt: '2026-10-18T02:08:23.407Z'
publishDate: '2026-08-03T00:00:00.000Z'
publishedAt: '2026-09-24T08:36:35.058Z'
seoKeywords: ''
dateModified: '2026-12-10T07:03:30.735Z'
keyTakeaways: Smart devices that are controlled locally keep working when the NBN drops. These include Zigbee, Z-Wave, Thread and Matter devices run through a hub in your home, such as Home Assistant. Devices that need a brand's own cloud can't be reached during an outage, even with your Wi-Fi still on.
coverImageAlt: Do Smart Home Devices Still Work When the Internet Drops?
coverImageUrl: https://nxtsmarthome.com.au/covers/smart-home-devices-without-internet.webp
seoDescription: Which smart home devices keep working during an NBN outage, why cloud-based gear drops off, and how to test your own devices for local control.
readingTimeMinutes: 8
---

Smart devices that are controlled locally keep working when the NBN drops. These include Zigbee, Z-Wave, Thread and Matter devices run through a hub in your home, such as [Home Assistant](https://www.home-assistant.io/faq/works-without-internet/). Devices that need a brand's own cloud [can't be reached during an outage](https://www.home-assistant.io/faq/works-without-internet/), even with your Wi-Fi still on.

**Quick guide**

- **You want the house to keep running through outages:** choose Matter, Zigbee, Z-Wave or Thread devices and control them from a hub inside the home.
- **You already own a lot of app-controlled Wi-Fi gear:** run the test further down. Then replace the devices you would miss most.
- **You mainly want to check things from work:** you need the internet for that, whichever setup you pick.

## What is the difference between local control and cloud control?

The difference is where your command goes after you tap the app or speak to a speaker.

With cloud control, the command leaves your house. Google gives an example: a Nest Mini request to turn on a non-Matter "Works with Google Home" light [goes to Nest cloud services first, then on to the light maker's own cloud](https://support.google.com/googlehome/answer/12391458). Google also says that if your home isn't set up for Matter, [commands are sent over the internet](https://support.google.com/googlehome/answer/12391458). If that path is broken, the command never reaches the light.

With local control, the command stays on your home network. Matter devices are the clearest example. Google says commands to them are [sent directly over your home wireless network](https://support.google.com/googlehome/answer/12391458) to the device.

The weak point is the cloud path. Home Assistant warns that when a brand depends on its own cloud service, [its integration cannot reach the device while your internet is down](https://www.home-assistant.io/faq/works-without-internet/).

## Which devices keep working when the NBN goes down?

Anything that talks to a local hub over a local protocol. Home Assistant runs on [your own hardware at home](https://www.home-assistant.io/faq/works-without-internet/). That's why it can keep going during an outage. Devices connected to it over Zigbee, Z-Wave, Matter, Thread or ESPHome [need no internet connection at all](https://www.home-assistant.io/faq/works-without-internet/).

::product:nabu-casa-home-assistant-green-plug-and-play-hub::

Matter devices also work locally with the big platforms. According to Home Assistant, Matter products [always allow local control](https://www.home-assistant.io/connectivity/matter/), with no need for the internet or a cloud service.

Some newer hardware is built with outages in mind. Apple's press release for its Home Collection says the new LG cameras have built-in storage, so they [keep recording when Wi-Fi goes down](https://www.apple.com/newsroom/2026/10/introducing-apple-home-collection-a-new-lineup-of-smart-home-accessories/). The same release describes the LG smart lock as working [entirely locally](https://www.apple.com/newsroom/2026/10/introducing-apple-home-collection-a-new-lineup-of-smart-home-accessories/), so its core access functions keep running without internet. Those are the company's claims, not independent results.

Remote access is one feature local devices still can't offer without internet. Home Assistant lists [remote access among the features that still need the internet](https://www.home-assistant.io/faq/works-without-internet/).

## Do Matter devices work without internet, and does the hub need to be at home?

Yes, Matter devices work without internet when you're at home. Yes, the hub has to be at home too.

Google explains that Matter commands you give [from within your home are carried out locally](https://support.google.com/googlehome/answer/13127223?hl=en). The Google Home hub in the house [sends the command straight to the device](https://support.google.com/googlehome/answer/13127223?hl=en) over your Wi-Fi or Thread network. When you're away, the same commands [go through the cloud over the internet](https://support.google.com/googlehome/answer/13127223?hl=en).

A few setup details decide whether this works in practice:

- **One hub per app.** You need [a Matter-certified hub for each app](https://support.google.com/googlehome/answer/13127223?hl=en) you want to control the device from, such as Google Home or Apple Home.
- **Thread needs a border router.** Thread-based Matter devices need a [Thread border router to finish setup](https://support.google.com/googlehome/answer/13127223?hl=en). In a home with a mix of Thread and Wi-Fi Matter devices, you need [a hub that also works as a Thread border router](https://support.google.com/googlehome/answer/12391458). Our guide to [Thread border routers](/hubs-and-platforms/what-is-thread-border-router) explains what that box does.
- **IPv6 must be on.** Without IPv6 on your home network, Matter setup [may seem to work, but control eventually fails](https://support.google.com/googlehome/answer/12391458). Check your router settings before you blame the device.
- **Some brands still want an account.** Home Assistant notes that some makers [require an account before Matter can be turned on](https://www.home-assistant.io/connectivity/matter/), especially on their own hubs and bridges.
- **Check the logo.** A Thread logo [doesn't mean Matter support](https://www.home-assistant.io/connectivity/matter/). Look for the Matter logo itself.

::product:aqara-hub-m3-matter-zigbee-coordinator::

## Do Zigbee, Z-Wave and Thread devices need the internet to run automations?

No, as long as the automation runs on a hub in your home. Home Assistant states that Zigbee, Z-Wave and Thread devices connected to it [don't need any internet connection](https://www.home-assistant.io/faq/works-without-internet/). Because Home Assistant itself runs on your hardware, its automations keep running too.

::product:sonoff-zigbee-3-0-usb-dongle::

Thread has a second advantage during disruptions. In a Thread mesh, if one device goes down, [signals are rerouted through another device](https://support.google.com/googlehome/answer/12391458) in the network.

The catch is where you trigger things from. Home Assistant's [Apple Home, Google Home and Amazon Alexa integrations all need the internet](https://www.home-assistant.io/faq/works-without-internet/). Automations stored on the hub will run. Asking a cloud assistant to start them may not. If you're building this from scratch, our [step-by-step Home Assistant setup guide](/setup-guides/how-to-set-up-smart-home-hub-home-assistant-step-by-step) walks through the hardware.

## Do Google Home, Alexa or Siri work during an internet outage?

Expect voice control to be unreliable. Apple says network and internet issues may stop HomePod from [completing Siri requests or controlling accessories in the Home app](https://support.apple.com/en-au/122539).

For Google, the device type matters. A Nest Mini command to a non-Matter light [travels through Nest cloud services and the light maker's cloud](https://support.google.com/googlehome/answer/12391458). Neither leg works without internet.

For Alexa, the sources here cover only one point: Home Assistant's [Amazon Alexa integration needs the internet](https://www.home-assistant.io/faq/works-without-internet/).

In practice, treat voice as a convenience. Keep a physical switch, a local app or a hub dashboard for anything you need during an outage.

## Why do Wi-Fi smart devices drop off during an outage, and how do I stop it?

Two different problems look the same in the app.

The first is a real internet outage. Google says that during a provider outage, Nest products [can't connect to the internet even if your Wi-Fi is working](https://support.google.com/googlehome/answer/9239960?hl=en). They'll also show as offline if [Google's Nest service is down](https://support.google.com/googlehome/answer/9239960?hl=en), which tells you they depend on the cloud. Nest products [try to reconnect on their own](https://support.google.com/googlehome/answer/9239960?hl=en) from time to time. If you have several and they're all offline, Google suggests you [restart your router](https://support.google.com/googlehome/answer/9239960?hl=en).

The second is a fault on your own home network. Apple's HomePod support page lists a few common causes:

- **Two DHCP servers.** A network should have only one. More than one can cause [IP address conflicts that stop some devices connecting](https://support.apple.com/en-au/122539).
- **Double NAT.** If NAT is on in both your modem and your router, devices can [lose access to some network or internet resources](https://support.apple.com/en-au/122539).
- **Guest networks.** These may [block the peer-to-peer traffic](https://support.apple.com/en-au/122539) devices use to talk to each other. Keep smart gear off the guest network.
- **Weak signal.** Apple treats [two bars or fewer](https://support.apple.com/en-au/122539) on the HomePod Wi-Fi indicator as weak.

Changing your Wi-Fi name or password can also knock devices off. Apple says its Home Collection products [update their network details automatically](https://www.apple.com/newsroom/2026/10/introducing-apple-home-collection-a-new-lineup-of-smart-home-accessories/) when that happens. Every device in the range also supports Thread to [stay connected if Wi-Fi drops](https://www.apple.com/newsroom/2026/10/introducing-apple-home-collection-a-new-lineup-of-smart-home-accessories/). For dropouts that happen on normal days too, see our guide to [fixing smart home Wi-Fi dropouts](/setup-guides/fix-smart-home-wifi-dropouts).

## How do I test which of my devices are local or cloud-dependent?

You can find out with a simple test at home. Run it on a quiet afternoon, not when you need the heating.

1. **Confirm your internet is up first.** Google's check is to [load google.com on a phone or computer on your Wi-Fi with mobile data turned off](https://support.google.com/googlehome/answer/9239960?hl=en).
2. **Cut the internet but keep Wi-Fi running.** Unplug the network cable between your NBN connection box and your router. Or turn off the internet (WAN) connection in your router's settings. Your home Wi-Fi has to stay on.
3. **Turn off mobile data on your phone** so the app can't reach the cloud another way.
4. **Try each device three ways:** from its app, from its physical switch or button, and through an automation.
5. **Write down what fails.** Anything that stops responding probably relies on a brand's cloud, the situation Home Assistant describes in its [outage FAQ](https://www.home-assistant.io/faq/works-without-internet/).
6. **Reconnect and repeat for your hub's dashboard** if you use one.

Before buying replacements, check the Works with Home Assistant program. It highlights [devices tested for local control](https://www.home-assistant.io/faq/works-without-internet/).

## Which devices should you keep local first?

Home Assistant calls local devices [the most reliable way to keep your smart home running](https://www.home-assistant.io/faq/works-without-internet/) through an outage. You don't need to replace everything at once. Start with whatever would cause trouble if it stopped responding at 2am.

- **Locks.** A lock you can't operate is the worst outcome. As an example of what to look for, Apple's release says the LG lock's [core access functions continue without internet](https://www.apple.com/newsroom/2026/10/introducing-apple-home-collection-a-new-lineup-of-smart-home-accessories/). It's listed from [US$349.95 in the US and Canada](https://www.apple.com/newsroom/2026/10/introducing-apple-home-collection-a-new-lineup-of-smart-home-accessories/) only, so it isn't an Australian option for now.
- **Lights on paths you walk at night.** Hallways, stairs and bathrooms. Matter, Zigbee or Thread with a local hub covers these.
- **Heating and cooling.** If a schedule lives in a brand's cloud, it may not run during an outage.
- **Cameras.** Look for local storage. Our guide to [keeping security cameras running through a blackout or NBN outage](/security/keep-security-cameras-running-blackout-nbn-outage) covers the power side.
- **Battery sensors.** Google says battery-powered Thread devices [last longer than battery-powered Wi-Fi devices](https://support.google.com/googlehome/answer/12391458), so Thread suits door and motion sensors.

Seasonal lighting, novelty plugs and anything you only use while standing next to it can stay cloud-based.

## Useful resources

- [Home Assistant: Does it work without internet?](https://www.home-assistant.io/faq/works-without-internet/) - which protocols and features work offline, and which need the internet
- [Home Assistant: Matter](https://www.home-assistant.io/connectivity/matter/) - how Matter handles local control, multiple controllers and logo checks
- [Google: How Matter works in Google Home](https://support.google.com/googlehome/answer/13127223?hl=en) - hub, border router and away-from-home requirements
- [Google: Nest products offline](https://support.google.com/googlehome/answer/9239960?hl=en) - how to tell a provider outage from a home network fault
- [Apple: HomePod network troubleshooting](https://support.apple.com/en-au/122539) - DHCP, double NAT, guest network and signal checks

## Sources

- [Home Assistant: Works without internet FAQ](https://www.home-assistant.io/faq/works-without-internet/)
- [Home Assistant: Matter](https://www.home-assistant.io/connectivity/matter/)
- [Apple Support: HomePod network issues](https://support.apple.com/en-au/122539)
- [Apple Newsroom: Introducing Apple Home Collection](https://www.apple.com/newsroom/2026/10/introducing-apple-home-collection-a-new-lineup-of-smart-home-accessories/)
- [Google Nest Help: Nest products offline](https://support.google.com/googlehome/answer/9239960?hl=en)
- [Google Home Help: Matter in Google Home](https://support.google.com/googlehome/answer/13127223?hl=en)
- [Google Home Help: Matter and Thread explained](https://support.google.com/googlehome/answer/12391458)
