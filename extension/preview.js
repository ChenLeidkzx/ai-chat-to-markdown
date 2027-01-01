const message = (key, args) => chrome.i18n.getMessage(key, args);
document.documentElement.lang = chrome.i18n.getUILanguage();
for (const node of document.querySelectorAll("[data-i18n]")) {
  node.textContent = message(node.dataset.i18n);
}

const nameField = document.getElementById("filename");
const editor = document.getElementById("markdown");
const save = document.getElementById("save");
const copy = document.getElementById("copy");
const stats = document.getElementById("stats");
const feedback = document.getElementById("status");

function refresh() {
  feedback.textContent = "";
  save.disabled = copy.disabled = !editor.value.trim();
  stats.textContent = message("lines", [String(editor.value.split("\n").length)]);
}

async function load() {
  // Reloading an old preview must never read a new chat in the original tab.
  if (location.hash !== "#open") {
    feedback.textContent = message("expired");
    return;
  }
  history.replaceState(null, "", location.pathname);
  feedback.textContent = message("working");
  try {
    const { openerTabId } = await chrome.tabs.getCurrent();
    const result = await chrome.tabs.sendMessage(openerTabId, { action: "preview" });
    if (!result?.ok) {
      feedback.textContent = result?.streaming ? message("streaming") : message("empty");
      return;
    }
    document.getElementById("notice").hidden = !result.unlabelled;
    editor.value = result.markdown;
    nameField.value = result.filename.replace(/\.md$/i, "");
    nameField.disabled = editor.disabled = false;
    refresh();
  } catch {
    feedback.textContent = message("unavailable");
  }
}

editor.addEventListener("input", refresh);
nameField.addEventListener("input", () => { feedback.textContent = ""; });
copy.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(editor.value);
    feedback.textContent = message("copied");
  } catch {
    editor.select();
    feedback.textContent = message("manualCopy");
  }
});
save.addEventListener("click", () => {
  let stem = nameField.value.normalize("NFC").trim().replace(/\.md$/i, "")
    .replace(/[\\/:*?"<>|\u0000-\u001f\u202a-\u202e\u2066-\u2069]+/g, "-")
    .replace(/^[. ]+|[. ]+$/g, "") || "ai-chat";
  if (/^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(stem)) stem = "_" + stem;
  nameField.value = stem;
  const link = document.createElement("a");
  link.download = stem + ".md";
  link.href = URL.createObjectURL(new Blob([editor.value], { type: "text/markdown;charset=utf-8" }));
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  feedback.textContent = message("saved");
});
window.addEventListener("pagehide", () => {
  editor.value = nameField.value = stats.textContent = "";
  editor.disabled = nameField.disabled = save.disabled = copy.disabled = true;
  feedback.textContent = message("expired");
});
load();
