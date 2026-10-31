---
id: 48
legacyId: p7i43197xntp9ocpz4a2d3pi
title: >-
  How to Build a Home Assistant Energy Dashboard That Tracks Solar Export and
  Time-of-Use Tariffs
slug: home-assistant-energy-dashboard-solar-export-time-of-use-tariffs
excerpt: >-
  Home Assistant's Energy dashboard is free, but it only becomes useful once it
  separates solar export from grid import and prices each kilowatt-hour at the
  right peak, shoulder or off-peak rate. Here's how to wire up the data, the
  tariffs and the sanity checks.
keyTakeaways: >-
  Feed Home Assistant separate cumulative kWh sensors for grid import, grid
  export and solar production, then attach a template sensor that returns your
  current peak, shoulder or off-peak rate as the price entity for each source.
  Add a utility_meter with tariffs to see how many kilowatt-hours you actually
  burn in the expensive window.
coverImage:
  id: 11
  legacyId: '3988'
  alt: ''
  caption: AI-generated illustration
  updatedAt: '2026-10-18T01:47:52.551Z'
  createdAt: '2026-10-16T16:37:22.656Z'
  url: >-
    /media/uploads/how_to_build_a_home_assistant_energy_dashboard_tha_cover_8b1967a459.webp
  filename: how_to_build_a_home_assistant_energy_dashboard_tha_cover_8b1967a459.webp
  mimeType: image/webp
  filesize: 74032
  width: 1536
  height: 768
gallery: []
postType: informative
publishDate: '2026-08-23T00:45:30.696Z'
dateModified: '2026-09-24T07:42:54.336Z'
publishedAt: '2026-10-05T20:22:43.836Z'
featured: false
tags:
  - Home Assistant
  - Solar
  - Energy Monitoring
  - Time-of-Use Tariffs
  - Smart Meters
  - DIY Setup
readingTimeMinutes: 9
seoTitle: 'Home Assistant Energy Dashboard: Solar Export & TOU Setup'
seoDescription: >-
  Set up a Home Assistant energy dashboard that separates solar export from grid
  import and prices peak, shoulder and off-peak tariffs correctly.
seoKeywords: >-
  home assistant energy dashboard, solar export monitoring, time of use tariff
  home assistant, utility meter tariffs, bidirectional energy meter australia,
  feed-in tariff tracking, riemann sum integration, zigbee energy monitoring
source: ai
faq:
  - id: 6ad252dba25e2c0240e17a06
    question: >-
      My inverter integration only gives me watts. Why won't the Energy
      dashboard accept it?
    answer: >-
      The Energy dashboard needs cumulative kilowatt-hour sensors with
      `state_class: total_increasing`, not instantaneous power readings. Convert
      a watts sensor using a Riemann sum integral helper (Settings → Devices &
      Services → Helpers → Integration) set to the trapezoidal method with kWh
      output. Treat the result as an approximation — expect a percent or two of
      drift versus your retailer's meter.
  - id: 6ad252dba25e2c0240e17a07
    question: Can I fit CT clamps around my main tails myself if I'm careful?
    answer: >-
      It's not a DIY job. Fitting CT clamps around the main conductors means
      working inside your switchboard, which is a job for a licensed
      electrician, regardless of what overseas DIY videos show. Licensing and
      certification rules differ by state and territory, so check with your
      local electrical safety regulator. Budget for a sparky call-out on top of
      the hardware cost.
  - id: 6ad252dba25e2c0240e17a08
    question: >-
      My inverter reports generation and house consumption but the export figure
      looks wrong. What's missing?
    answer: >-
      Many inverters can't produce clean bidirectional grid data unless a
      consumption CT has been fitted at the switchboard. Without it, Home
      Assistant can't distinguish exporting 3 kW from self-consuming 3 kW. A
      dedicated bidirectional CT-clamp meter on the main tails solves this
      independently of your inverter brand.
  - id: 6ad252dba25e2c0240e17a09
    question: >-
      Will a TP-Link Tapo P100 show up in the Energy dashboard's individual
      devices section?
    answer: >-
      No — the P100 is a switching-only plug, so it won't contribute a kWh
      figure. It's still useful for shifting a load such as a pool pump or
      dishwasher into your solar window or off-peak period via automation. If
      you want measurement too, look for an energy-monitoring model in the same
      family, such as the Tapo P110 or P110M, which Home Assistant's TP-Link
      integration can feed into the Energy dashboard. Check current stock and
      pricing with your retailer.
  - id: 6ad252dba25e2c0240e17a0a
    question: >-
      Home Assistant's cost total doesn't match my electricity bill. Should I be
      worried?
    answer: >-
      A few percent variance is expected from Riemann sum approximation, CT
      accuracy tolerance and clock drift. A gap of around twenty percent usually
      points to something structural — a missed tariff boundary, daylight saving
      not handled, or an inverter reporting AC output where you assumed DC. Also
      remember the dashboard costs energy only, so your daily supply charge sits
      outside it entirely.
