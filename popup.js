const button = document.getElementById("exportBtn");
const feedback = document.getElementById("status");
const message = (key, args) => chrome.i18n.getMessage(key, args);

document.documentElement.lang = chrome.i18n.getUILanguage();
document.getElementById("version").textContent = "v" + chrome.runtime.getManifest().version;
for (const node of document.querySelectorAll("[data-i18n]")) {
  node.textContent = message(node.dataset.i18n);
}

button.addEventListener("click", async () => {
  button.disabled = true;
  feedback.classList.remove("error");
  feedback.textContent = message("working");
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.id == null) throw new Error("No active tab");
    const result = await chrome.tabs.sendMessage(tab.id, { action: "export" });
    if (!result?.ok) {
      feedback.classList.add("error");
      feedback.textContent = message("empty");
    } else {
      feedback.textContent = result.unlabelled
        ? message("unlabelled")
        : message("download", [String(result.count)]);
    }
  } catch {
    feedback.classList.add("error");
    feedback.textContent = message("unavailable");
  } finally {
    button.disabled = false;
  }
});
