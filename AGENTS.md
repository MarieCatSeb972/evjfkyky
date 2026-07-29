# Project Guide

## Overview

This repository contains a single-page French event website for KYKY’s bachelorette catamaran day on October 18, 2026. It combines an editorial landing page with persistent RSVP and guestbook features hosted entirely on Netlify.

## Architecture

- `src/routes/index.tsx`: Main page, content, event interactions, countdown, modals, gallery, and client-side state.
- `src/routes/__root.tsx`: HTML shell, SEO metadata, language, and font resources.
- `src/styles.css`: Complete responsive design system and animation layer.
- `src/server/event.functions.ts`: Validated TanStack server functions for reads and writes.
- `db/schema.ts`: Drizzle schema for attendees and guestbook messages.
- `db/index.ts`: Netlify Database Drizzle client.
- `netlify/database/migrations/`: Deploy-time database migrations.
- `public/images/`: Original event imagery used by the hero, dress-code, and gallery sections.

## Conventions

- Keep all user-facing copy in French.
- Use the `@/*` alias for imports inside `src/`.
- Keep server-only database access behind TanStack server functions.
- Validate every user-submitted payload with Zod before database writes.
- Use snake_case names for Postgres columns and camelCase in TypeScript.
- Preserve the editorial Riviera palette and the Cormorant Garamond / Manrope type pairing.
- Prefer semantic HTML, visible focus states, reduced-motion support, and mobile-first fallbacks.
- Do not expose attendee emails or payment details in loader responses.

## Database Changes

Every schema change requires both an update to `db/schema.ts` and a generated migration:

```bash
npx drizzle-kit generate --name describe_change
```

Use `drizzle-orm@beta` and `drizzle-kit@beta`; the Netlify adapter depends on that release line.

## Event-Specific Decisions

- The event timestamp is created in local browser time for October 18, 2026 at 08:00 because the final venue and timezone are still unknown.
- Address, participation amount, payment deadline, and final map link intentionally remain placeholders until the organizer provides them.
- The surprise section unlocks in the browser at the event timestamp. Replace its video placeholder before launch.
- Payment methods record attendee preference only; no payment processor is connected while the amount is unknown.

## Local Workflow

Use `pnpm install` for dependencies and `netlify dev --port 8889` for local Netlify emulation. Avoid committing generated build output.
