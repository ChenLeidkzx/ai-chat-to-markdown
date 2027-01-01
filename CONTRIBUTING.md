# 参与开发 · Contributing

欢迎用中文或英文[反馈问题](https://github.com/ChenLeidkzx/ai-chat-to-markdown/issues/new/choose)。请附上系统、Chrome 和扩展版本、页面语言、虚构的复现步骤和期望的 Markdown。漏洞按[安全政策](SECURITY.md)私下报告。

Use fictional messages in tests, screenshots and issues. Keep each pull request focused, include a regression case for a bug fix and explain any change to permissions or data handling.

## 本地检查 · Local checks

在 `chrome://extensions` 打开开发者模式，加载 `extension/`。修改页面脚本后，重新加载扩展并刷新对话页。界面文案同步更新 `extension/_locales/` 下的英文和简体中文。

To regenerate icons, open `scripts/artwork.html` in Chrome, select `docs/cover.svg` and save the five icon sizes to `extension/icons/`.

Run from the project root with Python 3.9+, Node.js 18+, unzip and a recent Chrome build. Set `CHROME` to the browser executable on your machine.

```sh
export CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
python3 scripts/package.py
python3 tests/browser.py
node tests/e2e.mjs
```

The browser tests use offline examples. The end-to-end test installs the unpacked ZIP in a temporary profile and checks actual downloads. Clipboard writes are simulated.

## 发布 · Release

1. 更新 `extension/manifest.json` 的版本号和[更新记录](CHANGELOG.md)。复核[隐私政策](PRIVACY.md)、界面和[使用教程](docs/USAGE.md)。
2. 运行上述检查。解压 `dist/` 里的候选 ZIP，按教程用虚构对话实测重复消息、表格、代码和未发送的草稿。编辑、改名、下载，再粘贴到本地文本编辑器，检查原对话未变。
3. 合并后核对主分支的检查结果。在[新建 Release](https://github.com/ChenLeidkzx/ai-chat-to-markdown/releases/new) 中给已验证的提交打上与清单一致的标签，如 `v0.3.0`。附上更新说明、对应的 ZIP 和 `.zip.sha256`，构建产物只放在 Releases。
4. 匿名打开[下载页](https://github.com/ChenLeidkzx/ai-chat-to-markdown/releases/latest)，下载两个附件，在同一目录运行 `shasum -a 256 -c *.zip.sha256`。核对首页链接后，用同一个 ZIP [提交 Chrome 商店](docs/STORE.md)。

Tag the tested commit, attach the matching ZIP and checksum, and verify the public download. Use that same ZIP for the store.
