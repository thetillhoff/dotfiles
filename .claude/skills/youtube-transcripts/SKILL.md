---
name: youtube-transcripts
description: >
  Find YouTube videos or playlists, fetch their subtitles in the original language, then summarize,
  search or answer questions from them, and name the video and timestamp. Use whenever the user gives a
  YouTube video or playlist URL, asks "which video explains X", "where in the video do they say X",
  wants a summary of a video or playlist, or when documentation exists only as videos (for example a
  vendor's training playlists). Also use when the user asks for the transcript or subtitles of a video.
---

# YouTube transcripts

Wrapper `scripts/yt` (path: `~/.claude/skills/youtube-transcripts/scripts/yt`) runs yt-dlp (pinned version, built from PyPI in Docker) - no host install. First run builds the image.

| Command | Does |
| --- | --- |
| `yt search "<query>" [n]` | Top n search hits: `id  duration  title` (default 10) |
| `yt list <url>` | Videos of a playlist or channel, same columns |
| `yt fetch <url>...` | Original-language subtitles of videos or whole playlists into the cache. Skips cached videos |
| `yt grep "<regex>" [limit]` | Search the whole cache. Prints `title \| https://youtu.be/<id>?t=<sec> \| context` |

Cache: `~/.cache/yt-transcripts/<id>.txt` (`$YT_CACHE` overrides). Five header lines (`# title`, `# id`, `# channel`, `# duration`, `# language: <lang> (manual|auto)`), then `[HH:MM:SS] text` lines. Read these files directly for summaries.

## Workflow

1. Resolve the target. Given a URL: `fetch` it. Given a topic: `search`, show the hits, and fetch only the ones the user confirms or that clearly match.
2. `fetch`. Check the per-video lines. A video reports `no subtitles in the original language` when it has none: say so, do not guess its content.
3. Do what the user asked:
   - Find information: `grep` with a regex of synonyms (`"archive|storage|retention"`). Open the best hit's transcript to confirm context before you answer.
   - Summarize one video: read its file.
   - Summarize a playlist: transcripts are large. Give each video to a subagent in parallel (one file per agent), or summarize from `grep` hits. Do not read 50 files into the main context.
4. Always answer with the video title, the timestamp and the link `https://youtu.be/<id>?t=<seconds>`, so the user can jump there. Quote the transcript sparingly.

## Gotchas

- Auto-captions are speech recognition. Product names come out wrong (a product "Foo One" can appear as "food 1"). Grep with a loose pattern (`foo?d? ?(one|1)`), and correct the name in your answer.
- `grep` matches over joined caption lines, so a phrase split over two lines still matches. Hits less than 30 s apart in one video collapse into one.
- Timestamps are the caption start. Tell the user to start about 5 s earlier.
- "Original language" means the language YouTube reports for the video. Manual subtitles win over auto-captions. Translations are never used.
- YouTube can block or throttle by IP (HTTP 429, "Sign in to confirm you're not a bot"). Retry later. The script waits 2 s between videos. Cookies are not supported.
- Update: yt-dlp breaks when YouTube changes. Bump the version in `docker/Dockerfile`, then `docker rmi yt-transcripts`.
