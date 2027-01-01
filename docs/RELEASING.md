# 发布检查 / Release checklist

## 1. 准备候选版本

- [ ] 从最新的 `main` 新建分支。在 `manifest.json` 更新版本号，补充 `CHANGELOG.md`，核对中英文描述和隐私政策。
- [ ] 运行下列命令。脚本只打包运行文件、隐私政策和许可证，生成的 ZIP 根目录包含 `manifest.json`。详见 [Chrome 打包说明](https://developer.chrome.com/docs/webstore/prepare)。
- [ ] 确认 GitHub Actions 的两个构建结果逐字节相同，并检查 Chrome 测试。非 PR 构建会保留 14 天的工作流产物。下载产物后取出内层 ZIP 和校验文件。

```sh
python3 scripts/package.py
python3 tests/browser.py
CHROME_FOR_TESTING="/path/to/chrome" node tests/e2e.mjs
cd dist
shasum -a 256 -c *.zip.sha256
```

首次准备本次下载时，回到仓库根目录，将本次版本的 ZIP 和校验文件复制到 `downloads/`，例如 `cp dist/ai-chat-to-markdown-v0.2.0.zip dist/ai-chat-to-markdown-v0.2.0.zip.sha256 downloads/`。不要复制其他版本的构建产物。同步修改首页中英文下载链接、[使用教程](USAGE.md)、截图和[更新记录](../CHANGELOG.md)，核对版本、文件名与权限变化。提交前验证下载文件与构建结果一致。已经正式发布的版本如需修改扩展包，请递增版本号。

Linux 也可使用 `sha256sum --check *.zip.sha256`。校验值用于比对文件内容，请从可信的项目页面获取。

## 2. 在 Chrome 中验证实际下载

tests/browser.py 模拟扩展 API。tests/e2e.mjs 在真实 Chrome 中加载 ZIP 解压后的扩展，使用离线虚构对话，实际打开工具栏、下载文件，模拟剪贴板写入。正式发布前，记录候选提交、操作系统、Chrome 版本和以下实测结果。

- [ ] 在独立的 Chrome 配置中解压候选 ZIP，打开 `chrome://extensions`，加载解压目录。确认图标、名称、版本正确，扩展没有报错。
- [ ] 依次检查简体中文和英文界面，测试浅色和深色主题、键盘焦点、展开隐私说明及非支持页面提示。
- [ ] 使用虚构内容创建 ChatGPT 对话，包含两次相同的短消息、代码、表格和链接。另输入一段未发送的测试草稿。
- [ ] 点击导出，检查只有一个下载。核对文件名、发言顺序、重复消息、代码缩进和链接，确认草稿没有出现在文件中。
- [ ] 打开预览，修改正文和文件名。验证另存的文件只含编辑后的文字，复制到本地文本编辑器核对，原始对话未变。检查刷新后正文已清空。
- [ ] 复查权限、打包文件和网络行为。不得把真实对话或带有身份信息的截图放进仓库。

## 3. 发布渠道

### GitHub

1. 完成上面的验收，确认 PR 的检查均通过后再合并。打开 `main`，实际点击首页的下载、校验、教程和更新记录链接。核对下载的 ZIP 与已测试文件相同。
2. 进入[新建 Release](https://github.com/ChenLeidkzx/ai-chat-to-markdown/releases/new)，使用与清单匹配的标签，如 `v0.2.0`。目标应为已验收的合并提交。如主分支已有新变化，先核对标签指向。
3. 从更新记录摘录本版变化，写明仅支持已加载的 ChatGPT 消息和手动更新方式。附上对应的扩展 ZIP 与 `.zip.sha256`。先存为草稿，核对后点击 **Publish release**。
4. 在未登录的窗口打开 [Releases](https://github.com/ChenLeidkzx/ai-chat-to-markdown/releases)，下载附件、核对校验值并重新加载。GitHub 自动生成的源码压缩包不应上传到商店。参阅 [GitHub 发布说明](https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository)。

**Chrome Web Store**　使用相同的扩展 ZIP。在开发者后台逐项核对 [隐私披露](https://developer.chrome.com/docs/webstore/cws-dashboard-privacy)、[隐私政策](https://developer.chrome.com/docs/webstore/program-policies/privacy) 和 [图像要求](https://developer.chrome.com/docs/webstore/images)。在正式提交前确认下列内容。

- [ ] 隐私政策合并后，匿名打开 [公开政策 URL](https://github.com/ChenLeidkzx/ai-chat-to-markdown/blob/main/PRIVACY.md) 验证可访问性，并填写到后台。
- [ ] 复核 [商店文案草案](STORE.md) 与实际功能、数据处理和权限一致。确认开发者联系信息，按实际情况填写后台声明。
- [ ] 从 docs/store 选用对应语言的真实预览页截图，核对版本、尺寸和格式。所有示例应为虚构内容。
- [ ] 提交审核，实际通过并公开后再添加商店安装链接。构建、校验和上传工作流产物均不会自动发布。
