---
name: run
description: Serve the idle-web game at localhost:8765, open in browser, take a macOS screenshot to verify it rendered correctly, and report any visual issues.
---

# Run — Idle Web

Launches the static file server, opens the game in the default browser, takes a screenshot after JS has loaded, and reads it to confirm the game rendered.

## Steps

1. **Kill any existing server** on port 8765:
   ```bash
   pkill -f "http.server 8765" 2>/dev/null; true
   ```

2. **Start the server** in the background:
   ```bash
   python3 -m http.server 8765 --directory /Users/iteamurr/projects/idle-web &
   sleep 1 && curl -sf http://localhost:8765 >/dev/null && echo "Server ready"
   ```

3. **Open in browser**:
   ```bash
   open http://localhost:8765
   ```

4. **Take a screenshot** (3s delay lets the page paint and JS execute):
   ```bash
   mkdir -p /Users/iteamurr/projects/idle-web/screenshots
   screencapture -T 3 /Users/iteamurr/projects/idle-web/screenshots/latest.png
   ```

5. **Read the screenshot** using the Read tool at `/Users/iteamurr/projects/idle-web/screenshots/latest.png` and describe what's visible.

## What to check in the screenshot

- Phone frame visible and centered
- Combat area shows hero sprite (🧔) and an enemy sprite with HP bars
- Top bar shows wave chip, scraps chip, essence chip
- Forge button visible at the bottom
- No blank white frame (means JS failed to load)
- No browser error dialogs or stack traces

## Failure signals

- Blank or white frame → ES module import error; check browser console
- Missing sprites or bars → DOM element ID mismatch; check index.html IDs
- Visible JS error text → syntax or runtime error in a module

## Stopping the server

```bash
pkill -f "http.server 8765"
```
