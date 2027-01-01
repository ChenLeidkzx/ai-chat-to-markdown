# Chrome Web Store 填表稿 · AI Chat to Markdown v0.2.0

在[开发者控制台](https://chrome.google.com/webstore/devconsole)上传 **ai-chat-to-markdown-v0.2.0.zip**。它的根目录有 `manifest.json`。如果下载的是整套上架资料、GitHub Actions 产物或源码包，请先解压并找到独立的扩展 ZIP。**不要上传外层资料包。**

## 1. 开发者账号

- 用长期维护项目的 Google 账号[开启两步验证](https://myaccount.google.com/signinoptions/two-step-verification/enroll-welcome)，首次注册时本人确认协议、支付一次性注册费。中国在[官方支持地区](https://developer.chrome.com/docs/webstore/register)中。费用和可用付款方式以你的结账页为准。
- 在 [Account](https://developer.chrome.com/docs/webstore/set-up-account) 填写真实发布者名称并验证联系邮箱。确认公开展示的名称与项目归属相符。不要使用 Google 或 OpenAI 官方名义。
- 按动机和经营情况自行选择 [Trader 或 Non-Trader](https://developer.chrome.com/docs/webstore/program-policies/trader-verification-faq)。免费开源不自动决定身份。经营者可能需要核实电话、姓名及地址，这些资料会公开显示。
- 首次上传用 **New item**。如果以前已经创建过同一扩展，进入该条目的 Package 页面更新，避免重复创建。已上传的版本号不能重复使用。

## 2. Store listing

| 字段 | 建议填写 |
| --- | --- |
| 名称 | AI Chat to Markdown，与清单一致 |
| 类别 | Productivity → Workflow & Planning |
| 语言 | 默认 English，另选简体中文。分语言填写下面的详情与截图 |
| 图标 | `icons/icon128.png`，128 × 128，已包含在扩展 ZIP 内 |
| 英文截图 | `docs/store/en-US-light.png`、`docs/store/en-US-dark.png` |
| 中文截图 | `docs/store/zh-CN-light.png`、`docs/store/zh-CN-dark.png` |
| 小宣传图 | `docs/store/promo-440x280.png`，选填，所有语言共享 |
| Homepage | https://github.com/ChenLeidkzx/ai-chat-to-markdown |
| Support | https://github.com/ChenLeidkzx/ai-chat-to-markdown/issues |
| 官网验证 | 只声明自己可验证的域名。不要把 GitHub 或 ChatGPT 的域名声明为自有域名 |

四张 1280 × 800 截图来自已安装扩展的真实预览页，示例对话为虚构内容。每种语言建议先放浅色，再放深色。可参考[官方商品页说明](https://developer.chrome.com/docs/webstore/cws-dashboard-listing)和[图像要求](https://developer.chrome.com/docs/webstore/images)。

### English description

Save the loaded messages in your current ChatGPT conversation as a Markdown file. Choose Export to Markdown for a quick download, or open Preview and edit to remove private details, change the filename and copy or download the result. Your original chat stays unchanged.

• Preserve repeated questions, short replies, headings, lists, tables, links and fenced code blocks. Export TeX when the page provides the original formula source.
• Use English or Simplified Chinese, with light and dark themes.
• Convert locally in Chrome. The extension requires no separate account or API key and does not upload conversations or collect analytics.

Open a ChatGPT conversation and wait for replies to finish. Only messages still loaded in the page are available. Missing author labels can lead to grouped messages. Images, attachments and audio are not guaranteed. Review filenames, text and URLs before sharing. Save edits before closing or refreshing the preview tab.

Independent open-source project. Unaffiliated with Google and OpenAI.

### 简体中文详情

将当前 ChatGPT 对话中已加载的消息保存为 Markdown 文件。点击“导出为 Markdown”直接下载，也可以选择“预览与编辑”，删去敏感文字、修改文件名，再复制或下载。编辑只作用于本地副本，不会修改原对话。

• 保留短句、重复提问、常见标题、列表、表格、链接和代码块。网页提供原始公式时，可保留 TeX。
• 支持中文文件名、简体中文和英文界面，以及浅色和深色主题。
• 转换在 Chrome 本地进行。扩展无需单独注册或提供 API 密钥，不上传对话，不收集分析数据。

请打开 ChatGPT 对话，等待回复结束。扩展只能读取仍在页面中的消息，长对话可能缺少已卸载的历史内容。发言人标记缺失时，部分消息可能合并。图片、附件和语音不保证导出。分享前请检查文件名、正文及链接，关闭或刷新预览页前请保存修改。

这是独立的开源项目，与 Google 和 OpenAI 没有隶属关系。

## 3. Privacy practices

**Single purpose**

Export the user's currently loaded ChatGPT conversation to local Markdown on request, with optional review, editing and copying of that same export.

**Host permission justification**

The packaged content script runs only on https://chatgpt.com/* and https://chat.openai.com/* to support current and legacy ChatGPT pages. It waits for the user to click Export or Preview. It then reads the loaded messages and title to build Markdown locally. No other websites, browsing history, background crawling or server access are needed.

**Remote code** 选择 No。脚本和样式都包含在扩展 ZIP 内。测试文件、商店素材和开发脚本不随扩展分发。

**数据处理**

- 如实披露读取网页标题、用户和助手消息、代码、链接、表格和公式。按当时表单对“收集”和“处理”的定义核对 **Website content** 与 **Personal communications**。如问题专指传出设备或向第三方提供数据，本版本不向外部服务器传输。不要因为“本地处理”而跳过披露。
- 扩展不读取剪贴板，仅在用户主动复制时写入。文件、系统剪贴板历史及其同步副本由用户管理。预览页没有跨会话的草稿库。
- 不出售用户数据，不投放广告，不用于授信或与导出无关的用途。请本人逐条核对后台的 Limited Use 等声明后确认。
- 隐私政策使用已公开且与上传版本一致的 GitHub 页面。合并后建议使用 https://github.com/ChenLeidkzx/ai-chat-to-markdown/blob/main/PRIVACY.md 。提交前用退出登录的窗口检查正文。如果尚未合并，请使用候选提交的固定链接。
- 官方依据见[仅在本地处理的数据也要披露](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq)、[Limited Use](https://developer.chrome.com/docs/webstore/program-policies/limited-use) 和[隐私字段说明](https://developer.chrome.com/docs/webstore/cws-dashboard-privacy)。

### Data handling explanation

On Export or Preview, the extension processes the active tab identifier, page title and loaded conversation content, including messages, code, tables and links. Conversion and optional editing happen locally. The extension does not transmit the conversation to the developer or third parties. It writes to the system clipboard only on Copy and never reads it. Preview edits are discarded on refresh or close. Downloaded files and clipboard history remain under user control.

## 4. Test instructions

The extension does not require a separate login, API key or paid plan. Access to ChatGPT is subject to the website's own sign-in requirements. Use a non-sensitive test conversation.

1. Open https://chatgpt.com/ and start a conversation. Ask for a short packing list with a two-column table and a fenced code block. Wait until the response finishes. Refresh the tab if it was already open at installation.
2. Open the toolbar popup and click Export to Markdown. Inspect the downloaded .md file. Check that the question, answer, table and code are present.
3. Open the popup again and select Preview and edit. Change the filename, remove one line and download the edited file. The source conversation should stay unchanged.
4. Click Copy Markdown to copy the edited text. If clipboard access is blocked, the editor selects the text for manual copying.
5. No extension account, credentials or external processing server is needed.

不要提交个人 Google 或 ChatGPT 密码、Cookie、验证码和真实对话。若审核方要求额外测试条件，使用[测试说明页](https://developer.chrome.com/docs/webstore/cws-dashboard-test-instructions)提供获授权的专用测试方式。

## 5. Distribution 与发布

建议免费、Public，在可支持的地区发布。已有固定测试者时，可以先选择 Unlisted，持链接的用户即可安装。详情见[分发选项](https://developer.chrome.com/docs/webstore/cws-dashboard-distribution)。

正式送审前，用解压后的同一 ZIP 在真实 ChatGPT 页面完成[验收清单](RELEASING.md)。选择 Submit for review，建议取消审核通过后立即发布的选项。审核通过后，在 **30 天内**手动发布，过期需重新送审。审核一般数日，也可能数周，超过三周可联系开发者支持。参见[发布流程](https://developer.chrome.com/docs/webstore/publish)和[审核说明](https://developer.chrome.com/docs/webstore/review-process)。

发布后保存商店 ID 和链接，从商店重新安装验证一次，再更新 README。后续使用同一条目和递增的版本号上传修复。
