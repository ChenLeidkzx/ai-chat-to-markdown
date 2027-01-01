const user = body => '<div data-message-author-role="user">' + body + '</div>';
const answer = body => '<div data-message-author-role="assistant">' + body + '</div>';
const article = body => '<article data-testid="conversation-turn-1">' + body + '</article>';
const table = '<table><tr><th>项目</th><th>价格</th></tr><tr><td>铅笔</td><td>两|元</td></tr></table>';
const expectedTable = '| 项目 | 价格 |\n| --- | --- |\n| 铅笔 | 两\\|元 |';
const long = "这是一个超过二十个字的回答，用来验证消息是否被静默丢弃。";
const code = '    abc  \n\n\n    xyz';
const draft = '<div contenteditable="true"><p>secret</p></div>';
const controls = '<div data-testid="conversation-turn-actions"><button>Copy</button></div>';
const formula = '<span class="katex"><span class="katex-mathml"><math><semantics><mrow><mi>x</mi><mn>2</mn></mrow>' +
  '<annotation encoding="application/x-tex">x^2</annotation></semantics></math></span>' +
  '<span class="katex-html" aria-hidden="true">x²</span></span>';
const cases = [
  ['basic', user('你好') + answer('<p>欢迎</p><pre><code class="hljs language-js">let a = 1;</code></pre>'),
    ['You', '你好'], ['Assistant', '欢迎\n\n```js\nlet a = 1;\n```']],
  ['repeated turns', user('继续') + answer('一') + user('继续') + answer('二'),
    ['You', '继续'], ['Assistant', '一'], ['You', '继续'], ['Assistant', '二']],
  ['same words across roles', user('OK') + answer('OK'), ['You', 'OK'], ['Assistant', 'OK']],
  ['mixed labels', article('问题') + article(answer('回答')), ['Message', '问题'], ['Assistant', '回答']],
  ['article with actions', article('<p>问题</p>' + controls), ['Message', '问题']],
  ['numbered turn with actions', '<div data-testid="conversation-turn-3">回答' + controls + '</div>', ['Message', '回答']],
  ['labelled section with actions', '<section data-turn="assistant"><p>回答</p>' + controls + '</section>', ['Assistant', '回答']],
  ['hidden role inside turn', article('保留<div style="display: none">' + user('旧版本') + '</div>'), ['Message', '保留']],
  ['unknown author', '<div data-message-author-role="tool">result</div>', ['Message', 'result']],
  ['multiple bodies', answer('<div class="markdown">一</div><div class="markdown">二</div>'), ['Assistant', '一\n\n二']],
  ['table', answer(table), ['Assistant', expectedTable]],
  ['unlabelled table', table, ['Message', expectedTable]],
  ['format', answer('<h2>标题</h2><p>正文<br>换行<a href="https://example.com/">链接</a></p><ul><li>一</li><li>二</li></ul>'),
    ['Assistant', '## 标题\n\n正文  \n换行[链接](https://example.com/)\n\n- 一\n- 二']],
  ['short fallback', '<div>继续</div><p>' + long + '</p>', ['Message', '继续\n\n' + long]],
  ['short article', '<article>好</article><article>行</article>', ['Message', '好'], ['Message', '行']],
  ['legitimate labels', user('+1') + answer('分享') + user('记忆已更新'), ['You', '+1'], ['Assistant', '分享'], ['You', '记忆已更新']],
  ['code whitespace', answer('<pre><code>' + code + '</code></pre>'), ['Assistant', '```\n' + code + '\n```']],
  ['fallback code', '<pre><code>' + code + '</code></pre>', ['Message', '```\n' + code + '\n```']],
  ['highlighted lines', answer('<pre><code class="language-py"><span class="line">a</span><span class="line"></span><span class="line">  b</span>\n<span class="line">c</span></code></pre>'),
    ['Assistant', '```py\na\n\n  b\nc\n```']],
  ['split code', answer('<pre><code>a</code>\n<code>b</code></pre>'), ['Assistant', '```\na\nb\n```']],
  ['editor before code', answer('<pre><span style="display:none"><code>secret</code></span><code>ok</code></pre>'), ['Assistant', '```\nok\n```']],
  ['inline formula', answer('<p>平方 ' + formula + '。</p>'), ['Assistant', '平方 $x^2$。']],
  ['display formula', answer('<p>举例<span class="katex-display">' + formula + '</span>完毕</p>'), ['Assistant', '举例\n\n$$\nx^2\n$$\n\n完毕']],
  ['formula fallback', answer('<span class="katex">y</span>'), ['Assistant', 'y']],
  ['hidden formula branch', answer('<div style="display:none">' + formula + '</div>ok'), ['Assistant', 'ok']],
  ['formula editor', answer('<span class="katex"><span contenteditable="true"><annotation encoding="application/x-tex">draft</annotation></span>y</span>'), ['Assistant', 'y']],
  ['multiline prompt', user('<div class="whitespace-pre-wrap">一\n二\n三\n\n四</div>'), ['You', '一  \n二  \n三\n\n四']],
  ['nested fences', answer('<pre><code class="language-md">```js\n1\n```</code></pre>'),
    ['Assistant', '````md\n```js\n1\n```\n````']],
  ['draft', '<p>' + long + '</p>' + draft, ['Message', long]],
  ['controls only', '<div><button>' + long + '</button></div>'],
  ['empty', ''],
  ['400 loaded turns', (user('继续') + answer('OK')).repeat(200),
    ...Array.from({ length: 200 }, () => [['You', '继续'], ['Assistant', 'OK']]).flat()],
  ['modal overlays', '<div role="dialog"><p>secret</p></div><p>answer</p><div role="menu">settings</div>', ['Message', 'answer']],
  ['stylesheet-hidden branch', '<style>.old-answer{display:none}</style><div class="old-answer">' + answer('old') + '</div>' + answer('current'), ['Assistant', 'current']],
  ['display contents', '<div style="display:contents">' + user('question') + '</div>', ['You', 'question']],
  ['speaker headings', '<h5>你说：</h5><div>OK</div><h6>ChatGPT said:</h6><p>好</p>', ['Message', 'OK\n\n好']],
  ['page chrome', '<header>Share</header><p>ok</p><footer>disclaimer</footer>', ['Message', 'ok']],
  ['hidden branch', '<div class="hidden">' + answer('gone') + '</div>' + user('here'), ['You', 'here']],
  ['hidden variants', '<div style="display:none">' + answer('gone') + '</div>' + user('here<span style="visibility:hidden">gone</span>'), ['You', 'here']],
  ['ordered list zero', answer('<ol start="0"><li>A</li><li>B</li></ol>'), ['Assistant', '0. A\n1. B']],
  ['editor only', draft + '<div role="textbox">secret</div>'],
  ['editor with role', '<form>' + user('secret') + '</form>' + answer('public'), ['Assistant', 'public']],
  ['nested exclusions', answer('<p>ok<button>copy</button></p>' + draft + '<pre><code>x<button>copy</button></code></pre>'),
    ['Assistant', 'ok\n\n```\nx\n```']],
  ['section labels', '<section data-turn="user"><h5 class="sr-only">You said:</h5>hello</section>', ['You', 'hello']],
  ['rich inline', answer('<p><span>Hello </span><strong>world</strong> <code>a`b</code></p>'), ['Assistant', 'Hello **world** ``a`b``']],
  ['quote and list', answer('<blockquote><p>Hello</p></blockquote><ol start="3"><li>one</li><li>two</li></ol>'),
    ['Assistant', '> Hello\n\n3. one\n4. two']],
  ['hidden and controls', '<nav>nav</nav><div hidden>gone</div><div>ok<span role="status">Memory updated</span></div>', ['Message', 'ok']],
  ['irrelevant link scheme', answer('<a href="data:text/plain,x">label</a>'), ['Assistant', 'label']],
  ['plain text metacharacters', user('&lt;img&gt; [link](text)'), ['You', '&lt;img> \\[link\\](text)']],
  ['nested wrappers', article(article(user('hello'))) + article(answer('world')), ['You', 'hello'], ['Assistant', 'world']]
];

