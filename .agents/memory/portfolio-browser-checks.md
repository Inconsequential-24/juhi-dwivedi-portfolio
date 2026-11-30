---
name: Portfolio browser checks
description: The preferred lightweight browser-test approach for visual regression checks in the Juhi portfolio.
---

For focused browser assertions in the portfolio, use the installed Chromium executable through the Chrome DevTools Protocol rather than adding a full browser-automation dependency. Allow `CHROMIUM_PATH` to override executable discovery.

**Why:** the project's viewport checks only need to inspect rendered geometry, and using Chromium directly avoids adding and maintaining another package.

**How to apply:** use this approach for simple viewport and layout regression checks; use a full browser test framework only when the behavior under test needs richer automation.
