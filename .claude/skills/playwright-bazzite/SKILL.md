---
name: playwright-bazzite
description: >
  Run Playwright on this Bazzite host in Docker only - screenshots, scripted browser
  flows, and the Playwright MCP (`browser_*` tools). Use whenever a task needs a real
  browser: screenshot a URL, click through a local dev server, verify a frontend,
  or when the Playwright MCP or `npx playwright install` fails ("Chromium distribution
  'chrome' is not found", "manifest unknown", EACCES on output files). Never install
  browsers on the host.
---

# Playwright on Bazzite (Docker only)

The host has no Chrome and no `sudo`, and `docker` is rootless Podman. Every browser
runs in a Microsoft image. Never run `npx playwright install` on the host.

## Rules for every run

- Add `--userns=keep-id` when the container writes into a bind mount. Without it, the
  container user maps to a foreign host uid and every write fails with `EACCES`.
- Add `:z` to every bind mount (SELinux).
- Add `--network host` to reach a dev server on the host's `localhost`.
- Add `--init --ipc=host` for one-off Chromium runs.
- Write output only under a mounted directory. Other paths vanish with the container.
- An image tag can lag the npm release (`manifest unknown`). List the tags and take
  the newest `-noble` one:
  `curl -s https://mcr.microsoft.com/v2/playwright/tags/list | tr ',' '\n' | grep -E '"v1\.[0-9]+\.[0-9]+-noble"' | tail -1`
- The Playwright image can have no bold face for `system-ui`: `font-weight: 700` renders as regular, with no error. For a generated image, name a font with a bold face (`"Liberation Sans"`).
- `page.setContent()` cannot load a `file://` stylesheet: the page renders unstyled with no error.
  Inline the CSS (`<style>` from `fs.readFileSync`). Prove a CSS check with a control case that
  must fail, and run it once against the old CSS.
- The images ship browsers, not the npm `playwright` package. Install the same
  version inside the container. The `playwright/python` image lacks its package too.
- The default headless browser (`chromium-headless-shell`) has no PDF viewer: an
  `<iframe>` or `<embed>` with a PDF stays blank, with no error. Launch with
  `chromium.launch({ channel: 'chromium' })` to render it.
- After a click that sends a request, wait for the URL or the response (`page.waitForResponse`) before the next `goto`. A `goto` cancels the request, and the test then checks a state that never happened.
- Before you trust a screenshot of a restarted dev server, `curl` the changed asset
  and `grep` for the change. A stale process on the same port serves the old build.

## Screenshot of a URL

```sh
docker run --rm --init --ipc=host --userns=keep-id -v "$PWD:/out:z" \
  mcr.microsoft.com/playwright:v1.63.0-noble \
  npx -y playwright@1.63.0 screenshot --full-page --wait-for-timeout 1000 \
  https://thetillhoff.de /out/shot.png
```

## Scripted flow (click, fill, assert)

Put `flow.js` (`require('playwright')`, `chromium.launch()`) in a directory, then:

```sh
docker run --rm --init --ipc=host --userns=keep-id --network host -v "$DIR:/work:z" -w /work \
  mcr.microsoft.com/playwright:v1.63.0-noble \
  bash -c "npm install playwright@1.63.0 --no-save --silent && node flow.js"
```

## Test suite (`@playwright/test`)

Put the specs and `playwright.config.mjs` in a read-only mounted directory. In the container, copy them to a writable one, run `npm i @playwright/test@1.63.0 --no-save --silent && npx playwright test`, and set `outputDir` to a mounted writable path. Start the app under test from a bash script on the host (not inline in a Taskfile, see global CLAUDE.md), on a port that a developer's own server does not use.

## Passkeys (WebAuthn) in a test

Use a virtual authenticator through the DevTools protocol: `cdp = await context.newCDPSession(page)`, `WebAuthn.enable`, then `WebAuthn.addVirtualAuthenticator` with `{ protocol: 'ctap2', transport: 'internal', hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true }`. Register and log in with the real page code, no mocks.

- The authenticator belongs to one tab. A closed tab takes it along, and a login in the next tab hangs with no error. Before `page.close()`, read the keys with `WebAuthn.getCredentials`. In the new tab, add an authenticator and put the keys back with `WebAuthn.addCredential`.
- A copied key keeps its old signature counter. A server with clone detection then refuses it ("passkey was not accepted"). Copy the current counter back before you use the original again.
- A page with a strict content security policy blocks the inline script of axe-core. Create the context with `bypassCSP: true` for the measurement only.
- A test that simulates a crash must close the tab (`page.close({ runBeforeUnload: false })`). Going offline and back online lets the app send the change again, so the state to test is gone.
- Wait for a response (`page.waitForResponse`), not for a DOM state that is already true, before you read what the server stored.
- A test that changes content needs a fresh data directory for each run, and a fresh invite.

## Playwright MCP (`mcp__playwright__browser_*`)

A user-scope MCP server named `playwright` runs `mcr.microsoft.com/playwright/mcp`.
The `playwright@claude-plugins-official` plugin is disabled because it needs a host
Chrome. The output directory is mounted at the same path inside the container, so the
file paths that the tools return are valid on the host. Read screenshots from there.
`browser_file_upload` sees only that directory: copy the file into it first, or the call fails with `ENOENT`.

```sh
O=/var/home/$USER/.cache/playwright-mcp
claude mcp add --scope user playwright -- docker run -i --rm --init --userns=keep-id \
  --network host -v "$O:$O:z" -w "$O" mcr.microsoft.com/playwright/mcp:v0.0.82 --output-dir "$O"
```

To upgrade, run `claude mcp remove --scope user playwright` and add it again with a
newer tag (list the tags at `https://mcr.microsoft.com/v2/playwright/mcp/tags/list`).
A new MCP server loads only after Claude Code restarts.
