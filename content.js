// Read the loaded conversation only on a popup request. Never modify the source DOM.
const ROLE = "[data-message-author-role]";
const TURN = "article, [data-turn='user'], [data-turn='assistant']";
const EXCLUDE = [
  "button", "nav", "form", "input", "textarea", "select", "aside", "header", "footer",
  "script", "style", "noscript", "template", "svg", "dialog", "iframe",
  "[role='dialog']", "[role='alertdialog']", "[role='menu']", "[aria-modal='true']",
  "[contenteditable]:not([contenteditable='false'])", "#prompt-textarea",
  "[role='textbox']", "[role='navigation']", "[role='toolbar']", "[role='button']",
  "[role='status']", "[data-testid='composer']", "[data-testid='conversation-turn-actions']",
  ".hidden", "[hidden]", "[inert]", "[aria-hidden='true']", ".sr-only"
].join(", ");

function excluded(node) {
  if (node.matches(EXCLUDE)) return true;
  const style = getComputedStyle(node);
  return style.display === "none" || style.visibility === "hidden" ||
    style.contentVisibility === "hidden";
}

// A nested code or math source may itself be inside an excluded editor.
function excludedWithin(node, container) {
  for (let current = node; current !== container; current = current.parentElement) {
    if (excluded(current)) return true;
  }
  return false;
}

function literal(node) {
  if (node.tagName === "BR") return "\n";
  let text = "";
  let previousLine = false;
  for (const child of node.childNodes) {
    if (child.nodeType === Node.TEXT_NODE) {
      text += child.data;
      previousLine = false;
    } else if (child.nodeType === Node.ELEMENT_NODE && !excluded(child)) {
      // Some highlighters represent lines as siblings without newline text.
      const line = child.matches("div, span.line, .cm-line");
      if (line && previousLine) text += "\n";
      text += literal(child);
      previousLine = line;
    }
  }
  return text;
}

