---
id: 31
legacyId: bnbazieyuwue09msirfwv1om
title: How to Keep Security Cameras Running Through a Blackout or NBN Outage
slug: how-to-keep-security-cameras-running-through-a-blackout-or-nbn-outage
excerpt: >-
  Storms, planned outages and NBN faults take most home camera systems offline
  within seconds. Here's how to keep recording using a UPS or portable power
  station, local storage, battery cameras and mobile data failover — sized for
  Australian homes.
keyTakeaways: >-
  Put your modem, router and NVR on a UPS or portable power station, and make
  sure cameras record to local storage rather than cloud-only. Add a 4G failover
  SIM and the system survives both a blackout and an NBN fault.
coverImage:
  id: 166
  legacyId: '3977'
  alt: ''
  caption: ''
  updatedAt: '2026-10-16T16:37:46.064Z'
  createdAt: '2026-10-16T16:37:23.423Z'
  url: >-
    /media/uploads/how_to_keep_security_cameras_running_through_a_bla_cover_7f2c66fa42.jpg
  filename: how_to_keep_security_cameras_running_through_a_bla_cover_7f2c66fa42.jpg
  mimeType: image/jpeg
  filesize: 88345
  width: 1536
  height: 768
gallery: []
postType: informative
publishedAt: '2026-10-16T21:41:43.081Z'
featured: false
tags:
  - security cameras
  - backup power
  - NBN
  - UPS
  - home security
  - Australia
readingTimeMinutes: 7
seoTitle: Keep Security Cameras Running in a Blackout (AU Guide)
seoDescription: >-
  How Australian homes can keep CCTV recording through blackouts and NBN
  outages: UPS sizing, local storage, battery cameras and 4G failover explained.
seoKeywords: >-
  security cameras blackout, CCTV backup power Australia, NBN outage cameras,
  UPS for NVR, battery security camera, 4G failover router, portable power
  station CCTV
