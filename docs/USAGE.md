# 保存第一份对话

[下载 v0.2.0](https://github.com/ChenLeidkzx/ai-chat-to-markdown/releases/download/v0.2.0/ai-chat-to-markdown-v0.2.0.zip) · [SHA-256](https://github.com/ChenLeidkzx/ai-chat-to-markdown/releases/download/v0.2.0/ai-chat-to-markdown-v0.2.0.zip.sha256) · [更新记录](../CHANGELOG.md)

## 安装

1. 下载扩展 ZIP，解压到准备长期保留的文件夹。打开它应该能直接看到 `manifest.json`。
2. 在桌面版 Chrome 的地址栏输入 `chrome://extensions`，开启**开发者模式**，点击**加载已解压的扩展程序**，选择这个文件夹。
3. 点击工具栏的拼图图标，固定 **AI Chat to Markdown**。打开 [ChatGPT](https://chatgpt.com/) 的一条对话，已打开的页面请刷新一次。
4. 等回复结束，点扩展图标，选择**导出为 Markdown**。在 Chrome 下载记录中打开 `.md` 文件。

想试用开发版？下载本分支的源码并解压，第 2 步选其中的 [`extension/`](../extension/) 目录。旧版源码用户从仓库根目录切换到此目录时，请先停用旧扩展。

## 预览与编辑

选择**预览与编辑**，在新标签页删改副本。点击文件名改名，再选**下载 Markdown**或**复制 Markdown**。复制受限时，用 ⌘C 或 Ctrl+C 复制已选文字。

![开发版的本地编辑器，用虚构的骑行对话演示](editor.webp)

图为 v0.3.0 开发版。v0.2.0 的文件名、下载和复制在左侧。编辑不会改动原对话，关闭或刷新前请先保存。分享前请检查文件名、正文和链接。

## 常见问题

**没有找到消息**　确认当前标签页是 ChatGPT 对话。安装或更新后刷新页面，等正文加载完再导出。

**缺少早期对话**　网页可能已卸载较早的消息。回到相应位置，等内容出现后分段导出。遇到 `Message` 标题时，页面缺少明确的发言人标记，请检查顺序。

**想检查一次导出结果**　让 ChatGPT 用两列表格比较苹果和梨，再给一段带缩进的代码。分两次发送「继续」，最后留一段未发送的草稿。导出后检查表格、缩进和两条「继续」，确认草稿没有写入文件。

## 更新与卸载

手动安装需要手动更新。先保存编辑，备份旧文件夹，从 [Releases](https://github.com/ChenLeidkzx/ai-chat-to-markdown/releases/latest) 下载扩展 ZIP。把原目录中的内容换成新版，保持路径不变，在扩展管理页点击重新加载，再刷新对话页。

卸载时先在扩展管理页选择**移除**，再删除解压目录。已保存的笔记会保留。

[返回首页](../README.md) · [用虚构对话反馈问题](https://github.com/ChenLeidkzx/ai-chat-to-markdown/issues/new/choose)
