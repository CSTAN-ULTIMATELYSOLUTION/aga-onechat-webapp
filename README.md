# AGA OneChat Webapp

AGA OneChat is a Next.js App Router prototype for an AI-assisted team chat workspace. The first screen is a usable product shell with an inbox, selected conversation thread, context panel, suggested actions, connected sources, and a local message composer.

## Stack

- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS 4
- ESLint

## Getting Started

```bash
npm install
npm run dev
```

The development server defaults to `http://localhost:3000`. If that port is busy, Next.js will choose the next available port.

## Scripts

```bash
npm run lint
npm run build
npm run start
```

## Verification

The current build has been checked with:

```bash
npm run lint
npm run build
```

Visual QA was also captured against a production server with Playwright and the local Google Chrome app at desktop `1440x1000` and mobile `390x900`. The composer flow was verified by sending a local reply, and the mobile viewport reported no horizontal overflow.

## Security Notes

`npm audit --audit-level=moderate` reports two moderate advisories in Next.js' transitive `postcss` dependency. npm currently suggests `npm audit fix --force`, but that would install a breaking Next.js downgrade path, so it has not been applied.
