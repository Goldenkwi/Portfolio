## Project notes for AI

If the folder `catatan-ai/` exists, read `catatan-ai/README.md` before you change anything, then the note for your task. It holds the owner's taste, the site map, how to test and deploy, the history and what is still open. When your work is done, update those notes. Git ignores the folder on purpose, because this repository is public.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Image generation & editing

- For any image creation or image edit, use the user's Gemini account `maracc158@gmail.com` through the Playwright MCP browser instead of the built-in `generate_image` tool.
- Open `https://gemini.google.com/u/1/app` (Gemini account index 1 / `authuser=1`; account index 0 is a different Google account and must not be used).
- Use Nano Banana: enable **Buat gambar** from the **Upload & alat** (+) menu, then prompt Gemini. For edits, upload the source image via **Upload & alat → File** and describe the change.
- Download the result from Gemini and save it into the project (e.g. `public/...`) at the path the user expects.
- Only fall back to the built-in `generate_image` tool if the user asks for it or the Gemini browser flow is unavailable (report the error first).

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, from this file's directory run `npx --no-install next internal agent-feedback-instructions` once without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
