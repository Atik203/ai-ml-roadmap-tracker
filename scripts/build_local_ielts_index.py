#!/usr/bin/env python3
"""Build a searchable, self-contained index for a local IELTS course folder.

This script is intentionally generic and stdlib-only:
- it never uploads or copies media,
- it only writes `course-index.html` and `.m3u` playlists into the course root,
- all links are `file:///` URLs, so the generated page works offline.

Usage:
    python scripts/build_local_ielts_index.py --root "X:\\IELTS Advantage"

The hosted tracker only stores the path to this generated index via local
shortcuts; the course files themselves never leave the machine and are not
part of the public repository.
"""

from __future__ import annotations

import argparse
import html
import os
import re
import sys
from datetime import datetime
from pathlib import Path
from urllib.parse import quote

VIDEO_EXT = {".ts", ".mp4", ".m4a", ".mkv", ".webm", ".mov", ".m4v"}
DOC_EXT = {".pdf", ".docx", ".doc", ".pptx", ".ppt", ".txt"}
SUB_EXT = {".srt", ".vtt", ".ass"}
KNOWN_EXT = VIDEO_EXT | DOC_EXT | SUB_EXT

NUM_PREFIX = re.compile(r"^\s*(?:\d{1,3}[\s._-]+)+")
SPACES = re.compile(r"\s+")


def clean_title(path: Path) -> str:
    name = path.stem
    name = NUM_PREFIX.sub("", name)
    name = name.replace("_", " ").replace("  ", " ").strip(" -_")
    return SPACES.sub(" ", name) or path.stem


def natural_key(value: str):
    return [int(part) if part.isdigit() else part.lower() for part in re.split(r"(\d+)", value)]


def file_url(path: Path) -> str:
    resolved = path.resolve()
    parts = resolved.parts
    # Windows: ("X:\\", "IELTS Advantage", ...) -> file:///X:/IELTS%20Advantage/...
    encoded = []
    for part in parts:
        if part.endswith(":\\"):
            encoded.append(part[0] + ":")
        else:
            encoded.append(quote(part, safe=""))
    return "file:///" + "/".join(encoded)


def human_size(num: int) -> str:
    value = float(num)
    for unit in ("B", "KB", "MB", "GB", "TB"):
        if value < 1024 or unit == "TB":
            return f"{value:.0f} {unit}" if unit == "B" else f"{value:.1f} {unit}"
        value /= 1024
    return f"{num} B"


def collect(root: Path, include_nested_duplicate: bool = False):
    modules: dict[str, dict] = {}
    total = 0
    for dirpath, dirnames, filenames in os.walk(root):
        current = Path(dirpath)
        dirnames[:] = sorted(
            [d for d in dirnames if not d.startswith(".") and d not in {"_playlists", "__pycache__"}],
            key=natural_key,
        )
        # Some downloads contain an extracted duplicate of the whole course in a
        # child folder with the same name as the root (observed: 983 exact
        # duplicates, 110 GB total). Skip it unless explicitly requested.
        if current == root and not include_nested_duplicate:
            dirnames[:] = [d for d in dirnames if d.casefold() != root.name.casefold()]

        current = Path(dirpath)
        rel_dir = current.relative_to(root)
        parts = list(rel_dir.parts)
        if not parts:
            module_name = "(root)"
            section = ""
        else:
            module_name = parts[0]
            section = parts[1] if len(parts) > 1 else ""
        module = modules.setdefault(
            module_name,
            {"name": module_name, "sections": {}, "files": [], "bytes": 0},
        )
        for filename in sorted(filenames, key=natural_key):
            path = current / filename
            ext = path.suffix.lower()
            if ext not in KNOWN_EXT:
                continue
            try:
                size = path.stat().st_size
            except OSError:
                continue
            kind = "video" if ext in VIDEO_EXT else "doc" if ext in DOC_EXT else "subtitle"
            item = {
                "path": path,
                "rel": str(path.relative_to(root)),
                "title": clean_title(path),
                "ext": ext.lstrip(".").upper(),
                "kind": kind,
                "size": size,
                "section": section,
            }
            module["files"].append(item)
            module["bytes"] += size
            total += 1
    return modules, total


def write_playlist(path: Path, items: list[dict], title: str):
    lines = ["#EXTM3U", f"#PLAYLIST:{title}"]
    for item in items:
        lines.append(f"#EXTINF:-1,{item['title']}")
        lines.append(file_url(item["path"]))
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")


