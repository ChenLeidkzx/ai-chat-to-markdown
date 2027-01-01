// Install the built ZIP with Chrome or Chrome for Testing. Only synthetic pages are used.
import assert from "node:assert/strict";
import { spawn, execFileSync } from "node:child_process";
import { once } from "node:events";
import { mkdtempSync, readFileSync, readdirSync, rmSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const executable = process.env.CHROME_FOR_TESTING || process.env.CHROME;
assert(executable, "Set CHROME_FOR_TESTING or CHROME to the browser executable");
const { version } = JSON.parse(readFileSync("extension/manifest.json"));
const locale = process.env.TEST_LOCALE || "en-US";
const capture = process.env.CAPTURE_DIR;
const directory = mkdtempSync(join(tmpdir(), "markdown-test-"));
const downloads = join(directory, "downloads");
const app = join(directory, "app");
mkdirSync(downloads);
execFileSync("unzip", ["-q", "dist/ai-chat-to-markdown-v" + version + ".zip", "-d", app]);

// Private pipe in a disposable profile. No DevTools network port or real account.
const browser = spawn(executable, [
  "--lang=" + locale, "--accept-lang=" + locale, "--headless", "--disable-gpu", "--no-first-run", "--disable-sync",
  "--disable-background-networking", "--host-resolver-rules=MAP * ~NOTFOUND",
  "--remote-debugging-pipe", "--enable-unsafe-extension-debugging",
  "--user-data-dir=" + join(directory, "profile"),
  ...(process.platform === "darwin" ? ["-AppleLanguages", "(" + locale + ")"] : ["about:blank"])
], { stdio: ["ignore", "ignore", "inherit", "pipe", "pipe"] });
const exited = once(browser, "exit");
const pending = new Map();
let sequence = 0;
function send(method, params = {}, sessionId) {
  const id = ++sequence;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Timed out: " + method)), 12000);
    pending.set(id, response => {
      clearTimeout(timer);
      if (response.error) reject(new Error(method + ": " + response.error.message));
      else resolve(response.result);
    });
    browser.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + "\0");
  });
}
let buffer = "";
let html = "";
browser.stdio[4].setEncoding("utf8").on("data", chunk => {
  const messages = (buffer + chunk).split("\0");
  buffer = messages.pop();
  for (const source of messages) {
    const event = JSON.parse(source);
    if (event.method === "Fetch.requestPaused") {
      const doc = event.params.resourceType === "Document";
      send("Fetch.fulfillRequest", {
        requestId: event.params.requestId, responseCode: doc ? 200 : 204,
        responseHeaders: [{ name: "Content-Type", value: "text/html; charset=utf-8" }],
        body: Buffer.from(doc ? html : "").toString("base64")
      }, event.sessionId);
    }
    pending.get(event.id)?.(event);
    pending.delete(event.id);
  }
});

async function waitFor(label, check) {
  for (let n = 0; n < 80; n++) {
    const value = await check();
    if (value) return value;
    await delay(100);
  }
  throw new Error("Not found: " + label);
}
async function attach(targetId) {
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  return (method, params) => send(method, params, sessionId);
}
async function evaluate(page, expression) {
  const { result, exceptionDetails } = await page("Runtime.evaluate", {
    expression, returnByValue: true, awaitPromise: true, userGesture: true
  });
  if (exceptionDetails) throw new Error(exceptionDetails.exception?.description || exceptionDetails.text);
  return result.value;
}

