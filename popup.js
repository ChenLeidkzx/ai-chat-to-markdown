document.getElementById("exportBtn").addEventListener("click", async () => {
  const status = document.getElementById("status");
  status.textContent = "Exporting…";
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.id) throw new Error("No active tab.");
    const res = await chrome.tabs.sendMessage(tab.id, { action: "export" });
    if (res && res.ok) {
      status.textContent = res.unlabelled
        ? "Download started. Some messages could not be labelled. Check the file before sharing."
        : "Download started for " + res.count + " loaded message(s).";
    } else {
      status.textContent = (res && res.error) || "Nothing to export on this page.";
    }
  } catch (e) {
    status.textContent = "Open a ChatGPT conversation and reload the tab before trying again.";
  }
});
