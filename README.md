# AGA OneChat Webapp

AGA OneChat is a Next.js App Router prototype for an AI-assisted team chat workspace. The first screen now runs against local API routes instead of static UI state: inbox conversations, message sending, knowledge search, automations, analytics, QR engine sessions, and API key generation all call server endpoints.

## Stack

- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS 4
- ESLint
- Vitest
- QR code generation

## Getting Started

```bash
npm install
npm run dev
```

The development server defaults to `http://localhost:3000`. If that port is busy, Next.js will choose the next available port.

## Local Functions

- `GET /api/conversations` returns live inbox data.
- `POST /api/conversations/[id]/messages` saves a message and generates an AGA reply.
- `GET /api/knowledge?query=...` searches connected knowledge sources.
- `GET /api/automations` and `PATCH /api/automations` list and toggle workflows.
- `GET /api/analytics` calculates live runtime metrics.
- `POST /api/engine/session` creates a one-time engine session and QR code.
- `GET /api/api-keys` lists stored key previews.
- `POST /api/api-keys` creates a full API key shown once, then stores only a hash and preview.

Runtime state is in memory for local development, so sessions, generated keys, and sent messages reset when the server restarts.

## Scripts

```bash
npm test
npm run lint
npm run build
npm run start
```

## Verification

The current build has been checked with:

```bash
npm test
npm run lint
npm run build
```

Browser QA was captured with Playwright and the local Google Chrome app at desktop `1440x1000` and mobile `390x900`. The QR session, API key, knowledge search, message send, analytics tab, and mobile viewport were verified.

## Security Notes

`npm audit --audit-level=moderate` reports two moderate advisories in Next.js' transitive `postcss` dependency. npm currently suggests `npm audit fix --force`, but that would install a breaking Next.js downgrade path, so it has not been applied.