source: ai
faq:
  - id: 6ad252dba25e2c0240e179b0
    question: >-
      Will my Wi-Fi cameras keep working if I only put the modem and router on a
      UPS?
    answer: >-
      Only if the cameras themselves still have power — a plug-in Wi-Fi camera
      on a normal outlet dies with the mains regardless of what your router is
      doing. On FTTP, HFC and fixed wireless you also need the NBN network
      termination device on backup, since it runs on your power. Battery-powered
      cameras are the exception, as they only need a hub or Wi-Fi they can
      reach.
  - id: 6ad252dba25e2c0240e179b1
    question: >-
      How big a power station do I need to run my modem, router and NVR for a
      few hours?
    answer: >-
      Add up the draw: an NTD is roughly 5–10 W, a modem/router 10–20 W, and a
      4-channel PoE NVR with four cameras around 35–60 W, so 60–100 W total.
      Divide usable watt-hours by that number and subtract 10–15% for inverter
      losses — about 600 Wh at a 70 W load gives roughly six to seven hours
      [VERIFY capacity and efficiency against the model's published specs].
  - id: 6ad252dba25e2c0240e179b2
    question: Is a small 650 VA desktop UPS enough for home CCTV?
    answer: >-
      At a 60–100 W load a small desktop UPS is often only good for 20–40
      minutes, which covers a brownout or a brief flicker but not a summer storm
      outage. If you want hours rather than minutes, a portable power station
      with UPS or EPS pass-through is the better fit. Check the switchover time
      too, because a slow changeover can force your modem to reboot and resync
      [VERIFY the figure on the spec sheet].
  - id: 6ad252dba25e2c0240e179b3
    question: Can I get an alert on my phone when the power goes out at home?
    answer: >-
      Yes — put a Wi-Fi smart plug on an ordinary outlet that isn't on backup
      power, then set an automation to notify you when it drops offline. Because
      your router stays up on the UPS, the plug going offline is a reliable
      blackout signal, and it tells you when power returns. This works in Home
      Assistant or via the vendor app's offline notification, if it offers one.
  - id: 6ad252dba25e2c0240e179b4
    question: Do I need an electrician to set up backup power for my cameras?
    answer: >-
      Running an extension lead from a portable power station to your existing
      gear is fine to do yourself. Hardwiring a backup supply, adding a new
      circuit, running PoE cabling through walls or any work at the switchboard
      is licensed electrical work under AS/NZS 3000 in every state and
      territory, so you need a licensed electrician [VERIFY current requirements
      with your state regulator].
categories:
  - id: 8
    legacyId: a1agni04sox35zmd5s78oa85
    name: Security & Cameras
    slug: security
    order: 0
    updatedAt: '2026-10-16T16:37:46.256Z'
    createdAt: '2026-08-13T00:43:42.038Z'
    _status: published
author:
  id: 1
  legacyId: ud61ood1bcell6r9unpjogs1
  name: K Curtis
  slug: k-curtis
  role: Editor
  bio: >-
    Kritin Curtis writes practical smart home guides for NXT Smart Home, with a
    focus on Australian homes, rental-friendly installs, home networking,
    security cameras, video doorbells, and everyday automation. Kritin has an
    extensive background in IT and has worked remotely as a freelancer for the
    past five years. His work explains what smart devices actually do in real
    homes, where they fail, and what Australian buyers should check before
    choosing hubs, sensors, cameras, locks, plugs or connected appliances.
  sameAs:
    - href: 'https://www.linkedin.com/in/kritincurtis/'
      label: LinkedIn
  avatar:
    id: 192
    legacyId: '7598'
    alt: ''
    caption: ''
    updatedAt: '2026-10-16T16:37:46.186Z'
    createdAt: '2026-10-16T16:37:23.627Z'
    url: /media/uploads/my_Photo_Copy_d906a8ec01.jpg
    filename: my_Photo_Copy_d906a8ec01.jpg
    mimeType: image/jpeg
    filesize: 95777
    width: 741
    height: 834
  updatedAt: '2026-10-18T01:59:10.245Z'
  createdAt: '2026-08-22T21:05:59.312Z'
  _status: published
updatedAt: '2026-10-23T08:00:14.056Z'
createdAt: '2026-08-23T00:02:05.252Z'
_status: published
---
A blackout is exactly when you want your cameras working, and it's usually the moment they stop. Most home CCTV setups have three single points of failure stacked on top of each other: mains power to the cameras or recorder, mains power to the modem and router, and the NBN service itself. Knock out any one and a cloud-based camera goes dark.

The fix isn't complicated, but it does need to be deliberate. Below is how the failure chain actually works, and what to do about each link.

## What actually fails when the power drops

Work through your own setup in this order:

**Your NBN connection equipment.** On FTTP, HFC and fixed wireless there's an NBN-supplied network termination device in your home that runs on your power. No mains, no NTD, no internet — even if the network outside is fine. FTTN and FTTC draw signal from a powered node in the street, which has its own limited battery reserve, but your modem is still on your electricity bill. Some FTTP installs have an optional battery backup unit for the voice port, which does not keep the data ports alive [VERIFY with your retailer for your connection type].

**Your router and any Wi-Fi mesh nodes.** These die instantly. Wi-Fi cameras then have nothing to associate with.

**The cameras and recorder.** PoE cameras are powered from the NVR or a PoE switch, so both need backup. Plug-in Wi-Fi cameras need their own outlet.

**The NBN service itself.** A network fault or a planned outage takes your internet away while the lights stay on. Cloud-only cameras stop uploading, stop sending notifications, and in many cases stop recording altogether.

That last point matters most: **power backup and internet backup are two separate problems**, and you need an answer to both.

## Step one: put the network and recorder on a UPS

The cheapest meaningful upgrade is a line-interactive UPS or a portable power station with UPS pass-through, feeding your modem, router and NVR from one point.

Rough draw for a typical Australian setup:

- NBN NTD: 5–10 W
- Modem/router: 10–20 W
- Mesh node: 5–10 W each
- 4-channel PoE NVR with four cameras: 35–60 W

Call it 60–100 W total. Divide usable battery capacity in watt-hours by that figure, then knock off 10–15% for inverter losses. A 600 Wh station running a 70 W load gives you roughly six to seven hours [VERIFY capacity and inverter efficiency against the model's published specs]. A small 650 VA desktop UPS, by contrast, is often only 20–40 minutes at that load — fine for a brownout, useless for a summer storm.

::product:voltx-e600-portable-power-station::

Two things to check before you buy any power station for this job. First, switchover time in UPS or EPS mode: if the changeover is slow, your modem may reboot and take two to three minutes to resync — an eternity if it happens repeatedly during a flickering supply [VERIFY the switchover figure on the spec sheet]. Second, whether the unit can stay plugged in and charging indefinitely without the manufacturer voiding warranty for pass-through use.

**Electrical note:** running an extension lead from a power station to your gear is fine. Hardwiring a backup supply, adding a new circuit, installing PoE cabling through walls or touching your switchboard is licensed electrical work under AS/NZS 3000 in every Australian state and territory. Get a licensed electrician [VERIFY current requirements with your state regulator].

## Step two: record locally, not just to the cloud

If your cameras only record to a vendor's cloud, an NBN outage means no footage at all — the exact scenario where footage matters.

Prioritise systems that write to local storage first and treat the cloud as a copy:

- **NVR or DVR with an internal hard drive.** Keeps recording with zero internet. Just make sure the recorder itself is on the UPS.
- **microSD in the camera.** Common on Tapo, Reolink, Eufy and similar. Cheap insurance, but the card is stolen along with the camera.
- **A hub with local backup storage.** Some battery camera ecosystems record to the base station as well as the cloud.

::product:arlo-ultra-2-4k-spotlight-camera::

Battery cameras are the other half of this. A camera running on its own rechargeable pack doesn't care that the house has no power — it only cares whether it can reach a hub or Wi-Fi. Pair battery cameras with a hub on backup power and you have a system that survives a blackout end to end. Check whether your model supports local storage on the hub and whether that's tied to a subscription tier [VERIFY current plan inclusions, as these change].

## Step three: add mobile data failover for NBN faults

For outages where the power is fine but the line is down, you need a second path to the internet.

**Router with a SIM slot or USB modem failover.** Many mid-range routers will fail over to a 4G/5G SIM automatically. A cheap prepaid data SIM on a different carrier to your NBN backhaul is the sensible choice — Telstra and Optus have separate networks, so a fault on one doesn't necessarily hit the other.

**Standalone 4G modem on a smart plug.** Lower cost, but it won't switch automatically unless your router supports dual WAN.

**Phone hotspot.** A manual fallback, not a plan.

Be realistic about wide-area events. In a regional blackout, mobile towers run on their own batteries and typically hold for a matter of hours before generators are needed [VERIFY current carrier resilience commitments]. Local recording is what carries you past that point.

## Step four: know the moment it happens

If your network gear is on backup power but the rest of the house isn't, you can turn that asymmetry into an alert. Put a Wi-Fi smart plug on an ordinary, non-backed-up outlet and set an automation to notify you when it goes offline. The plug losing mains while the router stays up is a reliable blackout signal — and works in Home Assistant, or with the vendor app's offline notification if it offers one.

::product:tp-link-tapo-p100-mini-smart-wi-fi-socket-plug::

It's a two-minute setup that also tells you when power is restored, which is useful if you're away and need to know whether the freezer has been off for four hours or forty.

## Test it before you need it

Once a quarter, pull the plug on the UPS input and time how long the system actually lasts. Confirm the cameras keep recording, the NVR keeps writing, and any 4G failover engages without you touching it. Batteries degrade, firmware updates change power behaviour, and a plan you've never tested is a guess.

One last consideration: recording obligations don't pause during an outage. Camera placement, audio recording and any monitoring that captures neighbouring property or shared areas are governed by state surveillance devices and privacy legislation, and the rules differ between jurisdictions and between owners and renters [VERIFY current requirements for your state and your tenancy agreement].

## Sources

- [Energy Safe Victoria: Electrical DDIY – Don't do it yourself](https://www.energysafe.vic.gov.au/electrical-ddiy-dont-do-it-yourself)
- [Electrical Safety Office Queensland: Don't do your own electrical work](https://www.electricalsafety.qld.gov.au/ddiy)
- [NSW Government: Making changes to a rental property](https://www.nsw.gov.au/housing-and-construction/rules/making-changes-to-a-rental-property)
- [Consumer Affairs Victoria: Renters making changes to the property](https://www.consumer.vic.gov.au/housing/renting/repairs-alterations-safety-and-pets/renters-making-changes-to-the-property)
- [OAIC: Security cameras](https://www.oaic.gov.au/privacy/your-privacy-rights/surveillance-and-monitoring/security-cameras)
