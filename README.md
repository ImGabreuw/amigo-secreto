# Secret Santa

## TLDR

A small Secret Santa app for Vercel with a Brazilian Portuguese UI. It uses encrypted participant links and requires no server database.

## Features

- Password-protected admin area.
- Random draws for 3–100 unique participants. Everyone gives and receives once in a single closed loop. Names are trimmed, normalized, compared without case differences, and displayed in uppercase. Invalid or duplicate names block the draw before submission.
- Individual encrypted links, ready to share on WhatsApp or export.
- Draw history saved in the admin's browser, with options to reopen, export and delete draws.
- A warning and retry option if local storage fails. Generated links remain available for export.

## Architecture / Stack

- Next.js App Router, React and TypeScript.
- Tailwind CSS v4, shadcn/ui and Lucide.
- Zod, jose and Node.js crypto for validation, sessions and AES-256-GCM encrypted links.
- A cryptographically random shuffle builds a directed Hamiltonian cycle. The server checks assignments before creating encrypted links.
- IndexedDB for local draw history.
- ESLint, Prettier, Vitest and Playwright. CI is based on [Agentic Starter](https://github.com/ImGabreuw/agentic-starter).

Anyone with a participant link can reveal its assignment. Links do not expire. History stays in the same browser profile and origin; export a backup before clearing browser data.

<details>
<summary>shadcn/ui license (MIT)</summary>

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

</details>

## Deployment

Use Node.js 24 and npm. Install dependencies and generate the environment variables locally with a unique admin password (16–256 characters):

```sh
npm ci
umask 077
read -rsp "Administrator password: " admin_password
printf '\n'
printf '%s' "$admin_password" | npm run --silent secrets:generate > .env.local
unset admin_password
```

- `ADMIN_PASSWORD_HASH`: hashed admin password.
- `AUTH_SECRET`: admin session signing key.
- `DRAW_TOKEN_KEY`: participant link encryption key.

Run `npm run dev` locally and sign in at `/admin/login`.

To deploy:

1. Import the repository into Vercel as a Next.js project and select Node.js 24.
2. Add the generated variables as server-side secrets. Use separate Preview and Production values.
3. Deploy with the default build settings.
4. Keep the production encryption key stable; rotating it invalidates all existing links.
5. Configure a rate limit for `POST /admin/login` using Vercel Firewall if available. The app has no distributed rate limiter.

Never commit `.env.local` or exported participant links.

Before merging changes, run `npm run check` and `npm run build`. Install Chromium with `npx playwright install chromium`, then run `npm run test:e2e`.
