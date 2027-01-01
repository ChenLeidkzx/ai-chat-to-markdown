// Loaded only by the offline fixture after the packaged popup initializes.
window.addEventListener("load", async () => {
  const btn = document.querySelector("#exportBtn");
  const output = document.querySelector("#status");
  const expect = (ok, name) => {
    if (!ok) throw new Error(name);
  };
  try {
    expect(!window.requests, "opening the popup must not export");
    expect(document.querySelector("#version").textContent === "v" + fixture.version, "version");
    expect(document.documentElement.lang === fixture.locale, "language");
    for (const node of document.querySelectorAll("[data-i18n]")) {
      expect(node.textContent === fixture.messages[node.dataset.i18n].message, node.dataset.i18n);
    }
    expect(document.querySelector("img").naturalWidth > 0, "packaged icon");
    expect(getComputedStyle(btn).display === "flex", "packaged CSS");
    expect(document.body.scrollWidth <= 352, "horizontal overflow");
    document.querySelector("summary").click();
    expect(document.querySelector("details").open && !window.requests, "local privacy details");
    for (const [result, key] of [
      [{ ok: true, count: 12 }, "download"],
      [{ ok: true, unlabelled: true }, "unlabelled"],
      [{ ok: false }, "empty"],
      [{ ok: false, streaming: true }, "streaming"],
      [null, "unavailable"]
    ]) {
      window.answer = result;
      const before = window.requests;
      btn.click();
      expect(btn.disabled, "disabled while busy");
      btn.click();
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(!btn.disabled && window.requests === before + 1, "one request and retry");
      expect(output.textContent === fixture.messages[key].message.replace("$COUNT$", "12"), key);
    }
    document.body.dataset.result = "pass";
  } catch (error) {
    document.body.dataset.result = "fail";
    output.textContent = String(error);
  }
});