def build(root: Path, out: Path, playlist_dir: Path, include_nested_duplicate: bool = False):
    modules, total = collect(root, include_nested_duplicate)
    total_bytes = sum(m["bytes"] for m in modules.values())
    media = [f for m in modules.values() for f in m["files"] if f["kind"] == "video"]
    docs = [f for m in modules.values() for f in m["files"] if f["kind"] == "doc"]
    media.sort(key=lambda f: natural_key(f["rel"]))
    if playlist_dir.exists():
        for stale in playlist_dir.glob("*.m3u"):
            stale.unlink()
    write_playlist(playlist_dir / "all-lessons.m3u", media, "IELTS Advantage — all lessons")
    for module in modules.values():
        if not module["files"]:
            continue
        items = [f for f in module["files"] if f["kind"] == "video"]
        if items:
            safe = re.sub(r"[^A-Za-z0-9._-]+", "-", module["name"]).strip("-") or "module"
            write_playlist(playlist_dir / f"{safe}.m3u", items, module["name"])

    generated = datetime.now().strftime("%Y-%m-%d %H:%M")
    rows = []
    for module in sorted(modules.values(), key=lambda m: natural_key(m["name"])):
        if not module["files"]:
            continue
        files = sorted(module["files"], key=lambda f: natural_key(f["rel"]))
        rows.append(
            f'<section class="module" data-module="{html.escape(module["name"], quote=True)}">'
            f'<h2>{html.escape(module["name"])}'
            f'<span>{len(files)} files · {human_size(module["bytes"])}</span></h2>'
            f'<div class="rows">'
        )
        for item in files:
            url = file_url(item["path"])
            http_rel = quote(item["rel"].replace("\\", "/"), safe="/")
            kind_label = {"video": "VIDEO", "doc": "DOC", "subtitle": "SUB"}[item["kind"]]
            note = (
                '<span class="warn">TS — use VLC / default player if Chrome cannot play</span>'
                if item["ext"] == "TS"
                else ""
            )
            rows.append(
                f'<article class="row" data-search="{html.escape((item["title"] + " " + item["rel"]).lower(), quote=True)}">'
                f'<div class="meta"><span class="tag {item["kind"]}">{kind_label}</span>'
                f'<span class="ext">{item["ext"]}</span><span class="size">{human_size(item["size"])}</span></div>'
                f'<div class="body"><h3>{html.escape(item["title"])}</h3>'
                f'<p>{html.escape(item["section"] or "Course root")} · <code>{html.escape(item["rel"])}</code></p>'
                f"{note}</div>"
                f'<div class="actions"><a class="open" href="{html.escape(url, quote=True)}" data-file="{html.escape(url, quote=True)}" data-http="{html.escape(http_rel, quote=True)}" target="_blank" rel="noreferrer">Open</a>'
                f'<button type="button" data-copy="{html.escape(str(item["path"]), quote=True)}">Copy path</button></div>'
                "</article>"
            )
        rows.append("</div></section>")

    playlist_link = file_url(playlist_dir / "all-lessons.m3u")
    playlist_http = quote(
        str((playlist_dir / "all-lessons.m3u").relative_to(root)).replace("\\", "/"),
        safe="/",
    )
    template = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>IELTS Advantage — local course index</title>
