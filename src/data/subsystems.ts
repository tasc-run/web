type Link = [label: string, href: string];

interface Subsystem {
  slug: string;
  name: string;
  repo: string;
  status: string;
  lead: string;
  description: string;
  action: Link;
  task: string;
  setup: string;
  example: string;
  result: string;
  boundary: string;
  links: Link[];
}

const github = 'https://github.com/tasc-run';
const docs = 'https://docs.tasc.run/';

export const subsystems: Subsystem[] = [
  {
    slug: 'core',
    name: 'Core',
    repo: 'core',
    status: 'Experimental firmware',
    lead: 'Two cores. One shared note.',
    description: 'Run the reference Rust Core or experimental TinyGo Core in an emulated ESP32-S3. Both execute Rust and Go WebAssembly apps and use the same storage and display drivers.',
    action: ['Try Core in your browser', 'https://sim.tasc.run/core/'],
    task: 'Switch cores without losing your work.',
    setup: 'Check out Core and Workspace side by side. With Docker Compose running, use pnpm from the Workspace directory.',
    example: 'pnpm firmware:screen --core rust',
    result: 'Open 127.0.0.1:4178 in your browser. Save a note, choose TinyGo, then open Notes again. The new firmware reads the same virtual flash. Use App Manager to change the app independently of the Core.',
    boundary: 'Browser Core runs the Rust and TinyGo logic as WebAssembly. Home, Status, About, Notes, Settings, Calculator and Timer share their renderer and Tasc Terminal font with the firmware. Browser storage stays separate from QEMU. The physical display, keyboard and power system of the LILYGO T-Deck Pro still need validation.',
    links: [
      ['Boot the ESP32-S3 in QEMU', 'https://lab.tasc.run/'],
      ['Install a local app', docs + '#apps'],
      ['Compare the two cores', github + '/core/tree/main/experiments'],
      ['First-board protocol', github + '/core/blob/main/docs/hardware/t-deck-pro.md'],
    ],
  },
  {
    slug: 'specs',
    name: 'Specs',
    repo: 'specs',
    status: 'Draft specifications',
    lead: 'What belongs in a cartridge?',
    description: 'A cartridge lists apps in order. A .tasc package carries one WebAssembly module and its requested permissions. Review the two file formats and the decisions behind them.',
    action: ['Read the proposals', github + '/specs/tree/main/rfcs'],
    task: 'Check the cartridge examples.',
    setup: 'Run the conformance tests from the Specs checkout with Node.js 22.23.4 or newer. Then compare the Field Notes example in Registry with the draft.',
    example: 'node --test cartridges/vectors.test.ts',
    result: 'The tests check the shared examples for valid and invalid manifests. A valid list preserves the order of its IDs. Whether every named app is installed is a separate question.',
    boundary: 'Both formats are open for review. A manifest cannot authorize a download or grant access to data.',
    links: [
      ['RFC 0001 · Cartridge manifest', github + '/specs/blob/main/rfcs/0001-cartridge-manifest.md'],
      ['RFC 0002 · App packages', github + '/specs/blob/main/rfcs/0002-app-package.md'],
      ['Explore the sample catalog', 'https://registry.tasc.run/'],
    ],
  },
  {
    slug: 'gateway',
    name: 'Gateway',
    repo: 'gateway',
    status: 'Offline experiment',
    lead: 'Compare two versions before syncing.',
    description: 'Gateway compares the revisions in a Link request with a second inventory. Its local command proposes one action for each record, keeping the content of your notes out of the comparison.',
    action: ['Explore Link', 'https://link.tasc.run/'],
    task: 'Compare the sample inventories.',
    setup: 'From the Gateway checkout, use Node.js 22.23.4 or newer. Both files contain synthetic data and stay on your machine.',
    example: 'node src/gateway.mjs examples/remote.json < examples/request.json',
    result: 'Find “reading” in the JSON output. Both copies changed after their common revision, so the proposed action is “conflict”. The missing “weather” record returns “unknown” and remains untouched.',
    boundary: 'This prototype prints a proposal. It runs without a server or device connection. Personal AI services and MCP integration are planned.',
    links: [
      ['Inspect the expected response', github + '/gateway/blob/main/examples/response.json'],
      ['Run the Link round trip', github + '/gateway/blob/main/docs/index.md'],
      ['Discuss a protocol change', 'https://community.tasc.run/'],
    ],
  },
  {
    slug: 'link',
    name: 'Link',
    repo: 'link',
    status: 'Companion experiment',
    lead: 'Preview changes on your computer.',
    description: 'Link prepares an inventory for Gateway and checks the proposed actions against the original list. The command-line preview lets you inspect each change before anything is written.',
    action: ['Explore Gateway', 'https://gateway.tasc.run/'],
    task: 'Trace a note through the preview.',
    setup: 'Run these two commands from the Link checkout with Node.js 22.23.4 or newer. The first prints a request. The second reads a sample response.',
    example: 'node src/link.mjs request examples/inventory.json\nnode src/link.mjs preview examples/inventory.json < examples/response.json',
    result: 'The request carries IDs and revisions. Look for “notes” in the preview. Its local revision changed, so Link shows “push”. The sample calendar changed remotely and shows “pull”.',
    boundary: 'The current preview checks IDs and order but can miss a stale revision. It never applies a change. Pairing, device transport and native companion apps are planned.',
    links: [
      ['Read the preview protocol', github + '/link/blob/main/docs/index.md'],
      ['Follow stale-response handling', github + '/link/issues/1'],
      ['Explore the specifications', 'https://specs.tasc.run/'],
    ],
  },
  {
    slug: 'workspace',
    name: 'Workspace',
    repo: 'workspace',
    status: 'Development tools',
    lead: 'Bring the repositories together.',
    description: 'Use a single working directory for the Tasc repositories. Workspace coordinates local development, tests the interfaces between projects and keeps the shared design system in sync.',
    action: ['Open setup guide', docs + '#setup'],
    task: 'Preview the checkout first.',
    setup: 'Start in an empty parent directory with Git, Node.js 22.23.4 or newer and pnpm. The last command prints the destinations for the other repositories.',
    example: 'git clone https://github.com/tasc-run/workspace.git\ncd workspace\nnode tools/checkout.mjs',
    result: 'Review the paths, then run node tools/checkout.mjs --apply. Existing folders are skipped. With Docker Compose running, use pnpm dev to start the browser simulator at 127.0.0.1:4177.',
    boundary: 'The simulator and firmware monitor store their notes separately. Keep the unencrypted virtual flash images in .qemu out of version control.',
    links: [
      ['Run the firmware locally', 'https://lab.tasc.run/'],
      ['Check the full workspace', github + '/workspace/blob/main/docs/index.md'],
      ['Inspect the design system', github + '/workspace/tree/main/design-system'],
    ],
  },
  {
    slug: 'web',
    name: 'Web',
    repo: 'web',
    status: 'Public website',
    lead: 'From device controls to the browser.',
    description: 'Astro builds the Tasc website and documentation. Shared colors, control sizes and focus styles connect the web interface to the design work in Core.',
    action: ['Visit Tasc', 'https://tasc.run/'],
    task: 'Check the site in both themes.',
    setup: 'From the Web checkout, use the Node.js version in .node-version and the pnpm version in package.json. Run the tests before starting the local server.',
    example: 'pnpm install --frozen-lockfile\npnpm test\npnpm dev',
    result: 'Open the address printed by Astro. Switch between Light, Dark and System, then navigate with the keyboard. Check the wordmark, artwork, focus indicators and selector at a narrow viewport.',
    boundary: 'The site and simulator use separate browser origins. A theme preference on one site stays with that site.',
    links: [
      ['Open the browser simulator', 'https://sim.tasc.run/'],
      ['Read the release process', github + '/web/blob/main/docs/index.md'],
      ['Explore shared controls', github + '/core/blob/main/docs/index.md#shared-controls'],
    ],
  },
  {
    slug: 'community',
    name: 'Community',
    repo: '.github',
    status: 'Open development',
    lead: 'Help shape a personal computer.',
    description: 'Bring a use case, a reproducible problem or an idea for a cartridge. Tasc is founder-led, with public proposals, recorded architecture decisions and independent code review.',
    action: ['Join Discussions', github + '/.github/discussions'],
    task: 'Share a useful reproduction.',
    setup: 'Search existing issues in the affected repository. For a new problem, use this outline and remove any private notes, credentials and device identifiers.',
    example: 'Environment and commit\nSteps to reproduce\nExpected result\nObserved result\nWhat remains untested',
    result: 'Say whether you used the browser simulator, a specific Core in QEMU or physical hardware. Link a focused change to the issue and include the checks you ran. Start a public RFC for changes that affect multiple repositories.',
    boundary: 'Report suspected vulnerabilities privately through the security policy. Keep sensitive details out of public issues, discussions and pull requests.',
    links: [
      ['Contribution guidelines', github + '/.github/blob/main/CONTRIBUTING.md'],
      ['Security policy', github + '/.github/blob/main/SECURITY.md'],
      ['Public roadmap', 'https://github.com/orgs/tasc-run/projects/1'],
      ['Review open proposals', 'https://specs.tasc.run/'],
    ],
  },
  {
    slug: 'lab',
    name: 'Firmware lab',
    repo: 'core',
    status: 'Local QEMU guide',
    lead: 'Boot an ESP32-S3 on your computer.',
    description: 'Run the firmware locally with Docker and QEMU. Your browser displays the screen produced by the emulated chip. This page is a guide. It does not start a remote session.',
    action: ['Set up Workspace', docs + '#setup'],
    task: 'Install an app, then change its language.',
    setup: 'Check out Workspace next to Core, start Docker Compose and run these commands from Workspace. The first firmware build downloads a toolchain and can take several minutes.',
    example: 'pnpm app:examples\npnpm firmware:screen --core rust',
    result: 'Open 127.0.0.1:4178 and choose App Manager. Select field-notes-v1.tasc in ../core/firmware/build/examples/. Review the permissions, install it, grant write access and save a note. Update to field-notes-v2.tasc in the same folder. The Go guest replaces the Rust guest and your note remains available. Editing requires a fresh grant.',
    boundary: 'Switch to TinyGo, launch field-notes again and check your note. Try Calculator or Timer in App Manager to test private saves. Use only trusted packages, as every Notes app can read the shared note. Keep these emulator binaries off physical hardware.',
    links: [
      ['App Manager guide', docs + '#apps'],
      ['Explore Core', 'https://core.tasc.run/'],
      ['Hardware checklist', docs + '#hardware'],
      ['Run Core in your browser without QEMU', 'https://sim.tasc.run/core/'],
      ['Try the cartridge simulator', 'https://sim.tasc.run/'],
    ],
  },
];
