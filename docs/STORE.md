# Chrome Web Store listing draft / 商店文案草案

## AI Chat to Markdown

**简体中文**

将当前 ChatGPT 对话中已经加载的消息导出为 Markdown 文件。打开对话，点扩展图标，再选“导出为 Markdown”。Chrome 会按你的下载设置保存文件。

- 保留常见标题、列表、表格、引用、代码块和链接。文件名支持中文。
- 转换在浏览器本地完成。扩展无需 API 密钥，不向开发者或第三方上传对话。
- 长对话中已被网页卸载的消息可能缺失。作者标记不完整时，部分消息会合并或显示为 Message。图片、语音和附件不保证导出。
- 文件名、正文和链接可能含有个人信息，分享前请检查。

这是独立的开源扩展，与 Google 和 OpenAI 没有隶属关系。

**English**

Save the messages loaded in the current ChatGPT conversation as a Markdown file. Open a conversation, click the extension icon and choose Export to Markdown. Chrome uses your download settings.

- Keep common headings, lists, tables, quotations, code blocks and links. Filenames support Unicode.
- Conversion happens in your browser. No API key is needed. The extension does not upload conversations to the developer or third parties.
- Messages removed from the page during long chats may be missing. Unlabelled turns may be grouped or marked Message. Images, audio and attachments are not guaranteed.
- Check the filename, contents and URLs for private information before sharing.

Independent, open-source extension. Unaffiliated with Google and OpenAI.

## Reviewer notes

**Single purpose** — Save the current ChatGPT conversation as a local Markdown file on user request.

**Site access** — The content script matches only `https://chatgpt.com/*` and `https://chat.openai.com/*`. It receives a message from the popup and reads the loaded conversation and page title to create the file. There is no background crawler, storage permission, downloads permission or remotely hosted code.

**Data handling** — The extension processes page text and link destinations locally. It does not send them to an external service or retain a separate database. The user controls the downloaded file. Review the [privacy policy](../PRIVACY.md) and confirm the dashboard declarations against the submitted build.

**Test flow** — Open a test conversation, wait for its messages to load, open the popup and export. Verify the resulting Markdown and the local privacy disclosure. Follow [the release checklist](RELEASING.md) for additional cases.
