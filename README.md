<img align="right" width="76" height="76" alt="" src="public/identity/web.svg">

# Tasc / Web

Tasc public website and documentation, with a guide to running the first experiments locally.

[Documentation](docs/index.md) · [Roadmap](https://github.com/orgs/tasc-run/projects/1) · [Discussions](https://github.com/tasc-run/.github/discussions) · [Contributing](https://github.com/tasc-run/.github/blob/main/CONTRIBUTING.md)

## Project status

**Early development — establishing the foundations.**

Astro builds the home page and getting-started guide as static HTML. Both use the [Core controls](https://github.com/tasc-run/core/tree/main/src/ui) as their visual reference. Both pages support System, Light and Dark themes. The optional appearance preference stays in your browser.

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

No license has been selected for this repository yet. No separate permission for data or artwork is implied. Third-party tools retain their own licenses.
