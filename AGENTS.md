<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project overview

- This is a Next.js 16.5.3 App Router project using TypeScript, Tailwind CSS 4, and ESLint.
- Application code lives in `src/`; routes, layouts, and global styles live in `src/app/`.
- Use the existing `@/*` alias for imports from `src/`.

## TypeScript

- Keep TypeScript strict. Avoid `any`; if it is unavoidable, document why and keep its use narrow.
- Define reusable types or interfaces where they clarify shared data or component contracts.
- Reuse existing types instead of duplicating equivalent definitions.

## Components and application structure

- Prefer small components with a clear responsibility. Keep page components focused on composing the page.
- Keep business logic separate from presentation when doing so makes the code easier to understand or maintain.
- Use clear, consistent names for components, files, types, and variables.
- Add abstractions only when they solve a real reuse or clarity need.

## Next.js

- Prefer Server Components. Add `"use client"` only when browser APIs, state, effects, or client-side event handling require it.
- Follow the conventions of the installed Next.js version and App Router.
- Before implementing a Next.js feature, read the relevant guide in `node_modules/next/dist/docs/` and follow its current APIs and deprecation guidance.

## Styling and accessibility

- Use Tailwind CSS utilities and the project's existing styling conventions.
- Avoid inline styles unless a value must be set dynamically.
- Make layouts work across viewport sizes.
- Use semantic HTML and accessible controls, labels, and interaction states.

## Quality and dependencies

- Handle loading, error, and empty states where they apply.
- Follow DRY and SOLID principles when they improve clarity; avoid unnecessary abstractions.
- Do not add dependencies without asking first. Prefer existing framework, React, and browser capabilities.

## Workflow

- Inspect relevant existing code before changing it. Keep changes scoped to the requested task.
- After implementation, run `npm run lint` and `npx tsc --noEmit`.
- Do not overwrite existing working code without understanding its purpose.
