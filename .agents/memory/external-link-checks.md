---
name: External link checks
description: How to interpret portfolio link-checker results when destinations block automated requests.
---

Treat definitive not-found or server-error responses as broken links. Treat access restrictions, rate limits, and TLS/network failures as unverified: an automated scan cannot establish that those links are dead.

**Why:** Some portfolio destinations reject automated requests even when they remain available to visitors, so calling every failed request “broken” creates false positives.

**How to apply:** Keep reporting unverified destinations with their URL and reason, and check them in a browser before removing or replacing them.
