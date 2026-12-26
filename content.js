// Read the loaded conversation only on a popup request. Never modify the source DOM.
const ROLE = "[data-message-author-role]";
const TURN = "article, [data-testid^='conversation-turn-'], [data-turn='user'], [data-turn='assistant']";
const EXCLUDE = [
  "button", "nav", "form", "input", "textarea", "select", "aside", "header", "footer",
  "script", "style", "noscript", "template", "svg", "dialog", "iframe",
  "[contenteditable]:not([contenteditable='false'])", "#prompt-textarea",
  "[role='textbox']", "[role='navigation']", "[role='toolbar']", "[role='button']",
  "[role='status']", "[data-testid='composer']", "[data-testid='conversation-turn-actions']",
  ".hidden", "[hidden]", "[inert]", "[aria-hidden='true']", ".sr-only"
].join(", ");

function literal(node) {
  if (node.tagName === "BR") return "\n";
  return Array.from(node.childNodes, child => {
    if (child.nodeType === Node.TEXT_NODE) return child.data;
    if (child.nodeType !== Node.ELEMENT_NODE || child.matches(EXCLUDE)) return "";
    return literal(child);
  }).join("");
}

// Code is literal. Do not run prose cleanup or UI text filters on its contents.
function codeMarkdown(node, block) {
  const code = block ? node.querySelector("code") || node : node;
  if (code.closest(EXCLUDE)) return "";
  const value = literal(code);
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
    .filter(row => !row.closest(EXCLUDE))
    .map(row => Array.from(row.cells, cell => {
      if (cell.matches(EXCLUDE)) return "";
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
    if (item.tagName !== "LI" || item.matches(EXCLUDE)) continue;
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

const BLOCK = "div, section, article, p, h1, h2, h3, h4, h5, h6, pre, table, ul, ol, blockquote, hr, figure";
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
      inline += escapeText(child.data);
    } else if (child.nodeType === Node.ELEMENT_NODE && !child.matches(EXCLUDE)) {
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
      !root.querySelector(ROLE + ", [data-turn], [data-testid^='conversation-turn-']")) return [];
  // Walk in DOM order. A role owns its entire subtree. Unlabelled wrappers
  // containing turns are skipped, but unrelated siblings are still visited.
  function visit(node) {
    if (node.matches(EXCLUDE)) return;
    const role = node.getAttribute("data-message-author-role");
    const turnRole = node.getAttribute("data-turn");
    if (role || (node.matches(TURN) && !node.querySelector(ROLE + ", " + TURN))) {
      const text = render(node);
      if (text.trim()) turns.push({ role: role || turnRole || "unknown", text });
      return;
    }
    for (const child of node.children) visit(child);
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
  if (msg?.action !== "export") return;
  const messages = extractChatGPT();
  if (!messages.length) {
    sendResponse({ ok: false, error: "No conversation turns found. Open a chat, load the messages and try again." });
    return;
  }
  download(fileName(document.title), toMarkdown(messages, document.title));
  sendResponse({ ok: true, count: messages.length, unlabelled: messages.some(m => m.role === "unknown") });
});
