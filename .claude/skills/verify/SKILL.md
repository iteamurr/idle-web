---
name: verify
description: Summarise what changed at the end of a session so the user can verify it themselves.
---

# Verify — Idle Web

Do NOT run the app, open a browser, or take screenshots. The user verifies changes themselves.

## What to do

At the end of the session, write a concise summary of every change made:

- List each file modified with a relative path link
- For each file, one or two sentences on what changed and why
- If there are console commands or specific UI steps useful for manual verification, list them at the end under **To verify**

## What NOT to do

- Do not start the server
- Do not open a browser
- Do not take screenshots
- Do not run `screencapture`, `osascript`, Playwright, or any browser automation
