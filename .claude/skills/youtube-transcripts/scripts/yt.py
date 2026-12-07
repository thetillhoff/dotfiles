"""YouTube transcripts: search, list, fetch (original-language subtitles), grep the cache."""
import json
import re
import sys
import time
from pathlib import Path

from yt_dlp import YoutubeDL

CACHE = Path("/cache")
HEADER = re.compile(r"^# (\w+): (.*)$")
LINE = re.compile(r"^\[(\d+):(\d\d):(\d\d)\] (.*)$")


def ydl(**opts):
    return YoutubeDL({"quiet": True, "no_warnings": True, **opts})


def hms(sec):
    return f"{sec // 3600:02d}:{sec % 3600 // 60:02d}:{sec % 60:02d}"


def flat_entries(url):
    with ydl(extract_flat=True) as y:
        info = y.extract_info(url, download=False)
    return info.get("entries") or [info]


def pick_track(info):
    """Original-language track: manual subtitles first, then auto captions (key `<lang>-orig`)."""
    subs = info.get("subtitles") or {}
    auto = info.get("automatic_captions") or {}
    subs = {k: v for k, v in subs.items() if k != "live_chat"}
    orig = [k for k in auto if k.endswith("-orig")]
    lang = info.get("language") or (orig[0][:-5] if orig else None)
    if not lang:
        return None
    manual = [k for k in subs if k == lang or k.startswith(lang + "-")]
    if manual:
        return lang, "manual", subs[manual[0]]
    for k in (lang + "-orig", lang):
        if k in auto:
            return lang, "auto", auto[k]
    return None


def fetch_one(vid):
    out = CACHE / f"{vid}.txt"
    if out.exists():
        return "cached"
    with ydl() as y:
        info = y.extract_info(f"https://www.youtube.com/watch?v={vid}", download=False)
        picked = pick_track(info)
        if not picked:
            return "no subtitles in the original language"
        lang, source, formats = picked
        fmt = next((f for f in formats if f.get("ext") == "json3"), None)
        if not fmt:
            return "no json3 subtitle format"
        data = json.loads(y.urlopen(fmt["url"]).read())
    lines = []
    for ev in data.get("events", []):
        text = " ".join("".join(s.get("utf8", "") for s in ev.get("segs", [])).split())
        if text:
            lines.append(f"[{hms(ev.get('tStartMs', 0) // 1000)}] {text}")
    head = [
        f"# title: {info.get('title')}",
        f"# id: {vid}",
        f"# channel: {info.get('channel')}",
        f"# duration: {hms(info.get('duration') or 0)}",
        f"# language: {lang} ({source})",
    ]
    out.write_text("\n".join(head + lines) + "\n")
    return f"ok {lang} ({source}), {len(lines)} lines"


def cmd_list(url, n=None):
    entries = flat_entries(url if n is None else f"ytsearch{n}:{url}")
    for e in entries:
        print(f"{e['id']}\t{hms(int(e.get('duration') or 0))}\t{e.get('title')}")


def cmd_fetch(*urls):
    ids = [e["id"] for u in urls for e in flat_entries(u)]
    failed = 0
    for i, vid in enumerate(ids, 1):
        try:
            res = fetch_one(vid)
        except Exception as exc:  # report per video, keep going
            res = f"error: {exc}"
        failed += not res.startswith(("ok", "cached"))
        print(f"[{i}/{len(ids)}] {vid}: {res}", flush=True)
        if not res.startswith("cached"):
            time.sleep(2)  # be polite to YouTube
    print(f"cache: {CACHE} (host: $YT_CACHE or ~/.cache/yt-transcripts)")
    sys.exit(1 if failed else 0)


def cmd_grep(pattern, limit="40"):
    rx = re.compile(pattern, re.I)
    shown = 0
    for f in sorted(CACHE.glob("*.txt")):
        meta, spans, text = {}, [], ""
        for raw in f.read_text().splitlines():
            if m := HEADER.match(raw):
                meta[m[1]] = m[2]
            elif m := LINE.match(raw):
                spans.append((len(text), int(m[1]) * 3600 + int(m[2]) * 60 + int(m[3])))
                text += m[4] + " "
        last = -1
        for m in rx.finditer(text):
            sec = max(s for off, s in spans if off <= m.start())
            if last >= 0 and sec - last < 30:  # skip repeat hits in the same passage
                continue
            last = sec
            snippet = text[max(0, m.start() - 80) : m.end() + 120]
            print(f"{meta.get('title')} | https://youtu.be/{meta['id']}?t={sec} | [{hms(sec)}] ...{snippet}...")
            shown += 1
            if shown >= int(limit):
                return


COMMANDS = {"search": cmd_list, "list": cmd_list, "fetch": cmd_fetch, "grep": cmd_grep}

if __name__ == "__main__":
    if len(sys.argv) < 3 or sys.argv[1] not in COMMANDS:
        sys.exit("usage: yt search <query> [n] | list <url> | fetch <url>... | grep <regex> [limit]")
    cmd, args = sys.argv[1], sys.argv[2:]
    COMMANDS[cmd](*([args[0], int(args[1])] if cmd == "search" and len(args) > 1 else
                    [args[0], 10] if cmd == "search" else args))
