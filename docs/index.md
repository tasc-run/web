# Website development

Early development — establishing the foundations.

The static site in [public/](../public/) explains the project direction. The [documentation page](../public/docs/index.html) walks through the experimental host inspector. Publishing the files and verifying their public URL are separate steps.

## Run locally

From the repository root, use Node.js 22 or newer for checks and Python 3 for preview. No build or package install is required.

```sh
node --test
python3 -m http.server 8080 --bind 127.0.0.1 --directory public
```

Open [the homepage](http://127.0.0.1:8080/) and [the documentation](http://127.0.0.1:8080/docs/). Try both system color schemes, a narrow viewport and keyboard navigation. Code samples should scroll within their own box. Stop the local server with Ctrl+C.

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

Edit the HTML and shared CSS directly. Keep the wordmark and symbol aligned with the [shared design system](https://github.com/tasc-run/workspace/tree/main/design-system). The device drawing is a concept, not a dimensioned reference or proof of hardware support.

The tests cover local links, image alternatives, page structure, theme preferences and contrast. Check external URLs separately and run the documentation example against the current Core, Specs and Registry checkouts before publishing.

The device drawing, wordmark and subsystem images inherit the selected color scheme through their SVG styles. The diagram has no background plate. Check both manual modes against the opposite OS setting, and inspect the diagram and accent marks at narrow widths. Edit the device drawing in this repository. Regenerate the subsystem images and wordmark from Workspace.