categories:
  - id: 9
    legacyId: k7tw9kzpxlnx8qy1mi6fz8fk
    name: Setup Guides
    slug: setup-guides
    order: 0
    updatedAt: '2026-10-16T16:37:46.263Z'
    createdAt: '2026-08-13T00:43:42.102Z'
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
updatedAt: '2026-10-18T01:35:14.804Z'
createdAt: '2026-08-23T00:22:53.071Z'
_status: published
---
Australia has the highest rooftop solar uptake in the world, and most of us are now on some flavour of time-of-use billing. Yet the app that came with your inverter probably shows you a pretty generation curve and nothing about what your electricity actually *cost* yesterday.

Home Assistant's built-in Energy dashboard can do that job properly — but only if you feed it the right sensors and tell it your tariff structure. This guide walks through the whole chain: getting solar and grid data in, splitting import from export, layering time-of-use pricing on top, and checking the result against a real bill.

## The short version: what the Energy dashboard actually needs

Before you install anything, understand the shape of the data Home Assistant wants. The Energy dashboard is fussy about one thing above all: it needs **cumulative kWh sensors** with `state_class: total_increasing`, not instantaneous watts.

At minimum you want four entities:

- **Grid consumption** — total kWh imported from the grid
- **Return to grid** — total kWh exported
- **Solar production** — total kWh generated by your panels
- **Battery in/out** — if you have storage

If your inverter or meter only publishes power in watts, you convert it using the **Riemann sum integral** helper (Settings → Devices & Services → Helpers → Integration). Set it to the trapezoidal method with kilowatt-hour output. It's an approximation, so expect it to drift a percent or two from your retailer's meter — fine for insight, not for disputing a bill.

## Getting solar and grid data into Home Assistant

