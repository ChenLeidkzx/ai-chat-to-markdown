# Chrome Web Store 上架指南

首次使用[开发者控制台](https://chrome.google.com/webstore/devconsole)，请用长期维护项目的账号[注册](https://developer.chrome.com/docs/webstore/register)、开启两步验证并验证联系邮箱。按实际经营情况填写[发布者身份](https://developer.chrome.com/docs/webstore/program-policies/trader-verification-faq)。

首次提交选 **Add new item**，更新已有扩展时进入原条目的 **Package**。上传[发布时验证过的扩展 ZIP](../CONTRIBUTING.md#发布--release)，打开压缩包应直接看见 `manifest.json`。请勿上传源码包或整个资料包。

## 商品页

- **AI Chat to Markdown** · Productivity → Workflow & Planning
- [项目主页](https://github.com/ChenLeidkzx/ai-chat-to-markdown) · [用户支持](https://github.com/ChenLeidkzx/ai-chat-to-markdown/issues)
- 图标用 `extension/icons/icon128.png`。需要 440 × 280 宣传图时，在 Chrome 打开 `scripts/artwork.html`，选择 `docs/cover.svg`，点击宣传图保存。

按[本地检查](../CONTRIBUTING.md#本地检查--local-checks)配置 Chrome 并打包后，在项目根目录运行以下命令。将 `dist/store/` 中 1280 × 800 的浅色和深色截图按语言分别上传，先确认图中只有虚构对话。

```sh
TEST_LOCALE=en-US CAPTURE_DIR=dist/store node tests/e2e.mjs
TEST_LOCALE=zh-CN CAPTURE_DIR=dist/store node tests/e2e.mjs
```

### English

Save a ChatGPT conversation as Markdown. Download it in one click or edit a local copy to remove private details, rename the file and copy the text. Your original chat stays unchanged.

Keep headings, lists, tables, links, code blocks and TeX when the page provides it. Only loaded messages are available. Older messages, images, audio and attachments may be missing. Save your edits before closing the preview.

The extension runs locally in Chrome, requires no API key and never uploads your chats. This independent project is unaffiliated with Google and OpenAI.

### 简体中文

将 ChatGPT 对话保存为 Markdown 文件。可以一键下载，也可以先在本地副本里删去私人信息，修改文件名，再复制或下载。原对话保持不变。

保留标题、列表、表格、链接和代码块，网页提供原始公式时也能保留 TeX。只导出页面已加载的消息，较早的对话、图片、语音和附件可能缺失。关闭预览前请保存修改。

扩展在 Chrome 本地处理，无需 API 密钥，不上传对话。本项目与 Google 和 OpenAI 无隶属关系。

## 隐私与权限

填写与上传版本一致的公开[隐私政策](../PRIVACY.md)链接，用未登录的窗口检查正文。即使只在本地处理，也要按[数据披露要求](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq)核对 Website content、Personal communications 和 Limited Use 声明。脚本随包分发，Remote code 选 No。

**Single purpose**

Export loaded messages from the current ChatGPT conversation to Markdown, with optional editing and copying of the local export.

**Site access**

The content script runs only on https://chatgpt.com/ and https://chat.openai.com/ to support current and legacy ChatGPT pages. It reads the title and loaded messages only when the user requests an export or preview.

**Data handling**

The extension uses the active tab ID to request the page title and loaded messages, including links, code, tables and formulas. Processing stays in Chrome. The extension sends no conversation data to the developer or third parties. It writes to the clipboard only on Copy and never reads it. Reloading or closing the preview discards edits. The user controls downloaded files and clipboard history.

## 审核说明 · Test instructions

1. Open https://chatgpt.com/ and ask for a packing list with a table and a short code block. Wait for the reply to finish. The extension needs no separate account or API key.
2. Use the extension to export the conversation. Check the question, table and code in the downloaded Markdown file.
3. Preview the same chat, remove a line, rename the file and download the edited copy. Verify the original chat is unchanged. Copy the Markdown and paste it into a text editor.

提交前核对分发范围和费用，建议免费公开。切勿附上个人密码、Cookie 或真实对话。选择 **Submit for Review**，需要手动发布时取消自动发布选项。按[官方发布流程](https://developer.chrome.com/docs/webstore/publish)完成审核和发布后，从商店安装验证，再把商店链接补到首页。
