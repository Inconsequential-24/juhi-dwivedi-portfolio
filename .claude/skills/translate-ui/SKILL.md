---
name: translate-ui
description: Find interface text on the portfolio that isn't translated and add it in all 7 languages (en, hi, bn, kn, ta, te, mr), then show a review table. Use when the user wants the site, or a part of it, available in their selected language.
---

# Translate UI

Translations live in `const copy: Record<Language, Record<string, string>>` near the top of `artifacts/juhi-portfolio/src/App.tsx` — one line per language, keyed by short ids (`home`, `talk`, `intro`, …). Components read them with `const t = (key: string) => copy[language][key] || copy.en[key] || key;` (see `Shell` and `Home`). Any component that needs `t` must get `language` from `usePreferences()` and define `t` the same way.

Steps:
1. **Find untranslated text.** In the requested scope (default: whole file), list hard-coded user-visible strings in JSX: text nodes, `title`/`description`/`eyebrow` props, `aria-label`, `placeholder`, button labels, status messages. Skip proper nouns, org names, paper titles, URLs, emails, numbers, and `data-testid`.
2. **Confirm scope.** Show the count and a short sample, and ask whether to translate all of it or only UI chrome (nav, buttons, labels, headings). CV content such as paper titles normally stays in English.
3. **Add keys.** Short camelCase ids. Add each key to **all seven** language lines in the same order. Keep the tone: warm, first-person-adjacent, short. Use feminine forms where the language marks gender for Juhi (e.g. hi शिक्षिका, te పరిశోధకురాలు), as the existing strings do. Keep technical words people actually use in English (Software, AI, GitHub) in that script or in Latin.
4. **Wire it up.** Replace each literal with `t('key')`.
5. **Language attribute.** If `document.documentElement.lang` isn't updated when the language changes, mention it (screen readers need it) and offer to add it to the `language` effect in `usePreferenceState`.
6. **Check.** `pnpm --filter @workspace/juhi-portfolio run typecheck`.
7. **Review table.** Show a Markdown table: key | en | hi | bn | kn | ta | te | mr. Say plainly that machine translations should be checked by a native speaker before shipping.
