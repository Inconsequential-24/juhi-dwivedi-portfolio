# Juhi Dwivedi — Portfolio

A playful, accessible personal portfolio for Juhi Dwivedi, built around her real CV content and public links.

## Run & Operate

- Install dependencies with `CI=true pnpm install --frozen-lockfile` (the `CI` flag allows pnpm to replace imported `node_modules` without an interactive prompt).
- Start the existing Replit workflow **artifacts/juhi-portfolio: web** to open the portfolio at `/` in Preview. It runs `pnpm --filter @workspace/juhi-portfolio run dev` and supplies the required `PORT` and `BASE_PATH` automatically.
- The portfolio is frontend-only; its pages do not depend on the API server.
- `pnpm --filter @workspace/juhi-portfolio run typecheck` — check the portfolio's TypeScript.
- Start **artifacts/api-server: API Server** to run the Express API. Its current health endpoint is `GET /api/healthz`; check it with `curl http://localhost:80/api/healthz`. It returns `{"status":"ok"}` and does not require the database.
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Database schema tooling requires `DATABASE_URL` — a Postgres connection string. It is not needed to run the portfolio or the API health endpoint.

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/juhi-portfolio/src/App.tsx` — routes, portfolio content, preferences, and interactive UI
- `artifacts/juhi-portfolio/src/index.css` — theme tokens, responsive styles, mascot illustration, and motion rules
- `artifacts/juhi-portfolio/index.html` — pre-paint theme boot script and document metadata
- `attached_assets/Pasted-Build-Juhi-Dwivedi-s-portfolio-from-her-CV-Juhi-Dwivedi_1790428427605.txt` — source brief for the portfolio content

## Architecture decisions

- The portfolio is frontend-only for the first build; the contact form intentionally provides a direct-email fallback instead of claiming delivery without an email service.
- Light, dark, and pink modes plus Readable mode persist in local storage and are applied before paint where possible.
- Notes and Album are honest empty states until Juhi supplies posts or photos; no placeholder content is invented.
- The character is CSS-rendered and client-only so the portfolio does not require a portrait asset or external image service.

## Product

- Modular pages for Home, About, Work, Volunteering, Notes, Album, and Contact.
- Public profile links for LinkedIn, GitHub, LeetCode, and Google Scholar.
- English, Hindi, Bengali, Kannada, Tamil, Telugu, and Marathi UI labels with English fallback.
- Keyboard-visible focus states, reduced-motion support, dyslexia-friendly Readable mode, and a pointer-following reading ruler.

## User preferences

- Bubbly, cute, friendly visual language with restrained motion.
- Three display modes: light, dark, and pink.
- Prioritize accessibility, including language access and dyslexia-friendly reading support.

## Gotchas

- Keep public contact details limited to the email and phone in the supplied brief; do not feature the IIT student email.
- Do not add Notes or Album entries without source material from Juhi.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
