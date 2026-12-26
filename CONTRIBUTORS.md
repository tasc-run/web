# Web contributors

Web owns the Astro site, documentation pages and browser controls, while [Core](https://github.com/tasc-run/core) defines the simulated operating system.

<!-- tasc:credits -->

## Commit contributors

[@frnwtr](https://github.com/frnwtr)

[GitHub contributors](https://github.com/tasc-run/web/graphs/contributors) · [Request credit for testing, design or review](https://github.com/tasc-run/.github/blob/main/CONTRIBUTING.md#recognition)

<!-- /tasc:credits -->

## First contribution

Check the theme menu on the [home page](src/pages/index.astro) and [Find page](src/pages/find/index.astro). Follow the [Node.js and pnpm requirements](README.md#development) and run these commands from the repository root.

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm dev
```

The build and tests should pass. Open the local URL printed by Astro, choose Dark with the keyboard and enter `/find/` after the same local host and port in the address bar. Dark should persist on that page. Switch back to System and check that the page follows your OS preference. A useful patch would extend the [theme tests](test/theme.test.ts) to check the labelled menu on `find/index.html`.

## Share your work

[Search Web issues](https://github.com/tasc-run/web/issues) before opening one. Describe your proposed change or share a reproduction. Fork the repository, work on a branch and open a pull request linking the issue. Include the commands you ran and what you observed.

[Contribution guide](https://github.com/tasc-run/.github/blob/main/CONTRIBUTING.md) · [Report a vulnerability privately](https://github.com/tasc-run/.github/blob/main/SECURITY.md) · [All Tasc contributors](https://tasc.run/contributors/)
