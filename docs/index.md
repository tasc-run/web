# Website development

Early development — establishing the foundations.

Astro generates the [home page](../src/pages/index.astro) at `/` and the [host experiment guide](../src/pages/docs.astro) at `/docs/`. Each is a static HTML document. The only browser script is the [TypeScript theme picker](../src/theme.ts). The [static endpoint](../src/pages/theme.js.ts) strips the types at build time to serve `theme.js` before the first paint.

## Run locally

Use Node.js 22.23.4 or a newer even-numbered release and pnpm. From the repository root run

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [the home page](http://127.0.0.1:4321/) and [the documentation](http://127.0.0.1:4321/docs/) on the port shown by Astro. Try both system color schemes, a narrow viewport and keyboard navigation. Code samples should scroll within their own box.

Run `pnpm test` for a clean build and tests against the generated HTML, links, artwork and preferences. Run `pnpm preview` to inspect that build. Use `pnpm exec astro preview stop` if Astro started a background preview. For static hosting, build with `pnpm build` and publish the contents of `dist/`. Files under `public/` are copied into that build as assets.

## Production

[The public site](https://tasc.run) serves this static output through Cloudflare Workers Static Assets. [The guide](https://tasc.run/docs/) has its own page. The `www` hostname redirects to the apex and preserves paths and query strings.

Each push to `main` starts the [production workflow](../.github/workflows/production.yml). GitHub Actions installs the locked dependencies and runs `pnpm test`, including Astro’s build. If the tests pass, `cf workers versions create ./dist` uploads the tested output using [the Worker configuration](../cloudflare.config.ts). The workflow matches the upload to the run and commit before activating it with `cf workers deployments create`. The final step compares both public pages with the tested HTML.

The GitHub environment `production` accepts only `main`. Its Cloudflare credential is scoped to the existing `tasc-web` Worker and exposed only to the deploy step. Manage domain changes separately. Check the [workflow history](https://github.com/tasc-run/web/actions/workflows/production.yml) for the commit and the first failing step before retrying a release.

## Shared controls

The [layout](../src/layouts/Site.astro) loads the theme initializer before the CSS. It shares the header, navigation, native selector and footer across both pages. The [components](../src/components/) implement the theme selector, action, list row and status label in accessible HTML. The [Core control definitions](https://github.com/tasc-run/core/blob/main/src/ui/components.json) supply the geometry, fonts, focus rules and color roles. The Core SVGs show host-side designs for the future device. Browser input and embedded input have different implementations.

With sibling checkouts, run `pnpm ui:sync` from [Workspace](https://github.com/tasc-run/workspace) after changing the Core metrics or palette. Review the generated `public/components.css` and `src/components/arrows.json` and commit them with Web. The [Arrow component](../src/components/Arrow.astro) draws the same SVG paths on every platform so mobile emoji fonts cannot replace link icons. `pnpm check` in Workspace detects drift. A standalone Web checkout needs no sibling at build time.

## Check appearance

Use the **Theme** menu in the header on either page. **System** follows changes
to the operating system appearance. **Light** and **Dark** override it and store
only the choice in local storage under `tasc.theme`. Switching back to System
removes that entry. No preference is sent to a server.

Choose Dark, open the other page, then change the system appearance. The selected
theme should stay dark until you choose System. Repeat with Light and verify the
focus ring with the keyboard. When storage is blocked, the picker still works for
the current page. With JavaScript disabled, CSS follows the system and the menu
stays hidden.

## Review a change

Edit the Astro pages and components under `src/` and the layout styles in `public/style.css`. Keep the wordmark and symbol aligned with the [shared design system](https://github.com/tasc-run/workspace/tree/main/design-system). The device drawing is a concept, not a dimensioned reference or proof of hardware support.

The tests cover local links, image alternatives, page structure, theme preferences and contrast. Check external URLs separately and run the documentation example against the current Core, Specs and Registry checkouts before publishing.

Astro embeds the trusted SVG paths at build time. The device drawing, wordmark and subsystem images use the page palette directly, including on mobile Safari. The standalone artwork preserves its own theme for independent viewing. The diagram has no background plate. Check both manual modes against the opposite OS setting, and inspect the diagram and accent marks at narrow widths. Edit the device drawing in this repository. Regenerate the subsystem images and wordmark from Workspace.