Start with your inverter. Home Assistant has built-in integrations for **[Fronius](https://www.home-assistant.io/integrations/fronius/), [SMA](https://www.home-assistant.io/integrations/sma/), [Enphase Envoy](https://www.home-assistant.io/integrations/enphase_envoy/), [GoodWe](https://www.home-assistant.io/integrations/goodwe/) and [Tesla Powerwall](https://www.home-assistant.io/integrations/powerwall/)**, all of which poll locally, plus a built-in **[SolarEdge](https://www.home-assistant.io/integrations/solaredge/)** integration that polls SolarEdge's cloud. **Huawei SUN2000** and **Sungrow** inverters are covered by community projects rather than the core install — the [Huawei Solar](https://github.com/wlcrs/huawei_solar) custom integration (installed via HACS) and a [Modbus YAML package for Sungrow](https://github.com/mkaiser/Sungrow-SHx-Inverter-Modbus-Home-Assistant). Support differs between models and firmware versions (Powerwall 3, for example, exposes fewer entities than Powerwall 2), so check the integration page for your exact model before you buy anything. Local polling over your LAN is always preferable to a cloud API — it survives internet outages and won't get rate-limited.

The catch: many inverters report solar generation and site consumption, but not clean bidirectional grid figures unless you've had a **consumption CT** fitted at the switchboard. Without it, Home Assistant can't tell the difference between "exporting 3 kW" and "self-consuming 3 kW".

That's where a dedicated bidirectional meter earns its place. A CT-clamp WiFi meter sits on your main tails and reports import and export separately, independent of the inverter brand.

::product:iammeter-wem3050t-wifi-energy-meter::

According to [IAMMETER's product page](https://www.iammeter.com/products/3phase-meter-3050t), the WEM3050T is a three-phase meter that also covers single-phase and split-phase installs. It measures import and export separately, and publishes locally over Modbus/TCP, MQTT or an HTTP API, with Home Assistant support. That's exactly what a local Home Assistant install wants. IAMMETER lists the WEM3080 as its single-phase model and the WEM3080T as another three-phase option.

**Electrical warning, plainly stated:** fitting CT clamps around the main conductors means working inside your switchboard. Treat it as a job for a licensed electrician, not a DIY project, regardless of what an overseas YouTube video shows. Licensing and certification rules are set state by state, so check with your state or territory's electrical safety regulator (in Victoria, for example, [Energy Safe Victoria](https://www.energysafe.vic.gov.au/certificates-electrical-safety/obligations-and-guidelines/prescribed-and-non-prescribed-work) covers switchboard work and certificates of electrical safety). Budget for a sparky call-out on top of the hardware cost.

A no-touch alternative may exist, depending on where you live. Some Victorian distributors let you connect an in-home display to your smart meter ([Jemena's smart meter page](https://www.jemena.com.au/electricity/existing-connections/usage-and-costs/my-smart-meter/) mentions this option), and some retailers and metering providers offer usage-data portals. Whether you can get a live local feed at all depends on your meter, your metering provider and your distributor, so ask them before you buy a meter-reading gadget.

## Splitting import from export correctly

This is where most first attempts go wrong. Bidirectional meters often publish a single signed power value — positive when importing, negative when exporting. The Energy dashboard needs two separate, always-increasing sensors.

Create two template sensors that split the signal:

```yaml
template:
  - sensor:
      - name: "Grid import power"
        unit_of_measurement: "W"
        device_class: power
        state: >
          {{ [states('sensor.grid_power') | float(0), 0] | max }}
      - name: "Grid export power"
        unit_of_measurement: "W"
        device_class: power
        state: >
          {{ [states('sensor.grid_power') | float(0), 0] | min | abs }}
```

Then run each through its own Riemann sum integration helper to get `sensor.grid_import_energy` and `sensor.grid_export_energy`. Those are the two entities you point the Energy dashboard at.

If your meter already gives you separate lifetime import and export registers, skip all of this and use them directly — they'll be more accurate.

## Layering time-of-use tariffs on top

Home Assistant supports two costing approaches per source: a fixed price, or **an entity that tracks the current price per kWh**. For time-of-use billing you want the second.

Build a template sensor that returns the right rate for the current time. As one example, at the time of writing Ausgrid's residential [time-of-use network tariff](https://www.ausgrid.com.au/your-energy-use/smarter-energy-use/understanding-network-tariffs/time-of-use-pricing) has a peak from 3pm to 9pm every day in June–August and November–March, and off-peak at all other times. Ausgrid itself notes that retailers can apply different periods, and [Energy Made Easy](https://www.energymadeeasy.gov.au/article/electricity-tariffs) points out that some plans add shoulder periods or more. So **your windows and rates are set by your distributor and retailer and will differ**. Read your own bill or your plan's Basic Plan Information Document rather than copying mine. The times in the example below are illustrative only.

```yaml
template:
  - sensor:
      - name: "Electricity import price"
        unit_of_measurement: "AUD/kWh"
        state: >
          {% set h = now().hour %}
          {% set weekday = now().weekday() < 5 %}
          {% if weekday and 14 <= h < 20 %}
            0.5400
          {% elif 7 <= h < 22 %}
            0.3100
          {% else %}
            0.2200
          {% endif %}
```

Those rates and times are illustrative examples, not real prices — replace them with the figures from your own bill or plan. Rates vary widely by state, distributor and plan; you can look up and compare plans on [Energy Made Easy](https://www.energymadeeasy.gov.au/article/electricity-tariffs), or on [Victorian Energy Compare](https://compare.energy.vic.gov.au/) in Victoria.

Do the same for your **feed-in tariff** and attach it to the "Return to grid" source. According to [energy.gov.au](https://www.energy.gov.au/solar/financial-benefits-solar/electricity-pricing-plans-and-tariffs), most feed-in tariffs pay a single rate, but some retailers in some areas offer variable ones. These include time-of-use feed-in tariffs, typically lower in the middle of the day and higher in the evening. Check which type your plan has. If you're on a wholesale-linked plan whose price moves through the day, an integration that pulls live pricing is a better fit than a hardcoded template.

For per-period *totals* rather than just costs, add a `utility_meter` with tariffs:

```yaml
utility_meter:
  daily_grid_import:
    source: sensor.grid_import_energy
    cycle: daily
    tariffs:
      - peak
      - shoulder
      - offpeak
```

Then write a simple time-triggered automation calling `select.select_option` on the generated `select.daily_grid_import` entity to switch tariffs at each boundary. Now you can see exactly how many kilowatt-hours you burn in the expensive window — which is the number that actually moves your bill.

## Adding device-level monitoring and load shifting

Once the whole-house picture is right, individual circuits tell you where to act. The Energy dashboard has a separate "Individual devices" section for exactly this.

Zigbee smart plugs with energy metering are the cheapest way in, and running them through a local coordinator keeps everything off the cloud and off your WiFi.

::product:sonoff-zigbee-3-0-usb-dongle::

Paired with ZHA or Zigbee2MQTT, a USB coordinator gives you a local Zigbee network for metering plugs, and Zigbee devices generally report energy as a cumulative total already — no integration helper required.

WiFi plugs are the simpler option if you'd rather not run a mesh. Just check the model number before you buy: within the Tapo range, some variants meter energy and some don't.

::product:tp-link-tapo-p100-mini-smart-wi-fi-socket-plug::

The P100 is a switching-only plug — useful for *shifting* a load into your solar window or off-peak period via automation, but it won't contribute a kWh figure to the dashboard. If you need the measurement as well, look for the energy-monitoring variants in the same family: TP-Link Australia lists the [Tapo P110](https://www.tapo.com/au/product/smart-plug/tapo-p110/) and P110M as energy-monitoring plugs. Home Assistant's [TP-Link integration](https://www.home-assistant.io/integrations/tplink/) controls them locally and creates consumption sensors that can feed the Energy dashboard. Check current stock and pricing with your retailer.

The highest-value automation here is usually the dumbest one: trigger the pool pump, dishwasher or hot water element when solar export exceeds a threshold for a sustained period, and stop when it drops. Every kilowatt-hour you self-consume is worth the difference between your import rate and your feed-in rate. For most newer solar owners the feed-in tariff is much lower than the retail rate, as [energy.gov.au](https://www.energy.gov.au/solar/financial-benefits-solar/electricity-pricing-plans-and-tariffs) notes, so the gap is usually worth chasing — work out your own figure from the rates on your bill. (Early adopters on gross-metering arrangements are the exception: self-consumption doesn't carry the same benefit there.)

## Sanity-checking against your actual bill

Don't trust the dashboard until you've reconciled it once. Wait for a full billing period, then compare Home Assistant's total import, total export and total cost against the retailer's statement.

A few percent variance is normal — Riemann sum approximation, CT accuracy tolerance and clock drift all contribute. A twenty percent gap means something structural is wrong: usually a missed tariff boundary, daylight saving not being handled, or an inverter reporting AC output where you assumed DC.

Also check your **supply charge**. The Energy dashboard costs energy only; the daily fixed charge sits outside it. If you want a true bill estimate, add it as a separate template sensor and combine the two in your own Lovelace card.

Get those three things right — clean bidirectional data, correct tariff windows, one reconciliation against a real bill — and you'll have a dashboard that tells you something your inverter app never will.
