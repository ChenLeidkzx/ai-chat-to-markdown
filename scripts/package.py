"""Build a deterministic Chrome ZIP from reviewed runtime files only."""
from hashlib import sha256
import json
from pathlib import Path
import re
import struct
from zipfile import ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
LOCALES = ("en", "zh_CN")
SIZES = (16, 24, 32, 48, 128)
FILES = (
    "manifest.json", "content.js", "popup.html", "ui.css", "popup.js",
    "preview.html", "preview.js",
    *(f"icons/icon{s}.png" for s in SIZES),
    *(f"_locales/{lang}/messages.json" for lang in LOCALES),
)


def check(valid, message):
    if not valid:
        raise ValueError(message)


def validate(files):
    manifest = json.loads(files["manifest.json"])
    version = manifest["version"]
    check(manifest["manifest_version"] == 3, "Manifest V3 required")
    check(re.fullmatch(r"[0-9]+(?:\.[0-9]+){2}", version), "Expected x.y.z")
    check(f"## {version} " in (ROOT / "CHANGELOG.md").read_text(encoding="utf8"),
          "Add the current version to CHANGELOG.md")
    check(manifest["default_locale"] in LOCALES, "Default locale missing")
    check(not any(manifest.get(k) for k in (
        "permissions", "host_permissions", "optional_permissions", "optional_host_permissions"
    )), "Review additional permissions and update the privacy documentation")
    check(manifest["content_scripts"] == [{
        "matches": ["https://chatgpt.com/*", "https://chat.openai.com/*"],
        "js": ["content.js"], "run_at": "document_idle"
    }], "Review content script scope before packaging")
    check(manifest["action"]["default_popup"] == "popup.html", "Check popup path")
    for icons in (manifest["icons"], manifest["action"]["default_icon"]):
        for size, path in icons.items():
            check(path == f"icons/icon{size}.png" and path in files, f"Unexpected icon {path}")
    for size in SIZES:
        png = files[f"icons/icon{size}.png"]
        check(png.startswith(b"\x89PNG\r\n\x1a\n") and
              struct.unpack(">II", png[16:24]) == (size, size), f"Bad icon size {size}")

    keys = set(re.findall(r"__MSG_(\w+?)__", files["manifest.json"].decode()))
    for page in ("popup", "preview"):
        keys.update(re.findall(r'data-i18n="(\w+)"', files[page + ".html"].decode()))
        keys.update(re.findall(r'message\("(\w+)"', files[page + ".js"].decode()))
    for lang in LOCALES:
        catalog = json.loads(files[f"_locales/{lang}/messages.json"])
        check(set(catalog) == keys, f"{lang} missing or unused messages: {set(catalog) ^ keys}")
        check(all(item["message"].strip() for item in catalog.values()), f"Empty text in {lang}")
        check(len(catalog["description"]["message"]) <= 132, f"Description too long in {lang}")
        check("$COUNT$" in catalog["download"]["message"] and
              catalog["download"]["placeholders"]["count"]["content"] == "$1",
              f"Missing download count in {lang}")
    return version


def build():
    files = {name: (ROOT / "extension" / name).read_bytes() for name in FILES}
    for name in ("LICENSE", "PRIVACY.md"):
        files[name] = (ROOT / name).read_bytes()
    version = validate(files)
    DIST.mkdir(exist_ok=True)
    target = DIST / f"ai-chat-to-markdown-v{version}.zip"
    # Fixed metadata and stored entries give identical bytes across platforms.
    with ZipFile(target, "w") as archive:
        for name, data in files.items():
            entry = ZipInfo(name, date_time=(1980, 1, 1, 0, 0, 0))
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            archive.writestr(entry, data)
    with ZipFile(target) as archive:
        check(archive.namelist() == list(files) and archive.testzip() is None,
              "ZIP contents failed verification")
    digest = sha256(target.read_bytes()).hexdigest()
    line = f"{digest}  {target.name}\n"
    target.with_suffix(".zip.sha256").write_bytes(line.encode())
    print(line, end="")
    return target


if __name__ == "__main__":
    build()
