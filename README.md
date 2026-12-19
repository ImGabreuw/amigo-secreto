# Secret Santa

A small, stateless Secret Santa application for Vercel. The UI is in Brazilian Portuguese; source code, repository documentation and configuration use English.

The organizer creates a draw, keeps its links in a local browser history, exports them or copies individual WhatsApp messages. Each participant receives an encrypted link that reveals exactly one assignment.

## Stack

- Next.js App Router, React, TypeScript and Tailwind CSS v4
- shadcn/ui (Radix, New York v4) and Lucide
- jose (JWE and signed sessions), Node.js cryptography and Zod
- Vitest, Playwright, ESLint and Prettier

No server database, ORM, API service, account registration or external storage is needed. The administrator's draw history uses native IndexedDB in the browser.

## Development

Use Node.js 24 and npm. Install the committed lockfile:

```sh
npm ci
```

Generate a strong, unique administrator password (at least 16 characters) and the required environment variables. The following Bash commands keep the password out of shell history and write the generated values to a protected, ignored file:

```sh
umask 077
read -rsp "Administrator password: " admin_password
printf '\n'
printf '%s' "$admin_password" | npm run --silent secrets:generate > .env.local
unset admin_password
npm run dev
```

Open `http://localhost:3000`. Enter the administrator password at `/admin/login`.

| Variable              | Purpose                                                                      |
| --------------------- | ---------------------------------------------------------------------------- |
| `ADMIN_PASSWORD_HASH` | Salted scrypt password hash in the generated format; never the raw password. |
| `AUTH_SECRET`         | Independent 32-byte base64url signing key for administrator sessions.        |
| `DRAW_TOKEN_KEY`      | Independent 32-byte base64url encryption key for participant links.          |

None of the values may use the `NEXT_PUBLIC_` prefix. Never commit the generated file, exported links or real participants' data.

## Deploy to Vercel

1. Import this repository as a Next.js project.
2. Select Node.js 24. Add the three environment variables above as server-side Secret values. Use separate credentials for Preview and Production.
3. Use the default framework build and install settings; deploy.
4. Create draws from the final production domain. Keep the production encryption key stable across deployments, unless intentionally invalidating all issued links.
5. Configure a Vercel Firewall rate limit on POST requests to `/admin/login` where available. The password check uses scrypt and this stateless app does not have a distributed application-level login rate limiter. Use a long, unique password even when rate limiting is enabled.

## Security and behavior

- Draw generation requires an authenticated administrator. Sessions are signed, expire after 24 hours and are stored in an HttpOnly, Secure (production), SameSite=Strict cookie.
- Draws validate 3–100 unique participant names and a gift rule (maximum 300 characters).
- A cryptographically random Fisher–Yates shuffle produces one cycle, without self-assignments or duplicate recipients.
- Each participant token is a compact JWE using direct AES-256-GCM encryption with an independent server-side key. It contains the participant, recipient, rule, schema version and issuance time.
- The URL is `/reveal#<token>`. The fragment is not in the initial HTTP request; the browser passes it to a Server Action only when the participant reveals the result. No participant details are sent to another participant.
- Links are bearer credentials: anyone holding one can reveal its assignment. Links have no expiry and can be read repeatedly; the organizer can open them too.
- The administrator's browser automatically saves each generated draw to IndexedDB, including its creation date, gift rule and participant tokens. The saved draws tab can reopen, copy, export and delete these records. No history is sent back to or stored on the server.
- The local history belongs to the browser profile and application origin, survives reloads and logout, and does not synchronize to other profiles, browsers, devices or domains. Clearing site data or using private browsing may remove it. Anyone with access to that browser profile can inspect its stored bearer links; use a private browser profile and export a backup if needed.
- If local storage is inaccessible or saving fails, the generated links remain available for export and saving can be retried before leaving the page. Deleting a saved draw only removes its local record; it does not revoke distributed links.
- There is no individual revocation, server-side history or editing of issued results. Rotating the draw key invalidates all previous links. If links are lost, create a new draw and inform the group that the previous links are obsolete.
- This is a fresh implementation. Old database-backed links are not supported and no migration or production database operation is performed.
- No third-party analytics or tracking scripts are included.

## shadcn/ui

The registry is installed as source code under `src/components/ui`, with semantic CSS variables and minimal layout classes in application components. All available non-deprecated New York v4 component source files from the official release [shadcn@4.24.1](https://github.com/shadcn-ui/ui/tree/shadcn%404.24.1/apps/v4/registry/new-york-v4) are included.

The CLI commands were attempted in the implementation environment, but its network policy blocked `ui.shadcn.com`. The component sources and dependency manifest were retrieved from that exact public release instead. The obsolete toast entries in its manifest have no corresponding source files (Sonner is present). Import aliases were adapted to this application's directory structure; small compatibility fixes to the carousel, sidebar skeleton, combobox and mobile hook preserve lint checks.

On a network that can reach the official registry, components can be refreshed using:

```sh
npx shadcn@latest add --all
```

Review the resulting diff, including the dependency lockfile, before committing. Only components used by the application are imported into its pages.

## Quality checks

The TypeScript 7 compiler (`tsc`) is installed as `@typescript/native`, while `typescript` aliases the TypeScript 6 compatibility package for ESLint and Next.js tooling. Keep both until those tools support the TypeScript 7 API.

```sh
npm run check
npm run build
npx playwright install chromium
npm run test:e2e
```

The browser tests use a production build with generated test-only credentials and exercise login, draw generation, browser history persistence and isolation, link export, local deletion, storage failure, independent participant revelation, logout and invalid links. The unit tests cover the draw invariants, input validation, token tampering and administrator authorization.

## Repository setup

This repository uses the [Agentic Starter](https://github.com/ImGabreuw/agentic-starter) security configuration. See its repository setup instructions for configuring protected branches, Actions restrictions and security settings.

Allow the setup-node action in addition to the starter's pinned Actions allowlist. Run CI on `master` to register the checks, then require both `security-check` and `quality-check` before merging. The existing starter security workflow remains intact, with npm added to Dependabot.

## shadcn/ui license

```text
MIT License

Copyright (c) 2023 shadcn

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
