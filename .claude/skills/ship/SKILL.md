# /ship — Wrap & commit pipeline

Invoke this skill when the user types `/ship` or asks to wrap up / commit changes.

## Steps (run in order, stop on failure)

### 1. Ask
Before running anything, ask the user ONE question:

> "Done with this session? I'll run: format → lint fix → ponytail → code review → graph update → commit. Go ahead?"

Wait for confirmation. If they say no or want more changes, stop and let them continue.

### 2. Format
```bash
cd /Users/iteamurr/projects/idle-web && npm run format
```
Report: "Prettier done — N files changed" (count from output). If it fails, stop and show error.

### 3. Lint fix
```bash
cd /Users/iteamurr/projects/idle-web && npm run lint:fix
```
If ESLint exits non-zero after fixes (unfixable errors remain), show them and ask the user whether to continue or abort.

### 4. Ponytail review
Invoke the Skill tool with `skill: "ecc:code-simplifier"` on the changed files. Goal: catch over-engineering, unnecessary abstractions, or dead code introduced this session. Keep fixes minimal — do not refactor working logic.

### 5. Code review
Invoke the `ecc:typescript-reviewer` agent (or `ecc:code-reviewer`) targeting the current git diff. Keep it concise — JS/vanilla project, flag real bugs only, skip style (Prettier already handled that).

### 6. Update knowledge graph
```bash
graphify update .
```
Run from the project root. Report how many files were re-extracted.

### 7. Commit
- Run `git diff --stat` and `git status` to see what changed.
- Draft a commit message: one imperative line (≤72 chars) summarising the session's changes, no bullet lists.
- Stage modified tracked files (do NOT `git add -A` blindly — check for unintended files first).
- Commit with:
```
Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>
```
- Show the user the commit hash and message.

## Other steps you might want to add later

These are NOT in the pipeline yet — mention them to the user at the end as optional extensions:

- **Browser smoke test** — open `index.html` in Chrome via devtools MCP and verify the combat area renders, the boss button shows in farm mode, and no console errors appear. Add when you want a regression check before every commit.
- **`graphify --wiki`** — rebuild the agent-crawlable wiki after the graph update. Add when the wiki is being actively used for navigation.
- **Session memory save** — write a project memory entry summarising what changed this session. Add if you want cross-session context for future conversations.
- **CSS dead-rule scan** — grep for class names in `main.css` that no longer appear in `index.html` or any JS file. Useful periodically to keep the stylesheet lean.