const results = document.getElementById("results");
let failures = 0;
for (const [name, html, ...messages] of cases) {
  try {
    document.querySelector("main").innerHTML = html;
    const downloads = [];
    download = (filename, text) => downloads.push({ filename, text });
    let response;
    onExport({ action: "export" }, {}, res => { response = res; });
    const expected = "# 旅行计划\n\n" + messages.map(([role, text]) => "## " + role + "\n\n" + text + "\n\n---\n\n").join("");
    if (!messages.length) {
      if (response?.ok !== false || downloads.length) throw new Error("Unexpected download");
    } else if (!response?.ok || response.count !== messages.length ||
        response.unlabelled !== messages.some(([role]) => role === "Message") ||
        downloads.length !== 1 || downloads[0].filename !== "旅行计划.md" || downloads[0].text !== expected) {
      throw new Error(JSON.stringify({ expected, downloads, response }));
    }
    const before = downloads.length;
    onExport({ action: "preview" }, {}, res => { response = res; });
    if (downloads.length !== before || response?.ok !== Boolean(messages.length) ||
        (messages.length && (response.markdown !== expected || response.filename !== "旅行计划.md"))) {
      throw new Error("Preview differs from the direct download or caused an extra download");
    }
    results.textContent += "PASS " + name + "\n";
  } catch (error) {
    failures++;
    results.textContent += "FAIL " + name + " " + error + "\n";
  }
}
document.querySelector("main").replaceChildren();
results.textContent += (cases.length - failures) + "/" + cases.length + " passed";
document.body.dataset.result = failures ? "fail" : "pass";
