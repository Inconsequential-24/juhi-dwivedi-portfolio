---
name: ship
description: Pre-commit check for the portfolio — typecheck, build and link check, then show the diff and commit only after the user approves. Never pushes without asking.
disable-model-invocation: true
---

# Ship

Run from the repo root. Stop at the first failing step and report it.

1. **Typecheck and build.** Hand both to the `log-digest` subagent so only failures come back:
   `pnpm --filter @workspace/juhi-portfolio run typecheck && PORT=5173 BASE_PATH=/ pnpm --filter @workspace/juhi-portfolio run build`
   (`vite.config.ts` throws without `PORT` and `BASE_PATH`.)
2. **Links.** If any file under `artifacts/juhi-portfolio/src` or `index.html` changed (`git diff --name-only HEAD` plus untracked), run the `link-checker` subagent. Any **Broken** link blocks the commit; "blocks bots" does not.
3. **Show the changes.** `git status --short` and `git diff --stat`. Flag anything that should not be committed: `.env*`, secrets, `node_modules`, `dist`, large images or PDFs (>2 MB) unless the user meant to add them.
4. **Ask.** Propose a one-line commit message and the exact list of files to stage. Use AskUserQuestion: commit as proposed / edit the message / stop. Do nothing until the user answers.
5. **Commit.** Stage only the approved files by name (never `git add -A`). If on `main`, ask before committing there. End the message with the attribution line from the system reminder.
6. **Push?** Ask separately. Never push, force-push, or open a PR unless the user says yes in this run.

Report at the end: checks run and their result, commit hash, and whether anything was pushed.
