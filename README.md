# AI Chat to Markdown

把当前 ChatGPT 对话保存为 Markdown。可以一键下载，也可以先在本地删改副本，确认后再分享。

**[下载 v0.2.0 安装包](downloads/ai-chat-to-markdown-v0.2.0.zip?raw=true)**　·　[安装与使用教程](docs/USAGE.md)　·　[版本记录](CHANGELOG.md)　·　[反馈问题](https://github.com/ChenLeidkzx/ai-chat-to-markdown/issues/new/choose)　·　[English](#english)

[![Validate extension](https://github.com/ChenLeidkzx/ai-chat-to-markdown/actions/workflows/validate.yml/badge.svg?branch=main)](https://github.com/ChenLeidkzx/ai-chat-to-markdown/actions/workflows/validate.yml)
[MIT License](LICENSE) · [隐私政策](PRIVACY.md) · [SHA-256 校验值](downloads/ai-chat-to-markdown-v0.2.0.zip.sha256) · [GitHub Releases](https://github.com/ChenLeidkzx/ai-chat-to-markdown/releases)

支持桌面版 Chrome、中文和英文界面、浅色和深色主题。只转换当前页面已加载的消息，无需 API 密钥，扩展不上传聊天内容。

![使用虚构骑行对话展示实际的 Markdown 编辑页](docs/store/zh-CN-light.png)

预览页显示 Markdown 源码。修改副本不会改变原对话，关闭或刷新预览前请先保存。

## 安装与使用

1. 下载页面顶部的扩展 ZIP，解压到准备长期保留的文件夹。若浏览器打开文件详情页，点击 **Download raw file**。
2. 打开 `chrome://extensions`，启用**开发者模式**，点击**加载已解压的扩展程序**，选择直接包含 `manifest.json` 的目录。
3. 打开 ChatGPT 对话，等待需要的消息加载。如果页面在安装前已经打开，请刷新一次。
4. 点击扩展图标，选择**导出为 Markdown**直接下载，或选**预览与编辑**在本地新标签页中修改副本。默认文件名来自对话标题，支持中文。
5. 预览时检查正文、文件名和链接。选择**下载 Markdown**保存本地文件，或选**复制 Markdown**写入剪贴板。若页面仍在生成回复，请等待结束后重试。

更新本地安装时，请用新版替换原目录内容，在扩展管理页点击重新加载，再刷新对话页。源码安装不会通过 Chrome 应用商店自动更新。

## 导出范围

| 内容 | 处理方式 |
| --- | --- |
| 对话 | 按页面顺序保留短句、重复提问和多段回复。识别出的发言人标为 `You` 或 `Assistant`。 |
| 格式 | 支持常见标题、列表、引用、表格、链接、行内代码和围栏代码块。KaTeX 提供原始 TeX 时可导出公式。 |
| 缺少角色标记 | 使用 `Message` 标题并在弹窗提示。部分消息可能合并，也可能混入界面文字。 |
| 长对话和附件 | 已被页面卸载的历史消息可能缺失。图片、附件和语音不保证导出。 |

## 权限与隐私

扩展使用 Manifest V3，内容脚本只匹配 `https://chatgpt.com/*` 和 `https://chat.openai.com/*`。Chrome 会在这些页面加载脚本。点击导出或预览后，脚本读取当前页面的标题和已加载的对话，在浏览器中生成文件。

扩展没有后台采集、遥测或远程代码。**分享前请检查文件名、正文和链接**，扩展不会自动脱敏。详见[隐私政策](PRIVACY.md)。

## 参与项目

请用虚构示例[报告问题或提出建议](https://github.com/ChenLeidkzx/ai-chat-to-markdown/issues/new/choose)。漏洞请按[安全政策](SECURITY.md)私下报告。开发、测试与打包请参阅[贡献指南](CONTRIBUTING.md)和[发布检查表](docs/RELEASING.md)。

这是独立的开源扩展，与 Google 和 OpenAI 没有隶属关系。代码按 [MIT 许可证](LICENSE)发布。

## English

Save loaded ChatGPT messages as a local Markdown file in Chrome. No API key is needed. This independent extension is unaffiliated with Google and OpenAI.

**[Download v0.2.0 for Chrome](downloads/ai-chat-to-markdown-v0.2.0.zip?raw=true)** · [Checksum](downloads/ai-chat-to-markdown-v0.2.0.zip.sha256) · [Changelog](CHANGELOG.md)

Extract the ZIP to a permanent folder, then open `chrome://extensions`. Enable **Developer mode**, select **Load unpacked**, and choose the directory containing `manifest.json`. Reload existing ChatGPT tabs. Open a conversation and select **Export to Markdown** in the popup. Keep the directory in place and reload the extension after manual updates.

**Preview and edit.** Open a local Markdown editor from the popup to remove sensitive text, rename the file, copy Markdown or download an edited copy. The source chat stays unchanged. Save your changes before closing or refreshing the tab.

![Local preview with sample data](docs/store/en-US-dark.png)

**Scope.** Headings, lists, tables, quotes, links and code blocks are supported. Older messages unloaded by the page may be missing. Unlabelled turns may be grouped as `Message`. Check the output for omitted attachments, interface text or sensitive information before sharing.

**Privacy.** Content scripts match only chatgpt.com and chat.openai.com over HTTPS. Export and preview read the loaded conversation and title on request. Conversion stays in the browser. No analytics or uploads. Read the [privacy policy](PRIVACY.md#english), [contributing guide](CONTRIBUTING.md) and [security policy](SECURITY.md).
