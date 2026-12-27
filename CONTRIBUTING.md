# Contributing

欢迎使用中文或英文反馈问题。请使用虚构对话，避免在公开内容中透露个人信息。安全问题请参阅 [SECURITY.md](SECURITY.md)。

Use Chinese or English. Discuss larger changes in an issue first. For bug reports include your extension version, Chrome version, page language, synthetic reproduction steps and expected Markdown. Keep one purpose per pull request.

## Local checks

Run from the repository root with Python 3.9+, Node.js 18+ and Chrome. No package installation or API key is needed.

```sh
node --check content.js
node --check popup.js
node --check preview.js
python3 scripts/package.py
python3 tests/browser.py
CHROME_FOR_TESTING='/path/to/chrome' node tests/e2e.mjs
```

Set the `CHROME` environment variable to the Chrome executable path if it is not discovered automatically. The browser runner uses temporary profiles and unpacks the ZIP. It loads synthetic pages and mocks Chrome APIs. It does not access a ChatGPT account or make a real download. You can also open `tests/export.html` directly in Chrome to inspect individual export cases.

The separate `tests/e2e.mjs` runner requires a recent Chrome build with the DevTools Extensions domain (tested on Chrome 159), Node.js and unzip. It uses an isolated temporary profile, a private debugging pipe and an offline synthetic conversation. It opens the real toolbar popup and checks actual downloaded files. Clipboard writes are stubbed to avoid replacing clipboard contents. Set `TEST_LOCALE=zh-CN` or `en-US` and `CAPTURE_DIR=docs/store` to capture the localized editor in both themes using a fictional sample. Never use personal conversations or profiles.

- Add a case to `tests/export.js` for extraction changes. Use `tests/popup.js` for popup behavior.
- Keep popup text in both `_locales/en` and `_locales/zh_CN`. Open `scripts/icons.html` in Chrome to regenerate PNG icons from the vector paths.
- Keep runtime code local. Explain any new site access or permission in the PR, and review the packaging checks, README and privacy disclosures.
- Before a release, follow [the manual verification checklist](docs/RELEASING.md). Report any untested steps explicitly.
