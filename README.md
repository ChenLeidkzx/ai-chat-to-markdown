![从一段聊天到一份 Markdown 文档](docs/cover.svg)

# AI Chat to Markdown

把一段 ChatGPT 对话存成 `.md`。可以整段下载，也可以先删掉几轮问答、改个文件名，再把剩下的内容复制到笔记里。

**[下载 Chrome 扩展 · v0.3.0](https://github.com/ChenLeidkzx/ai-chat-to-markdown/releases/download/v0.3.0/ai-chat-to-markdown-v0.3.0.zip)**　[安装与更新](docs/USAGE.md)　[版本记录](CHANGELOG.md)　[English](#english)

解压 ZIP，在 `chrome://extensions` 打开开发者模式，点击「加载已解压的扩展程序」，选择解压目录。刷新对话页，点击工具栏里的扩展图标。

## 导出时会保留什么

消息按页面顺序排列。连续两次发「继续」，文件里也会有两次。代码保留缩进，表格保留行列，公式有原始 TeX 时会一并导出。

扩展只读取页面里已加载的消息。保存长对话时，请对照第一条和最后一条。图片、语音和附件可能缺失。

[预览与编辑](docs/USAGE.md#预览与编辑) · [反馈问题](https://github.com/ChenLeidkzx/ai-chat-to-markdown/issues/new/choose) · [隐私政策](PRIVACY.md)

## English

Save the loaded ChatGPT conversation as Markdown in Chrome. Trim a local copy, change the filename or paste the text into your notes. The extension keeps your chat on your device and needs no API key.

[Download v0.3.0 for Chrome](https://github.com/ChenLeidkzx/ai-chat-to-markdown/releases/download/v0.3.0/ai-chat-to-markdown-v0.3.0.zip). Extract it, open `chrome://extensions`, enable **Developer mode** and choose **Load unpacked**. Select the folder containing `manifest.json`, then refresh ChatGPT. Check long conversations for missing turns or attachments before sharing.

For the development version, load [`extension/`](extension/) directly. [Contributing](CONTRIBUTING.md) · [Privacy](PRIVACY.md#english) · [MIT](LICENSE)

Independent project. Unaffiliated with OpenAI or Google.
