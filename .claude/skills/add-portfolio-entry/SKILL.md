---
name: add-portfolio-entry
description: Add a new job, project, paper, patent, award, certificate, program, volunteering role or page to the portfolio site, matching the existing markup. Use when the user wants something new shown on the portfolio.
---

# Add a portfolio entry

Everything lives in `artifacts/juhi-portfolio/src/App.tsx`. Grep for the anchor below, then read only that range.

| Entry | Component (grep) | Where it goes | Pattern to copy |
|---|---|---|---|
| Job or project | `function Work` | `.work-list` | `<article className="work-item">` with `work-index` = `NN / Org · Mon YYYY – Mon YYYY`, `<h2>` role, `<p>` one-paragraph summary, optional `.actions` with `<a className="button secondary" … target="_blank" rel="noreferrer">Label <ArrowUpRight size={15} /></a>` |
| Education | `<dt>Education</dt>` in `About` | that `<dd>` | `<strong>Degree, Place</strong>CGPA · years · <Ext href="…">Label</Ext>` |
| Publication / patent | `<dt>Research</dt>` | under `<strong>Publications</strong>` or `<strong>Patents</strong>` | `<Ext href="…">Title — Publisher</Ext>` |
| Award | `<dt>Recognition</dt>` | that `<dd>` | `<Ext href="…">Award</Ext>`, or `<span>` if no link |
| Program / scholarship | `<dt>Programs</dt>` | that `<dd>` | `<span>…</span>` |
| Certificate | `<dt>Certificates</dt>` | that `<dd>` | `<Ext href="…">Name</Ext>` |
| Volunteering | `function Volunteering` | an existing `notebook-row` `<dd>`, or a new row with the next `cause-N` testid | `<strong>Role</strong>Sentence. <Ext href="…">Certificate</Ext>` |
| Social profile | `const socialLinks` | the array | `{ label, href }` |

Rules:
- Ask for anything missing: title, organisation, dates, link. Don't invent numbers, dates or URLs.
- Newest first within a list. When adding a Work item, renumber the `NN /` indexes so they stay in order.
- Escape `&` as `&amp;` in JSX text; use `’` for apostrophes like the rest of the file.
- Google Drive links: use the `/view?usp=sharing` form and remind the user the file must be shared "Anyone with the link".
- Add a `data-testid` only if siblings have one.

**New page:** add `{ href, key }` to `navItems`, a `<Route>` in `Router`, a component that starts with `<section className="page" data-testid="page-KEY"><PageIntro eyebrow="NN / key" … />`, and the nav label `key` in all 7 languages of `copy` (use the `translate-ui` skill).

Finish by running `pnpm --filter @workspace/juhi-portfolio run typecheck` and show the user the added lines.
