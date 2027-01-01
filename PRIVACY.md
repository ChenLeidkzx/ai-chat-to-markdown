# AI Chat to Markdown 隐私政策 / Privacy Policy

适用于 v0.2.0 和 v0.3.0 · 更新于 2027-01-01 · [English](#english)

本项目是独立的开源 Chrome 扩展，与 Google 和 OpenAI 没有隶属关系。它的用途是把当前 ChatGPT 对话保存为本地 Markdown 文件。

## 读取哪些内容

Chrome 会在 `https://chatgpt.com/*` 和 `https://chat.openai.com/*` 页面加载内容脚本。脚本等待弹窗或本地预览页发来的请求。打开弹窗本身不会提取对话。

点击导出或预览后，扩展查询当前标签页的编号，并在该页读取标题、已加载的对话内容及其结构，包括发言人标记、文本、代码、表格和链接地址。标题用于文件名和文档标题。无法识别消息边界时，扩展可能读取对话页面的主内容区，导出结果可能包含界面文字。扩展会跳过可识别的输入区，但无法保证识别所有界面变化。

## 使用、共享和删除

- 本扩展遵守 Chrome Web Store 用户数据政策及其 Limited Use（有限使用）要求。扩展仅按你的请求读取当前对话，用于本地预览、编辑和导出 Markdown。
- 预览页仅在内存中显示可编辑副本，不修改原对话。关闭或刷新预览页会丢失未保存的修改。扩展不会把对话内容写进预览地址。只有点击复制时才会尝试写入系统剪贴板，扩展不读取剪贴板。请按需清除剪贴板历史和跨设备同步副本。
- 转换在浏览器中进行。扩展不向开发者或第三方发送对话，不出售数据，不调用 AI API，也没有广告、分析或遥测服务。
- 扩展不建立对话数据库，不使用扩展存储。Chrome 按你的下载设置保存文件，可能保留下载记录。删除扩展不会删除下载的文件。要移除副本，请删除文件，并按需清理回收站、下载记录和自行配置的同步或备份副本。
- 文件名、正文和网址可能含个人信息或密钥。扩展不会自动脱敏。分享前请检查。访问 ChatGPT、在其他软件中打开文件或点击链接时，相关服务各自的隐私政策适用。
- 如需联系维护者，请通过 [GitHub Issues](https://github.com/ChenLeidkzx/ai-chat-to-markdown/issues) 提交不含个人信息的一般问题。公开报告只使用虚构示例。安全问题请参见 [安全政策](https://github.com/ChenLeidkzx/ai-chat-to-markdown/blob/main/SECURITY.md)。

## English

Applies to v0.2.0 and v0.3.0 · Updated 2027-01-01

AI Chat to Markdown is an independent open-source Chrome extension. It is unaffiliated with Google and OpenAI. Its purpose is to save the current ChatGPT conversation as a local Markdown file.

### Access and purpose

Chrome loads a content script on https://chatgpt.com/ and https://chat.openai.com/ and their subpaths. The script waits for an export or preview request. Opening the popup alone does not extract messages.

When you choose Export or Preview, the extension queries the active tab ID. It reads the page title and loaded conversation structure in that tab, including author labels, text, code, tables and link destinations. The title supplies the filename and document heading. When turn boundaries are unavailable it may read the main content area of a conversation page and include some interface text. It skips recognized editors, but page changes can affect detection.

### Sharing, retention and deletion

- The extension complies with the Chrome Web Store User Data Policy, including the Limited Use requirements. It uses the current conversation only to preview, edit and export Markdown at your request.
- The preview keeps an editable copy in memory. It never edits the source conversation or puts its contents in the preview URL. Closing or refreshing the preview discards unsaved edits. Only pressing Copy requests a write to the system clipboard. The extension never reads it. Clear your clipboard history or synced copies if needed.
- Conversion happens in the browser. The extension sends no conversation data to the developer or third parties. It does not sell data, call AI APIs, display ads, or use analytics or telemetry.
- The extension keeps no conversation database and uses no extension storage. Chrome saves the file according to your download settings and may retain a download history. Uninstalling the extension does not remove downloads. To remove your copy, delete the file and, as applicable, clear your trash, download history, synced copies and backups.
- Filenames, text and URLs may contain personal information or secrets. There is no automatic redaction. Review files before sharing. ChatGPT, file viewers and sites you visit through exported links have their own privacy practices.
- Contact maintainers through [GitHub Issues](https://github.com/ChenLeidkzx/ai-chat-to-markdown/issues) for general questions. Use synthetic examples only in public reports. For security concerns, see the [security policy](https://github.com/ChenLeidkzx/ai-chat-to-markdown/blob/main/SECURITY.md).
