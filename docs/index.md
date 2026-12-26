# Website development

Early development — establishing the foundations.

Astro builds the [home page](../src/pages/index.astro), [documentation](../src/pages/docs.astro), [UI catalog](../src/pages/ui.astro), [Registry preview](../src/pages/registry.astro) and [project pages](../src/data/subsystems.ts). Static snapshots in `public/sim/` contain the profile demo, both WebAssembly Core builds, the native renderer and reviewed app packages. The [theme endpoint](../src/pages/theme.js.ts) emits JavaScript at build time.

Keep the [architecture overview](https://docs.tasc.run/#architecture) and [app guides](https://docs.tasc.run/#browser-apps) aligned with the published snapshots. Distinguish demonstrations in a browser, local firmware tests and [planned work](https://github.com/tasc-run/specs/blob/main/docs/roadmap.md). The Hardware lab uses virtual inputs. Physical board results require separate evidence.

## Contributors

The [contributors page](https://tasc.run/contributors/) links to each project’s guide. Its commit credits come from a [static snapshot](../src/data/contributors.json). Refresh the snapshot and repository guides together using the [Workspace instructions](https://github.com/tasc-run/workspace/blob/main/tools/github/README.md#contributor-credits). Check the linked issues before each release and replace resolved examples with work that still needs input.

## Run locally

Use Node.js 22.23.4 or a newer even-numbered release and pnpm. From the repository root run

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [the home page](http://127.0.0.1:4321/) and [the documentation](http://127.0.0.1:4321/docs/) on the port shown by Astro. Try both system color schemes, a narrow viewport and keyboard navigation. Code samples should scroll within their own box.

Run `pnpm test` for a clean build and tests against the generated HTML, links, artwork and preferences. Run `pnpm preview` to inspect that build. Use `pnpm exec astro preview stop` if Astro started a background preview. For static hosting, build with `pnpm build` and publish the contents of `dist/`. Files under `public/` are copied into that build as assets.

## Production

[Tasc](https://tasc.run) and the thirteen [configured subdomains](../cloudflare.config.ts) use one static Worker. The [URL rewrite](../infra/rewrite.json) maps each selected host root to its own directory. It also maps simulator assets, Registry JSON and the five [Find](https://find.tasc.run/) guide paths to static directories. Shared assets such as the theme and CSS keep their root paths. The original [project URL](https://tasc.run/find/) and [guide URLs](https://docs.tasc.run/find/guide/) still serve the same content with canonical links to the new host. The old [guide URL](https://tasc.run/docs/) remains available with a canonical link to [Docs](https://docs.tasc.run/). The separate www redirect and private mail service are outside the rule.

Each push to `main` starts the [production workflow](../.github/workflows/production.yml). GitHub Actions installs the locked dependencies and runs `pnpm test`, including Astro’s build. If the tests pass, `cf workers versions create ./dist` uploads the tested output using [the Worker configuration](../cloudflare.config.ts). The workflow matches the upload to the run and commit before activating it with `cf workers deployments create`. The final step compares all public entry points, catalog data and simulator assets with the tested build.

The GitHub environment `production` accepts only `main`. Its Cloudflare credential is scoped to the existing `tasc-web` Worker and exposed only to the deploy step. Manage domain changes separately. Check the [workflow history](https://github.com/tasc-run/web/actions/workflows/production.yml) for the commit and the first failing step before retrying a release.

## Static snapshots and domains

From a sibling Workspace checkout run `pnpm public:sync` to refresh the simulator from the allowlisted Core assets and copy the checked Registry JSON files and [Tasc Find sources](https://github.com/tasc-run/find). Review the diff, update the [source revision](../README.md#license) to match the published Core binaries and run `pnpm check`. Timer, Calculator, Ledger, Contacts and the Organizer packages use content-versioned URLs and pinned digests. [Lab](https://lab.tasc.run/) explains how to start QEMU locally. The deployment provisions no hosted emulator.

Use `node tools/verify-live.mjs` after building the release to compare all host entry points and the deployed simulator and catalog files. Domain changes are separate from CI. Owners should compare live DNS records, custom domains and URL Rewrite Rules with the tracked configuration, review `cf workers versions create ./dist --dry-run` and `cf workers triggers deploy --prebuilt --dry-run` and apply only the intended changes. Never replace an unrelated zone ruleset.

## Browser storage and cartridges

The [profile demo](https://sim.tasc.run/) keeps a single note across Essential and Focus. [System Core](https://sim.tasc.run/core/) has two simulated devices with independent data. Rust and TinyGo see the same saved state on the selected device. Local QEMU has its own virtual flash.

Use the [two-device walkthrough](https://docs.tasc.run/#virtual-cartridges) to check that Calendar, Clock and Tasks run from the cartridge and that ejection restores local data. Try [Calculator history](https://docs.tasc.run/#portable-sqlite) and [Contacts](https://docs.tasc.run/#portable-contacts) separately. These options open live SQLite databases on the cartridge. An uploaded SQLite attachment remains a passive file. Use sample data and back up the image before testing imports or upgrades.

The [Registry manifest](https://registry.tasc.run/) only lists app IDs. A `.tasc` package contains one app. The lab exchanges `.tascart` images with the [local monitor](https://docs.tasc.run/#apps) through explicit export and import. No companion or Gateway participates.

## Shared controls

[System templates](https://github.com/tasc-run/core/blob/main/src/ui/screens.tsx) and [app layouts](https://github.com/tasc-run/core/blob/main/examples/calculator/ui.tsx) use separate build-time TSX formats in Core. The native renderer draws system screens on both targets. The [app SDK](https://github.com/tasc-run/core/tree/main/sdk) accepts a stack with two text bindings and a grid of up to 20 buttons. Astro renders the website independently. See the [declarative UI guide](https://docs.tasc.run/#declarative-ui).

The [layout](../src/layouts/Site.astro) loads the theme initializer before the CSS. It shares the header, navigation, native selector and footer across the Astro pages. The [components](../src/components/) implement the theme selector, action, list row and status label in accessible HTML. The [Core control definitions](https://github.com/tasc-run/core/blob/main/src/ui/components.json) supply the geometry, fonts, focus rules and color roles. The [component map](https://github.com/tasc-run/core/tree/main/src/ui) pairs the eleven native controls with their Astro equivalents. [NotePreview](../src/components/NotePreview.astro) uses the same four body sizes and line spacing as the native layout. It counts UTF-8 bytes locally, including line breaks. It never writes to the simulator. The site uses semantic HTML and the device uses the native bitmap renderer.

With sibling checkouts, run `pnpm ui:sync` from [Workspace](https://github.com/tasc-run/workspace) after changing the Core metrics or palette. Review `public/components.css`, `src/components/terminal.json` and `src/components/arrows.json` in Web and the generated `firmware/main/ui_contract.h`, `firmware/main/ui_screens.h` and Cartridges display in Core. Commit generated changes in the corresponding repository. The [Arrow component](../src/components/Arrow.astro) draws the same SVG paths on every platform so mobile emoji fonts cannot replace link icons. `pnpm check` in Workspace detects drift. A standalone Web checkout needs no sibling at build time.

## Calculator and the UI catalog

[The catalog](https://ui.tasc.run/) renders one WebAssembly guest through two views. The browser builds semantic buttons from the descriptors in [Calculator’s TSX view](https://github.com/tasc-run/core/blob/main/examples/calculator/ui.tsx). The 240 × 320 panel calls Core’s display module. [System Core](https://sim.tasc.run/core/?app=calculator) runs the same reviewed releases, with separate browser storage per origin. Neither page runs QEMU. Both Calculator downloads (Rust revision 5 and Go revision 6) include the same SQL2 schema. The browser query adapter uses typed comparisons over the current rows. Local QEMU executes the corresponding statements in the [private SQLite database](https://github.com/tasc-run/core/blob/main/docs/sqlite.md).

Rebuild both app releases with the [Core SDK](https://github.com/tasc-run/core/tree/main/sdk), verify the tests and update the reviewed digests in Core’s `simulator/core/widgets.ts` before syncing. The local browser history holds ten operations. Try `6 * 7 =`, copy 42, paste a decimal, reload and use **Older**. Switch app language and verify that **Use result** restores the value. Confirm that clearing history survives reload. Test clipboard denial with the manual input. Never paste from the system clipboard automatically.

## Check appearance

Use the **Theme** menu in the header on a page. **System** follows changes
to the operating system appearance. **Light** and **Dark** override it and store
only the choice in local storage under `tasc.theme`. Switching back to System
removes that entry. No preference is sent to a server.

Choose Dark, reload the same host, then change the system appearance. The selected
theme should stay dark until you choose System. Repeat with Light and verify the
focus ring with the keyboard. When storage is blocked, the picker still works for
the current page. With JavaScript disabled, CSS follows the system and the menu
stays hidden.

## Review a change

Edit the Astro pages and components under `src/` and the layout styles in `public/style.css`. Keep the wordmark and symbol aligned with the [shared design system](https://github.com/tasc-run/workspace/tree/main/design-system). The device drawing is a concept, not a dimensioned reference or proof of hardware support.

The tests cover local links, image alternatives, page structure, theme preferences and contrast. Check external URLs separately and run the documentation example against the current Core, Specs and Registry checkouts before publishing.

Astro embeds the trusted SVG paths at build time. The device drawing, wordmark and subsystem images use the page palette directly, including on mobile Safari. The standalone artwork preserves its own theme for independent viewing. The diagram has no background plate. Check both manual modes against the opposite OS setting, and inspect the diagram and accent marks at narrow widths. Edit the device drawing in this repository. Regenerate the subsystem images and wordmark from Workspace.
