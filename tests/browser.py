"""Check a locally built ZIP in headless Chrome using only synthetic fixtures."""
import json
from pathlib import Path
import os
import shutil
import subprocess
import tempfile
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
CHROME = os.environ.get("CHROME") or shutil.which("google-chrome") or (
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
)


def run(directory, page):
    command = [CHROME, "--headless", "--disable-extensions", "--disable-background-networking",
               "--no-first-run", "--disable-sync", f"--user-data-dir={directory / 'profile'}",
               "--window-size=352,520", "--virtual-time-budget=2000", "--dump-dom", page.as_uri()]
    result = subprocess.run(command, capture_output=True, text=True, timeout=50)
    if result.returncode or 'data-result="pass"' not in result.stdout:
        raise RuntimeError(result.stdout + result.stderr[-1600:])
    count = result.stdout.count("PASS ")
    print(f"PASS {page.name}" + (f" ({count} cases)" if count else ""))


def check(directory):
    version = json.loads((ROOT / "extension/manifest.json").read_text())["version"]
    app = directory / "app"
    with ZipFile(ROOT / "dist" / f"ai-chat-to-markdown-v{version}.zip") as archive:
        archive.extractall(app)
    shutil.copytree(ROOT / "tests", app / "tests")
    run(directory, app / "tests" / "export.html")
    popup = (app / "popup.html").read_text()
    for lang in ("en", "zh_CN"):
        messages = json.loads((app / "_locales" / lang / "messages.json").read_text())
        data = {"version": version, "locale": lang.replace("_", "-"), "messages": messages}
        mock = '<script>const fixture = ' + json.dumps(data) + """
        window.requests = 0;
        window.chrome = {
          i18n: {
            getUILanguage: () => fixture.locale,
            getMessage: (k, args) => fixture.messages[k].message.replace("$COUNT$", args?.[0])
          },
          runtime: { getManifest: () => ({version: fixture.version}) },
          tabs: {
            query: async () => [{id: 8}],
            sendMessage: async (id, msg) => {
              window.requests++;
              if (id !== 8 || msg.action !== "export" || !window.answer) throw new Error();
              return window.answer;
            }
          }
        };
        </script>"""
        page = app / f"popup-{lang}.html"
        page.write_text(popup.replace("<head>", "<head>" + mock)
                        .replace("</body>", '<script src="tests/popup.js"></script></body>'))
        run(directory, page)


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as temp:
        check(Path(temp))
