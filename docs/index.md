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

## Review a change

Edit the HTML and shared CSS directly. Keep the wordmark and symbol aligned with the [shared design system](https://github.com/tasc-run/workspace/tree/main/design-system). The device drawing is a concept, not a dimensioned reference or proof of hardware support.

The tests cover local links, image alternatives and basic page structure. Check external URLs separately and run the documentation example against the current Core, Specs and Registry checkouts before publishing.
