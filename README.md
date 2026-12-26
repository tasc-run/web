<img align="right" width="76" height="76" alt="" src="public/identity/web.svg">

# Tasc / Web

The [Tasc website](https://tasc.run), [documentation](https://docs.tasc.run/), [browser simulator](https://sim.tasc.run/), [local firmware guide](https://lab.tasc.run/) and [sample catalog](https://registry.tasc.run/) share a tested static release.

[Project page](https://web.tasc.run/) · [Documentation](docs/index.md) · [Roadmap](https://github.com/orgs/tasc-run/projects/1) · [Discussions](https://github.com/tasc-run/.github/discussions) · [Contributors](CONTRIBUTORS.md) · [Contributing](https://github.com/tasc-run/.github/blob/main/CONTRIBUTING.md)

## Project status

**Early development — establishing the foundations.**

Astro builds the main site, docs, lab, [UI catalog](https://ui.tasc.run/) and nine project pages. Web hosts snapshots from Core, Registry and Tasc Find.

- **[System Core](https://sim.tasc.run/core/)** runs Rust or TinyGo as WebAssembly. Try the same Timer, Calculator, Ledger and Contacts packages as in local QEMU, or schedule a reminder in [Calendar](https://sim.tasc.run/core/?app=calendar). See the [app guides](https://docs.tasc.run/#browser-apps).
- **[Virtual cartridges](https://docs.tasc.run/#virtual-cartridges)** carry reviewed Organizer apps and selected data between simulated devices. Try a portable note, agenda, Calculator history or address book with sample data. The separate [profile demo](https://sim.tasc.run/) switches between Essential and Focus.
- **[Declarative UI](https://docs.tasc.run/#declarative-ui)** uses compiled TSX for system screens and a restricted grid format for app layouts. Compare Calculator’s HTML and native views in the UI catalog or [build a keypad](https://ui.tasc.run/#sdk). The website uses Astro and shares [Core’s control definitions](https://github.com/tasc-run/core/tree/main/src/ui).
- **[Firmware lab](https://lab.tasc.run/)** explains local ESP32-S3 emulation and [App Manager](https://docs.tasc.run/#apps). Browser hardware inputs are simulated. Physical board validation remains on the [roadmap](https://github.com/tasc-run/specs/blob/main/docs/roadmap.md).

The [Tasc Find project page](https://find.tasc.run/) runs the standalone relay and public samples from [Tasc Find](https://github.com/tasc-run/find). The [Tasc Find guide](https://find.tasc.run/guide/) has an international walkthrough, regional hardware checklists and an Italian edition. Edit the Markdown in [Find](https://github.com/tasc-run/find/blob/main/docs/index.md). Workspace copies the guide and relay kit into `src/guides/find` and `src/find` with `pnpm public:sync` so standalone builds need no network access to Find.

## Development

Use Node.js 22.23.4 or a newer even-numbered release and pnpm.

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm dev
```

Run `pnpm build` to generate `dist/` and `pnpm preview` to serve the built site. See the [development guide](docs/index.md) for examples and limitations.

## Across Tasc

[Core](https://github.com/tasc-run/core) · [Tasc Find](https://github.com/tasc-run/find) · [Specs](https://github.com/tasc-run/specs) · [Registry](https://github.com/tasc-run/registry) · [Link](https://github.com/tasc-run/link) · [Gateway](https://github.com/tasc-run/gateway) · [Workspace](https://github.com/tasc-run/workspace) · [Community](https://github.com/tasc-run/.github)

[Security reporting](https://github.com/tasc-run/.github/blob/main/SECURITY.md) · [Governance](https://github.com/tasc-run/.github/blob/main/GOVERNANCE.md) · [RFCs](https://github.com/tasc-run/specs/tree/main/rfcs)

## License

Original Web code, tests and code examples are under [Apache 2.0](LICENSE).
Simulator code and binaries under `public/sim/` come from [Core](https://github.com/tasc-run/core/tree/c610cdc73b382ca5d06e4cb3ee5208c96cba3944/simulator) under [MPL 2.0](LICENSES/MPL-2.0.txt). The [Tasc UI renderer](https://github.com/tasc-run/core/tree/c610cdc73b382ca5d06e4cb3ee5208c96cba3944/src/ui) builds from the system TSX templates and [native components](https://github.com/tasc-run/core/blob/c610cdc73b382ca5d06e4cb3ee5208c96cba3944/firmware/main/ui.md#verification). See the [build instructions for the two Core binaries](https://github.com/tasc-run/core/tree/c610cdc73b382ca5d06e4cb3ee5208c96cba3944/simulator/wasm). The [Timer guests](https://github.com/tasc-run/core/tree/c610cdc73b382ca5d06e4cb3ee5208c96cba3944/experiments/timer-wasm) and [example apps](https://github.com/tasc-run/core/tree/c610cdc73b382ca5d06e4cb3ee5208c96cba3944/examples) share this license. Original catalog metadata in `public/registry/` retains [Registry's CC0 dedication](https://github.com/tasc-run/registry#license). Brand assets remain reserved.
The generated [UI stylesheet](public/components.css) carries
[Core theme values](https://github.com/tasc-run/core/blob/main/src/themes.json)
and [component metrics](https://github.com/tasc-run/core/blob/main/src/ui/components.json).
MPL-covered material from those sources remains under [MPL 2.0](LICENSES/MPL-2.0.txt).
The [generator](https://github.com/tasc-run/workspace/blob/main/tools/ui.mjs)
is maintained in Workspace.

Original documentation and specifications are under [CC BY 4.0](LICENSES/CC-BY-4.0.txt).

The Tasc name, logos, illustrations and other visual assets are reserved under
the [brand policy](https://github.com/tasc-run/.github/blob/main/BRAND.md).
Third-party material, including fonts and dependencies, retains its own terms.