// Code is literal. Do not run prose cleanup or UI text filters on its contents.
function codeMarkdown(node, block) {
  const parts = block ? Array.from(node.querySelectorAll("code"))
    .filter(part => !excludedWithin(part, node)) : [];
  const code = parts[0] || node;
  const value = parts.length > 1 ? literal(node) : literal(code);
  if (!value) return "";
  const runs = value.match(/`+/g) || [];
  const length = runs.reduce((n, run) => Math.max(n, run.length + 1), block ? 3 : 1);
  const fence = "`".repeat(length);
  if (!block) {
    const pad = /^`|`$|^ .* $/.test(value) ? " " : "";
    return fence + pad + value + pad + fence;
  }
  const language = (code.className + " " + node.className)
    .match(/(?:^|\s)language-([\w+#.-]+)/)?.[1] || "";
  return fence + language + "\n" + value + (value.endsWith("\n") ? "" : "\n") + fence;
}

function tableMarkdown(table) {
  const rows = Array.from(table.rows)
    .filter(row => !excludedWithin(row, table))
    .map(row => Array.from(row.cells, cell => {
      if (excluded(cell)) return "";
      return childrenMarkdown(cell).trim().replace(/\|/g, "\\|").replace(/\n+/g, "<br>");
    })).filter(row => row.length);
  if (!rows.length) return "";
  const width = Math.max(...rows.map(row => row.length));
  rows.splice(1, 0, Array(width).fill("---"));
  return rows.map(row => {
    while (row.length < width) row.push("");
    return "| " + row.join(" | ") + " |";
  }).join("\n");
}

function listMarkdown(node) {
  let number = node.start;
  const items = [];
  for (const item of node.children) {
    if (item.tagName !== "LI" || excluded(item)) continue;
    if (item.hasAttribute("value")) number = item.value;
    const marker = node.tagName === "OL" ? number++ + ". " : "- ";
    const body = childrenMarkdown(item).trim();
    if (body) items.push(marker + body.replace(/\n/g, "\n" + " ".repeat(marker.length)));
  }
  return items.join("\n");
}

function linkMarkdown(node, label) {
  if (!node.hasAttribute("href") || !["https:", "http:", "mailto:"].includes(node.protocol)) {
    return label;
  }
  const url = node.href.replace(/\(/g, "%28").replace(/\)/g, "%29");
  return "[" + label + "](" + url + ")";
}

const BLOCK = "div, section, article, p, h1, h2, h3, h4, h5, h6, pre, table, ul, ol, blockquote, hr, figure, .katex-display";
function escapeText(text) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/([\\`*\[\]])/g, "\\$1");
}

function childrenMarkdown(parent) {
  // Keep whitespace inside each rendered block intact, including nested fences.
  const blocks = [];
  let inline = "";
  function flush() {
    if (!inline) return;
    const value = parent.matches(BLOCK) || parent.tagName === "MAIN" ? inline.trim() : inline;
    if (value) blocks.push(value);
    inline = "";
  }
  for (const child of parent.childNodes) {
    if (child.nodeType === Node.TEXT_NODE) {
      const text = escapeText(child.data);
      const preserveLines = parent.matches(".whitespace-pre-wrap, .whitespace-pre-line") ||
        ["pre-wrap", "pre-line"].includes(parent.style?.whiteSpace);
      inline += preserveLines ? text.replace(/([^\n])\n(?=[^\n])/g, "$1  \n") : text;
    } else if (child.nodeType === Node.ELEMENT_NODE && !excluded(child)) {
      const text = render(child);
      if (!text) continue;
      if (child.matches(BLOCK)) {
        flush();
        blocks.push(text);
      } else {
        inline += text;
      }
    }
  }
  flush();
  return blocks.join("\n\n");
}

function render(node) {
  // KaTeX includes both a visual representation and an accessible MathML
  // tree. Keep the original TeX once when the renderer supplies it.
  if (node.matches(".katex, .katex-display")) {
    const source = node.querySelector("annotation[encoding='application/x-tex']");
    // Browsers hide the annotation itself. Still check the surrounding tree.
    if (source && !source.matches(EXCLUDE) && !excludedWithin(source.parentElement, node)) {
      const tex = literal(source).trim();
      if (tex) return node.matches(".katex-display") ? "$$\n" + tex + "\n$$" : "$" + tex + "$";
    }
  }
  switch (node.tagName) {
    case "BR": return "  \n";
    case "HR": return "---";
    case "PRE": return codeMarkdown(node, true);
    case "CODE": return codeMarkdown(node, false);
    case "TABLE": return tableMarkdown(node);
    case "UL": case "OL": return listMarkdown(node);
  }
  const text = childrenMarkdown(node);
  if (!text) return "";
  // Only suppress speaker headings outside message bodies.
  if (/^H[1-6]$/.test(node.tagName) && !node.closest(ROLE + ", .markdown") &&
      /^(你说|ChatGPT 说|You said|ChatGPT said)[:：]$/.test(text)) return "";
  if (/^H[1-6]$/.test(node.tagName)) return "#".repeat(Number(node.tagName[1])) + " " + text;
  switch (node.tagName) {
    case "STRONG": case "B": return "**" + text + "**";
    case "EM": case "I": return "*" + text + "*";
    case "DEL": case "S": return "~~" + text + "~~";
    case "A": return linkMarkdown(node, text);
    case "BLOCKQUOTE": return text.replace(/^/gm, "> ");
    default: return text;
  }
}

function extractChatGPT() {
  const main = document.querySelector("main");
  const root = main || document.body;
  if (!root || root.closest(EXCLUDE)) return [];
  const turns = [];
  // Do not treat account pages or the home screen as unlabelled transcripts.
  const chatPath = /\/(?:c|share)\/[^/]+/.test(location.pathname);
  if (location.protocol === "https:" && !chatPath &&
      !root.querySelector(ROLE + ", [data-turn='user'], [data-turn='assistant']") &&
      !Array.from(root.querySelectorAll("[data-testid^='conversation-turn-']"))
        .some(node => /^conversation-turn-\d+$/.test(node.dataset.testid))) return [];
  // Only an actual nested message can supersede a wrapper. In particular,
  // "conversation-turn-actions" is a control rather than another turn.
  function visit(node) {
    if (excluded(node)) return;
    const role = node.getAttribute("data-message-author-role");
    const turnRole = node.getAttribute("data-turn");
    if (!role && !(turnRole && !node.querySelector(ROLE))) {
      const before = turns.length;
      for (const child of node.children) visit(child);
      if (before !== turns.length) return;
    }
    if (!role && !node.matches(TURN) && !/^conversation-turn-\d+$/.test(node.dataset?.testid)) return;
    const text = render(node);
    const author = role || turnRole;
    if (text.trim()) turns.push({ role: ["user", "assistant"].includes(author) ? author : "unknown", text });
  }
  visit(root);
  if (turns.length || !main || main.querySelector(ROLE + ", " + TURN)) return turns;

  // On unlabelled pages, never guess the author or count individual messages.
  if (!main.querySelector("div, p, pre, table, li, blockquote, .markdown")) return [];
  const text = childrenMarkdown(main);
  return text.trim() ? [{ role: "unknown", text }] : [];
}

function toMarkdown(messages, title) {
  let md = "# " + escapeText(title || "AI Chat Export") + "\n\n";
  for (const {role, text} of messages) {
    const label = role === "user" ? "You" : role === "assistant" ? "Assistant" : "Message";
    md += "## " + label + "\n\n" + text + "\n\n---\n\n";
  }
  return md;
}

function fileName(title) {
  const slug = title.normalize("NFC").toLowerCase()
    .replace(/[^\p{L}\p{N}\p{M}_-]+/gu, "-").replace(/^-+|-+$/g, "");
  const stem = Array.from(slug).slice(0, 60).join("") || "ai-chat";
  return (/^(con|prn|aux|nul|com\d|lpt\d)$/i.test(stem) ? "_" : "") + stem + ".md";
}

function download(filename, text) {
  const blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.action !== "export" && msg?.action !== "preview") return;
  const generating = document.querySelectorAll("[data-testid='stop-button'], .result-streaming");
  if (Array.from(generating).some(el => el.checkVisibility?.({ visibilityProperty: true }) ?? !excluded(el))) {
    sendResponse({ ok: false, streaming: true });
    return;
  }
  const messages = extractChatGPT();
  if (!messages.length) {
    sendResponse({ ok: false });
    return;
  }
  const filename = fileName(document.title);
  const markdown = toMarkdown(messages, document.title);
  const result = { ok: true, count: messages.length, unlabelled: messages.some(m => m.role === "unknown") };
  if (msg.action === "preview") {
    sendResponse({ ...result, filename, markdown });
  } else {
    download(filename, markdown);
    sendResponse(result);
  }
});
