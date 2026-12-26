# Tasc Find repeaters

A [Tasc Find](https://tasc.run/find/) repeater carries an encrypted report one step closer to its owner. You can try both steps in the [simulator](https://sim.tasc.run/core/?app=finder) today. **The radio transport has not been released.** You need no hardware for the browser or QEMU exercises.

If you build LoRa software, start with the [standalone relay tests](https://github.com/tasc-run/specs/tree/main/find). They run without Tasc OS and require no account or radio.

## Choose where the radio will operate

Start with the country where the node will be installed, even if you are ordering from abroad. The same product name can cover several radio variants. Choose a language separately from the installation country.

- [Europe](https://docs.tasc.run/find/europe/) covers the [EU](https://docs.tasc.run/find/europe/#european-union), [Italy](https://docs.tasc.run/find/europe/#italy), the [United Kingdom](https://docs.tasc.run/find/europe/#united-kingdom) and [Switzerland](https://docs.tasc.run/find/europe/#switzerland).
- [Americas](https://docs.tasc.run/find/americas/) covers the [United States](https://docs.tasc.run/find/americas/#united-states), [Canada](https://docs.tasc.run/find/americas/#canada) and [Brazil](https://docs.tasc.run/find/americas/#brazil).
- [Asia and Oceania](https://docs.tasc.run/find/asia-pacific/) covers [Japan](https://docs.tasc.run/find/asia-pacific/#japan), [Australia](https://docs.tasc.run/find/asia-pacific/#australia) and [New Zealand](https://docs.tasc.run/find/asia-pacific/#new-zealand).
- [Guida in italiano](https://docs.tasc.run/find/it/) includes a worked example for an installation in Italy.

If your country is missing, keep the test on the simulator or the serial bench. Look up the current rules for short-range devices with the national spectrum authority. Share the official reference in [Tasc Discussions](https://github.com/orgs/tasc-run/discussions) without sharing a private installation address. Never copy a neighbouring country's settings. A LoRaWAN region code does not configure Tasc Find.

## Enable the simulated repeaters

1. In [Find my device](https://sim.tasc.run/core/?app=finder), choose **Pair**. On Phone 1 select **Request**. Approve with **Allow** on the simulated T-Deck and select **Enable LoRa**.
2. Open **Tasc Find · LoRa**. Keep **Device GPS** and **Local mesh**. Press **Send test signal** with both repeaters off. Expect **R1 disabled**.
3. Switch **R1** on and retry. Expect **R2 disabled**. Switch **R2** on and retry. E should receive a sample position from A.
4. Choose **Witness only** and **Gateway offline**. Send, press **+5 min** and **Reconnect**. B reports its own position. A's position remains unknown.
5. Send again and advance **+15 min**. The report expires. Try **R2 out of range** to see how an interruption before the gateway differs from a delayed delivery.
6. Turn off either repeater to stop that hop. **Disable LoRa** ends the session and clears its queue. A new session starts with both repeaters off.

## Choose the role before the board

- **Bench.** For serial development, start with one ESP32-S3 board with accessible boot and reset controls, a USB data cable and a documented recovery path. The [Heltec Wireless Stick Lite V3](https://heltec.org/project/wireless-stick-lite-v2/) has an SX1262 and Wi-Fi. Select its radio variant and matching antenna using the regional guide. Keep emulation images off physical boards.
- **Radio test.** A direct test takes two radios. A repeater test takes three, including the source and receiver. Two repeaters in series need four. A compatible T-Deck Pro could be the source. Compare delivery with the repeater on and off, outside direct reach.
- **Solar Find Node.** A forwarding node needs neither GPS nor Internet. The [Heltec T114 Rev. 2.0](https://heltec.org/project/mesh-node-t114/) is a candidate for unattended reception. Its nRF52840 needs a separate port. A witness sharing a position requires separate consent.
- **Find Gateway.** A powered radio with a network connection could deliver reports to an owner-operated service. Today a local queue holds up to eight encrypted test reports. A standalone tag and federation remain proposals.

## Check the solar installation

Verify antenna band, enclosure, board mounting, connectors, polarity, battery protection and charging temperatures together. The [Heltec Solar Case](https://heltec.org/project/solar-kit-for-dev-board-waterproof-enclosure-for-outdoor-meshtastic-meshcore/) has a 5 W panel. Its standard bracket lists the T114. Check mounting separately for the Stick Lite. The manufacturer specifies a charging range of 0–45 °C. Confirm temperature protection before outdoor use.

Measure energy at the node input for at least 24 hours with the receiver listening and forwarding representative traffic. Divide usable battery watt-hours by measured watt-hours per day to estimate days without sunlight. Compare winter energy delivered after losses with daily demand. Deep sleep current and simulator estimates per message cannot establish unattended runtime.

## Run the serial bench

With [Workspace](https://github.com/tasc-run/workspace/blob/main/docs/index.md#tasc-find-repeaters), Core and Docker set up, run these commands in order.

```sh
pnpm firmware:test
pnpm firmware:find
pnpm firmware:relay
```

The first builds Rust and TinyGo firmware. The second runs five devices, two repeaters and a gateway on each frozen build. The third builds a separate UART fixture and checks forwarding on both Cores.

Open the [Tasc Node serial exercise](https://github.com/tasc-run/core/tree/main/firmware/relay#uart-exercise) for the exact QEMU launch command and a sample packet. At 115200 baud, 8N1, send one command per line. Check `status` for `status off`. Enter `enable R1` on one instance and `enable R2` on another. Pass the first response to the second as a new `receive` command, keeping the updated age, hop count and packet. A third hop, a duplicate or an age of 900 seconds is refused. Use `disable` to stop. Rebooting also turns forwarding off.

## Before a field test

Check equipment approval, firmware changes, antenna gain, permitted radiated power, channel access, occupancy limits and any restrictions on fixed or automatic forwarding with the local authority. Confirm the whole path uses a compatible, validated radio profile. A Meshtastic or MeshCore role alone does not activate this [experimental protocol](https://github.com/tasc-run/specs/blob/main/docs/find-network.md). Use synthetic positions only. Tasc Find provides no emergency response.
