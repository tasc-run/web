<img align="right" width="76" height="76" alt="" src="public/identity/web.svg">

# Tasc / Web

The [Tasc website](https://tasc.run), [documentation](https://docs.tasc.run/), [browser simulator](https://sim.tasc.run/), [local firmware guide](https://lab.tasc.run/) and [sample catalog](https://registry.tasc.run/) share a tested static release.

[Project page](https://web.tasc.run/) · [Documentation](docs/index.md) · [Roadmap](https://github.com/orgs/tasc-run/projects/1) · [Discussions](https://github.com/tasc-run/.github/discussions) · [Contributing](https://github.com/tasc-run/.github/blob/main/CONTRIBUTING.md)

## Project status

**Early development — establishing the foundations.**

Astro builds the main site, documentation, lab, [UI catalog](https://ui.tasc.run/) and eight project pages. The [browser Core mode](https://sim.tasc.run/core/) runs Rust and TinyGo as WebAssembly. Web hosts snapshots from Core and Registry. Notes stay in browser storage. Timer and [Calculator](https://sim.tasc.run/core/?app=calculator) run pinned Rust and Go packages. Calculator keeps its last ten completed operations locally on each origin. The [UI catalog](https://ui.tasc.run/) runs the same guest behind HTML controls and the native bitmap. The Hardware lab uses virtual inputs. ESP32-S3 emulation and installation through App Manager require local QEMU.

Try [the Notes preview](https://docs.tasc.run/#note-preview) to see how text size, contrast and UTF-8 storage work together. The Astro controls share [Core’s UI contract](https://github.com/tasc-run/core/tree/main/src/ui) with the native renderer.

## Development

Use Node.js 22.23.4 or a newer even-numbered release and pnpm.

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm dev
```

Run `pnpm build` to generate `dist/` and `pnpm preview` to serve the built site. See the [development guide](docs/index.md) for examples and limitations.

## Across Tasc

[Core](https://github.com/tasc-run/core) · [Specs](https://github.com/tasc-run/specs) · [Registry](https://github.com/tasc-run/registry) · [Link](https://github.com/tasc-run/link) · [Gateway](https://github.com/tasc-run/gateway) · [Workspace](https://github.com/tasc-run/workspace) · [Community](https://github.com/tasc-run/.github)

[Security reporting](https://github.com/tasc-run/.github/blob/main/SECURITY.md) · [Governance](https://github.com/tasc-run/.github/blob/main/GOVERNANCE.md) · [RFCs](https://github.com/tasc-run/specs/tree/main/rfcs)

## License

Original Web code, tests and code examples are under [Apache 2.0](LICENSE).
Simulator code and binaries under `public/sim/` come from [Core](https://github.com/tasc-run/core/tree/75ee1ba91c7f1b5c78c8c1df719b5773073cee96/simulator) under [MPL 2.0](LICENSES/MPL-2.0.txt). See the [build instructions](https://github.com/tasc-run/core/tree/75ee1ba91c7f1b5c78c8c1df719b5773073cee96/simulator/wasm). The [Timer guests and build instructions](https://github.com/tasc-run/core/tree/75ee1ba91c7f1b5c78c8c1df719b5773073cee96/experiments/timer-wasm) and [Calculator sources](https://github.com/tasc-run/core/tree/75ee1ba91c7f1b5c78c8c1df719b5773073cee96/examples/calculator) share this license. Original catalog metadata in `public/registry/` retains [Registry's CC0 dedication](https://github.com/tasc-run/registry#license). Brand assets remain reserved.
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
