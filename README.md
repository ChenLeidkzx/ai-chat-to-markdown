# AI Chat to Markdown

[![Validate extension](https://github.com/ChenLeidkzx/ai-chat-to-markdown/actions/workflows/validate.yml/badge.svg?branch=main)](https://github.com/ChenLeidkzx/ai-chat-to-markdown/actions/workflows/validate.yml)
[MIT License](LICENSE) · [English](#english) · [隐私政策](PRIVACY.md) · [更新日志](CHANGELOG.md) · [报告问题](https://github.com/ChenLeidkzx/ai-chat-to-markdown/issues/new/choose)

把当前 ChatGPT 对话中已加载的消息保存为 Markdown 文件。转换在 Chrome 本地完成，无需 API 密钥，扩展不上传聊天内容。

![简体中文弹窗与使用虚构骑行对话生成的 Markdown 文件](docs/preview.png)

## 安装与使用

1. 在 GitHub 仓库选择 **Code → Download ZIP**，解压后保留整个目录。也可以使用按[发布流程](docs/RELEASING.md)构建的扩展 ZIP。
2. 打开 `chrome://extensions`，启用**开发者模式**，点击**加载已解压的扩展程序**，选择直接包含 `manifest.json` 的目录。
3. 打开 ChatGPT 对话，等待需要的消息加载。如果页面在安装前已经打开，请刷新一次。
4. 点击扩展图标，再点**导出为 Markdown**。按 Chrome 的下载设置保存文件。默认文件名来自对话标题，支持中文。

更新本地安装时，请用新版替换原目录内容，在扩展管理页点击重新加载，再刷新对话页。源码安装不会通过 Chrome 应用商店自动更新。

## 导出范围

| 内容 | 处理方式 |
| --- | --- |
| 对话 | 按页面顺序保留短句、重复提问和多段回复。识别出的发言人标为 `You` 或 `Assistant`。 |
| 格式 | 支持常见标题、列表、引用、表格、链接、行内代码和围栏代码块。 |
| 缺少角色标记 | 使用 `Message` 标题并在弹窗提示。部分消息可能合并，也可能混入界面文字。 |
| 长对话和附件 | 已被页面卸载的历史消息可能缺失。图片、附件和语音不保证导出。 |

## 权限与隐私

扩展使用 Manifest V3，内容脚本只匹配 `https://chatgpt.com/*` 和 `https://chat.openai.com/*`。Chrome 会在这些页面加载脚本。点击导出后，脚本读取当前页面的标题和已加载的对话，在浏览器中生成文件。

扩展没有后台采集、遥测或远程代码。**分享前请检查文件名、正文和链接**，扩展不会自动脱敏。详见[隐私政策](PRIVACY.md)。

## 参与项目

请用虚构示例[报告问题或提出建议](https://github.com/ChenLeidkzx/ai-chat-to-markdown/issues/new/choose)。漏洞请按[安全政策](SECURITY.md)私下报告。开发、测试与打包请参阅[贡献指南](CONTRIBUTING.md)和[发布检查表](docs/RELEASING.md)。

这是独立的开源扩展，与 Google 和 OpenAI 没有隶属关系。代码按 [MIT 许可证](LICENSE)发布。

## English

Save loaded ChatGPT messages as a local Markdown file in Chrome. No API key is needed. This independent extension is unaffiliated with Google and OpenAI.

**Install from source.** Choose **Code → Download ZIP**, extract the archive, then open `chrome://extensions`. Enable **Developer mode**, select **Load unpacked**, and choose the directory containing `manifest.json`. Reload existing ChatGPT tabs. Open a conversation and select **Export to Markdown** in the popup. Keep the directory in place and reload the extension after manual updates.

**Scope.** Headings, lists, tables, quotes, links and code blocks are supported. Older messages unloaded by the page may be missing. Unlabelled turns may be grouped as `Message`. Check the output for omitted attachments, interface text or sensitive information before sharing.

**Privacy.** Content scripts match only chatgpt.com and chat.openai.com over HTTPS. Export reads the loaded conversation and title on request. Conversion stays in the browser. No analytics or uploads. Read the [privacy policy](PRIVACY.md#english), [contributing guide](CONTRIBUTING.md) and [security policy](SECURITY.md).