<style>
:root {{ color-scheme: dark; --page:#0a110d; --surface:#111b15; --surface2:#17241d; --ink:#eef4ee; --ink2:#b7c6bb; --line:#25352c; --accent:#6ee7b7; --accent2:#059669; }}
* {{ box-sizing: border-box; }}
body {{ margin:0; background:var(--page); color:var(--ink); font:15px/1.55 Arial, Helvetica, sans-serif; }}
header {{ position:sticky; top:0; z-index:5; background:rgba(10,17,13,.94); border-bottom:1px solid var(--line); padding:22px 24px 16px; backdrop-filter:blur(8px); }}
.eyebrow {{ margin:0; color:var(--accent); font-size:11px; font-weight:700; letter-spacing:.18em; text-transform:uppercase; }}
h1 {{ margin:6px 0 4px; font:600 28px/1.2 Georgia, serif; }}
.muted {{ color:var(--ink2); font-size:13px; margin:0; }}
.muted a, .row a {{ color:var(--accent); }}
.toolbar {{ display:flex; flex-wrap:wrap; gap:10px; margin-top:14px; align-items:center; }}
input[type=search] {{ flex:1; min-width:240px; min-height:44px; border-radius:999px; border:1px solid var(--line); background:var(--surface); color:var(--ink); padding:0 16px; font-size:14px; }}
input[type=search]:focus {{ outline:2px solid var(--accent); outline-offset:1px; }}
.chips {{ display:flex; flex-wrap:wrap; gap:6px; }}
.chip {{ border:1px solid var(--line); background:var(--surface); color:var(--ink2); border-radius:999px; padding:8px 12px; font-size:12px; font-weight:700; cursor:pointer; }}
.chip[aria-pressed=true] {{ background:var(--accent); color:#052e22; border-color:var(--accent); }}
.btn {{ display:inline-flex; min-height:44px; align-items:center; gap:6px; border-radius:999px; border:1px solid var(--line); background:var(--surface); color:var(--ink); padding:0 16px; font-size:13px; font-weight:700; text-decoration:none; cursor:pointer; }}
.btn.primary {{ background:var(--accent2); border-color:var(--accent2); color:white; }}
main {{ padding:8px 24px 60px; max-width:1400px; margin:0 auto; }}
.module h2 {{ font:600 20px/1.3 Georgia, serif; margin:28px 0 10px; display:flex; flex-wrap:wrap; align-items:baseline; gap:10px; }}
.module h2 span {{ font:500 12px/1.4 Arial, sans-serif; color:var(--ink2); }}
.rows {{ display:grid; gap:8px; }}
.row {{ display:flex; gap:14px; align-items:flex-start; padding:12px 14px; border:1px solid var(--line); background:var(--surface); border-radius:14px; }}
.row:hover {{ border-color:var(--accent); }}
.meta {{ width:92px; flex:none; display:flex; flex-direction:column; gap:4px; font-size:11px; }}
.tag {{ display:inline-flex; width:max-content; border-radius:999px; padding:2px 8px; font-weight:700; background:var(--surface2); color:var(--ink2); border:1px solid var(--line); }}
.tag.video {{ color:var(--accent); border-color:#2f5a49; }}
.ext, .size {{ color:var(--ink2); }}
.body {{ min-width:0; flex:1; }}
.body h3 {{ margin:0; font-size:14px; line-height:1.4; }}
.body p {{ margin:4px 0 0; color:var(--ink2); font-size:12px; overflow-wrap:anywhere; }}
code {{ color:#cbd8ce; }}
.warn {{ display:block; margin-top:3px; color:#fcd34d; font-size:11px; }}
.actions {{ display:flex; gap:6px; flex:none; }}
.actions a, .actions button {{ min-height:38px; border-radius:999px; border:1px solid var(--line); background:var(--surface2); color:var(--ink); padding:0 12px; font-size:12px; font-weight:700; text-decoration:none; cursor:pointer; }}
.actions a:hover, .actions button:hover {{ border-color:var(--accent); color:var(--accent); }}
.hidden {{ display:none !important; }}
footer {{ color:var(--ink2); font-size:12px; padding:24px; border-top:1px solid var(--line); max-width:1400px; margin:0 auto; }}
@media (max-width:720px) {{ .row {{ flex-wrap:wrap; }} .meta {{ width:auto; flex-direction:row; align-items:center; }} .actions {{ width:100%; }} .actions a, .actions button {{ flex:1; }} }}
</style>
</head>
<body>
<header>
<p class="eyebrow">Private local course · not part of the public repo</p>
<h1>IELTS Advantage — course index</h1>
<p class="muted">{total} files · {human_size(total_bytes)} · generated {generated} · root <code>{html.escape(str(root))}</code></p>
<div class="toolbar">
  <input id="search" type="search" placeholder="Search lessons, modules, PDFs…  (press /)" aria-label="Search lessons">
  <div class="chips" id="chips"></div>
  <a class="btn primary" href="{html.escape(playlist_link, quote=True)}" data-file="{html.escape(playlist_link, quote=True)}" data-http="{html.escape(playlist_http, quote=True)}">Play all in VLC (.m3u)</a>
</div>
</header>
<main id="modules">{''.join(rows)}</main>
<footer>Generated by <code>scripts/build_local_ielts_index.py</code>. When opened from the local bridge, links use HTTP; when opened directly, links use <code>file:///</code>. If a browser blocks a link, use “Copy path” and open it in Explorer/VLC. Nothing on this page is uploaded.</footer>
<script>
const httpMode = location.protocol === 'http:' || location.protocol === 'https:';
if (httpMode) {{
  document.querySelectorAll('[data-http]').forEach(a => {{
    const http = a.getAttribute('data-http');
    if (http) a.href = http;
  }});
}}
const rows = Array.from(document.querySelectorAll('.row'));
const search = document.getElementById('search');
const chips = document.getElementById('chips');
const modules = Array.from(document.querySelectorAll('.module'));
let active = 'all';
function buildChips() {{
  const all = document.createElement('button');
  all.className = 'chip'; all.type = 'button'; all.textContent = 'All'; all.dataset.module = 'all';
  chips.appendChild(all);
  modules.forEach(m => {{
    if (!m.querySelector('.row')) return;
    const b = document.createElement('button');
    b.className = 'chip'; b.type = 'button'; b.textContent = m.dataset.module;
    b.dataset.module = m.dataset.module;
    chips.appendChild(b);
  }});
}}
function apply() {{
  const q = search.value.trim().toLowerCase();
  rows.forEach(row => {{
    const module = row.closest('.module').dataset.module;
    const okModule = active === 'all' || module === active;
    const okSearch = !q || row.dataset.search.includes(q);
    row.classList.toggle('hidden', !(okModule && okSearch));
  }});
  modules.forEach(m => {{
    const visible = Array.from(m.querySelectorAll('.row')).some(r => !r.classList.contains('hidden'));
    m.classList.toggle('hidden', !visible);
  }});
}}
chips.addEventListener('click', (e) => {{
  const chip = e.target.closest('.chip'); if (!chip) return;
  active = chip.dataset.module;
  chips.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', String(c === chip)));
  apply();
}});
search.addEventListener('input', apply);
document.addEventListener('keydown', (e) => {{
  if (e.key === '/' && document.activeElement !== search) {{ e.preventDefault(); search.focus(); }}
  if (e.key === 'Escape' && document.activeElement === search) {{ search.value = ''; apply(); }}
}});
document.addEventListener('click', async (e) => {{
  const btn = e.target.closest('[data-copy]'); if (!btn) return;
  const text = btn.getAttribute('data-copy');
  try {{
    if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text);
    else {{
      const ta = document.createElement('textarea'); ta.value = text; ta.style.position='fixed'; ta.style.opacity='0';
      document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
    }}
    const old = btn.textContent; btn.textContent = 'Copied ✓';
    setTimeout(() => {{ btn.textContent = old; }}, 1600);
  }} catch {{ btn.textContent = 'Copy failed'; }}
}});
buildChips();
document.querySelector('.chip[data-module="all"]').setAttribute('aria-pressed', 'true');
</script>
</body>
</html>
"""
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(template, encoding="utf-8")
    return {
        "total": total,
        "modules": sum(1 for m in modules.values() if m["files"]),
        "bytes": total_bytes,
        "media": len(media),
        "docs": len(docs),
        "out": out,
        "playlist": playlist_dir / "all-lessons.m3u",
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", default=r"X:\IELTS Advantage", help="Local course folder")
    parser.add_argument("--out", default=None, help="Output HTML path (default: <root>/course-index.html)")
    parser.add_argument(
        "--playlist-dir",
        default=None,
        help="Where to write .m3u playlists (default: <root>/_playlists)",
    )
    parser.add_argument(
        "--include-nested-duplicate",
        action="store_true",
        help="Include a nested folder that duplicates the course root name (default: skip)",
    )
    args = parser.parse_args()
    root = Path(args.root).expanduser()
    if not root.is_dir():
        print(f"Course folder not found: {root}", file=sys.stderr)
        return 1
    out = Path(args.out) if args.out else root / "course-index.html"
    playlist_dir = Path(args.playlist_dir) if args.playlist_dir else root / "_playlists"
    result = build(root, out, playlist_dir, args.include_nested_duplicate)
    print(
        f"Indexed {result['total']} files ({result['media']} media, {result['docs']} docs) "
        f"across {result['modules']} non-empty modules, {human_size(result['bytes'])}."
    )
    print(f"HTML: {result['out']}")
    print(f"Playlist: {result['playlist']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