async function run() {
  console.log((await send("Browser.getVersion")).product);
  const { id } = await send("Extensions.loadUnpacked", { path: app });
  const installed = (await send("Extensions.getExtensions")).extensions.find(ext => ext.id === id);
  assert.equal(installed.version, version);
  assert(installed.enabled);
  console.log("PASS installed extension " + version);
  await send("Browser.setDownloadBehavior", { behavior: "allow", downloadPath: downloads });
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const tab = await attach(targetId);
  await tab("Fetch.enable", { patterns: [{ urlPattern: "https://*/*" }] });
  const chinese = locale.startsWith("zh");
  const title = capture && !chinese ? "Weekend ride" : "周末骑行";
  const prompt = chinese ? "周末沿河骑行两小时，出发前要准备什么？" : "What should I pack for a two-hour ride along the river?";
  const items = chinese
    ? ["带上头盔和装满水的水壶", "检查胎压、车灯和刹车", "准备备用内胎和便携打气筒"]
    : ["Pack a helmet and a full water bottle", "Check tires, lights and brakes", "Bring a spare tube and a mini pump"];
  const sample = '<div data-message-author-role="user">' + prompt + '</div>' +
    '<div data-message-author-role="assistant"><h3>' + (chinese ? "出发清单" : "Before you leave") +
    '</h3><ul><li>' + items.join("</li><li>") + '</li></ul><p>' +
    (chinese ? "建议路线" : "Suggested route") + '</p><pre><code class="language-text">' +
    (chinese ? "码头 → 滨河公园 → 老桥 → 码头" : "Marina → Riverside Park → Old Bridge → Marina") +
    '</code></pre></div>';
  const repeated = '<div data-message-author-role="user">继续</div>' +
    '<div data-message-author-role="assistant"><p>先检查刹车。</p></div>' +
    '<div data-message-author-role="user">继续</div>' +
    '<div data-message-author-role="assistant"><h3>准备清单</h3><ul><li>头盔</li><li>水壶</li></ul></div>';
  html = '<!doctype html><title>' + title + '</title><main>' + (capture ? sample : repeated) +
    '<div contenteditable="true">UNSENT-DRAFT</div></main>';
  const url = "https://chatgpt.com/c/local-fixture";
  await tab("Page.navigate", { url });
  await waitFor("fixture", async () => await evaluate(tab, 'document.readyState === "complete" && document.title') === title);
  const original = await evaluate(tab, 'document.querySelector("main").textContent');
  // Chrome distinguishes a page target from the browser tab that owns it.
  const owner = await waitFor("tab target", async () =>
    (await send("Target.getTargets", { filter: [{ type: "tab" }] })).targetInfos.find(t => t.url === url));
  await send("Extensions.triggerAction", { id, targetId: owner.targetId });
  const popupInfo = await waitFor("action popup", async () =>
    (await send("Target.getTargets")).targetInfos.find(t => t.url === "chrome-extension://" + id + "/popup.html"));
  const popup = await attach(popupInfo.targetId);
  await waitFor("popup", () => evaluate(popup, 'document.querySelector("#version")?.textContent'));
  assert.equal(await evaluate(popup, '(async()=> (await chrome.tabs.query({active:true,currentWindow:true}))[0].id)()') > 0, true);
  assert.deepEqual(readdirSync(downloads), []);
  await evaluate(tab, 'document.querySelector("main").hidden = true');
  await evaluate(popup, 'document.querySelector("#exportBtn").click()');
  await waitFor("empty warning", () => evaluate(popup,
    'document.querySelector("#status").textContent === chrome.i18n.getMessage("empty")'));
  assert.deepEqual(readdirSync(downloads), []);
  await evaluate(tab, 'document.querySelector("main").hidden = false');
  await evaluate(tab, 'document.body.insertAdjacentHTML("beforeend", "<button data-testid=stop-button>Stop</button>")');
  await evaluate(popup, 'document.querySelector("#exportBtn").click()');
  await waitFor("streaming warning", () => evaluate(popup,
    'document.querySelector("#status").textContent === chrome.i18n.getMessage("streaming")'));
  assert.deepEqual(readdirSync(downloads), []);
  await evaluate(tab, 'document.querySelector("[data-testid=stop-button]").remove()');
  console.log("PASS no incomplete download during generation");
  await evaluate(popup, 'document.querySelector("#exportBtn").click()');
  const status = await waitFor("export response", () => evaluate(popup,
    '!document.querySelector("#exportBtn").disabled && document.querySelector("#status").textContent'));
  console.log(status);
  const name = await waitFor("Markdown download", () => readdirSync(downloads).find(s => s.endsWith(".md")));
  assert.equal(name.normalize("NFC"), (capture && !chinese ? "weekend-ride" : "周末骑行") + ".md");
  const text = readFileSync(join(downloads, name), "utf8");
  if (capture) {
    assert(text.includes(prompt) && items.every(item => text.includes("- " + item)));
    assert(!text.includes("UNSENT-DRAFT"));
  } else {
    assert.equal(text, "# 周末骑行\n\n## You\n\n继续\n\n---\n\n## Assistant\n\n先检查刹车。\n\n---\n\n## You\n\n继续\n\n---\n\n## Assistant\n\n### 准备清单\n\n- 头盔\n- 水壶\n\n---\n\n");
  }
  assert.deepEqual(readdirSync(downloads), [name]);
  console.log("PASS toolbar popup, tab messaging, downloaded file, filename, full text and draft exclusion");

  // Clicking preview should open a local extension tab, without downloading.
  const entry = await send("Target.getTargets");
  let action = popup;
  if (!entry.targetInfos.some(t => t.targetId === popupInfo.targetId)) {
    await send("Extensions.triggerAction", { id, targetId: owner.targetId });
    const info = await waitFor("second popup", async () =>
      (await send("Target.getTargets")).targetInfos.find(t => t.url === popupInfo.url));
    action = await attach(info.targetId);
    await waitFor("preview control", () => evaluate(action, 'document.querySelector("#version")?.textContent'));
  }
  await evaluate(action, 'document.querySelector("#previewBtn").click()').catch(error => {
    if (!/closed|detached|destroyed/i.test(error.message)) throw error;
  });
  const info = await waitFor("preview tab", async () =>
    (await send("Target.getTargets")).targetInfos.find(t => t.url.startsWith("chrome-extension://" + id + "/preview.html")));
  const view = await attach(info.targetId);
  await waitFor("loaded preview", () => evaluate(view, 'document.querySelector("#markdown")?.value'));
  assert.equal(await evaluate(view, 'document.querySelector("#markdown").value'), text);
  assert.equal(await evaluate(view, "location.href"), "chrome-extension://" + id + "/preview.html");
  assert.deepEqual(readdirSync(downloads), [name]);
  console.log("PASS local preview matches direct export");
  await view("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  assert(await evaluate(view, `document.querySelector("#filename").scrollWidth <= document.querySelector("#filename").clientWidth + 1`));
  await evaluate(view, 'document.querySelector(".name svg").dispatchEvent(new MouseEvent("click", {bubbles:true}))');
  assert.equal(await evaluate(view, "document.activeElement.id"), "filename");
  await evaluate(view, "document.activeElement.blur()");
  if (capture) {
    const language = await evaluate(view, "chrome.i18n.getUILanguage()");
    console.log("Preview language:", language);
    await evaluate(view, "document.fonts.ready.then(() => true)");
    mkdirSync(capture, { recursive: true });
    for (const theme of ["light", "dark"]) {
      await view("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: theme }] });
      const shot = await view("Page.captureScreenshot", { format: "png" });
      writeFileSync(join(capture, language + "-" + theme + ".png"), Buffer.from(shot.data, "base64"));
    }
  }
  for (const width of [320, 701]) {
    await view("Emulation.setDeviceMetricsOverride", { width, height: 740, deviceScaleFactor: 1, mobile: false });
    assert(await evaluate(view, `(() => {
      const field = document.querySelector("#filename");
      const before = field.value;
      field.value = "文件名".repeat(20);
      const fits = document.documentElement.scrollWidth <= innerWidth &&
        field.getBoundingClientRect().right <= document.querySelector(".name").getBoundingClientRect().right;
      field.value = before;
      return fits;
    })()`), "Filename or toolbar overflow at " + width);
  }
  console.log("PASS filename editing and responsive layout");
  // Test the payload without modifying the user's clipboard.
  await evaluate(view, 'navigator.clipboard.writeText = async text => { window.copied = text; }; document.querySelector("#copy").click()');
  assert.equal(await evaluate(view, "window.copied"), text);
  await evaluate(view, 'navigator.clipboard.writeText = async () => { throw new Error("denied"); }; document.querySelector("#copy").click()');
  assert.equal(await evaluate(view, 'document.querySelector("#markdown").selectionEnd'), text.length);
  console.log("PASS clipboard payload and fallback selection (clipboard stub)");
  await evaluate(view, 'document.querySelector("#filename").value = "review/edited.md"; document.querySelector("#markdown").value = "Edited"; document.querySelector("#save").click()');
  const edited = await waitFor("renamed file", () => readdirSync(downloads).find(s => s === "review-edited.md"));
  assert.equal(readFileSync(join(downloads, edited), "utf8"), "Edited");
  assert.equal(readFileSync(join(downloads, name), "utf8"), text);
  assert.equal(await evaluate(tab, 'document.querySelector("main").textContent'), original);
  await view("Page.reload");
  await waitFor("expired preview", () => evaluate(view,
    'document.querySelector("#status")?.textContent === chrome.i18n.getMessage("expired")'));
  assert.equal(await evaluate(view, 'document.querySelector("#markdown").value'), "");
  console.log("PASS renamed, edited download and expired preview");
}

try {
  await run();
} finally {
  if (browser.exitCode === null) {
    try { await send("Browser.close"); } catch { browser.kill(); }
  }
  await exited;
  rmSync(directory, { recursive: true, force: true });
}
