---
name: run
description: Serve the idle-web game at localhost:8765 and open in browser.
---

# Run — Idle Web

Launches the static file server and opens the game in the default browser.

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

## Stopping the server

```bash
pkill -f "http.server 8765"
```
