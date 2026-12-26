# Contributing

Thanks for helping improve AI Chat to Markdown.

## How to contribute, in order

1. Open an Issue first for anything bigger than a typo: what site, what went wrong, what you expected.
2. Fork the repo, make a small focused change, and open a Pull Request.
3. Keep each PR to one thing: one site adapter, one bug fix, or one UX improvement.

## Local test (required before a PR)

1. Open `tests/export.html` from the local checkout in Chrome. All cases should pass. The test uses synthetic HTML, mocks popup messages, and captures Markdown before download. It does not access a ChatGPT account. Add a fixture in `tests/export.js` for each extraction bug.
2. In Chrome, go to `chrome://extensions`, turn on Developer mode, Load unpacked, select this folder.
3. Open a ChatGPT conversation and export it. Check:
   - User and Assistant messages are in order
   - Code blocks stay as fenced code blocks
   - Repeated questions, short replies and tables survive export
   - A synthetic unsent draft stays out of the file. No redaction is applied to sent messages.
4. If the export is empty, reload the page, scroll to load the conversation, and try again.

## Code rules

- No new permission unless you explain why it is needed in the PR.
- No network requests, no analytics, no API keys. Everything stays in the browser tab.
- Keep the ChatGPT adapter working before adding a new site. New sites go in their own adapter, not by breaking the existing one.
- English for code comments and user-facing text, so the project stays readable internationally.
