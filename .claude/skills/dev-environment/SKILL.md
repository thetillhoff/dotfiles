---
name: dev-environment
description: Use when running, testing, or debugging code. Enforces Docker for Python and other system-dependency runtimes, and `cd && git` over `git -C`. Name it in the brief of every subagent that runs code (superpowers:subagent-driven-development).
---

# Dev Environment Constraints

These rules apply to you and to every subagent you dispatch. A subagent does not inherit loaded skills, so tell it in the brief to load this one.

---

## Docker for Python and system-level runtimes

**Always use Docker for:**

- Python - scripts, tests, package installation, REPL, tooling
- Any runtime that requires system packages (C libraries, build tools, system headers, shared libs)

**Do NOT use Docker for:**

- Node.js - install into `node_modules` (project-local, no system pollution)
- Single-binary tools with no system-level deps
- Pure shell/bash scripts

**Why:** Python packages frequently depend on system libraries that cannot be scoped to a project directory. Host-level installation causes version conflicts and pollutes the system. Docker keeps runtimes isolated without requiring anything from the host.

**How:**

- Use the project's existing `Dockerfile` or `docker-compose.yml` when present.
- Otherwise use an ephemeral container:

  ```bash
  docker run --rm -v "$(pwd)":/app:z -w /app python:<version> python script.py
  ```

- For dependency install + run in one shot:

  ```bash
  docker run --rm -v "$(pwd)":/app:z -w /app python:<version> sh -c "pip install -r requirements.txt && python script.py"
  ```

- For tests:

  ```bash
  docker run --rm -v "$(pwd)":/app:z -w /app python:<version> sh -c "pip install -r requirements.txt && pytest"
  ```

- Mount only what is needed. Do not mount `~` or `/`.

**Volume mounts need the `:z` suffix on SELinux hosts (Fedora, RHEL, Bazzite) with podman** — without it the container cannot write to the mount and fails with "Permission denied", often silently (the expected output file just never appears). See "SELinux volume relabeling" below for why. Note `docker` on these hosts is usually podman (rootless); check `docker --version` — a `5.x` version string is podman.

- Reading stdin via heredoc (`docker run ... python - <<'PY'`) requires `-i` to attach stdin; without it the container reads empty stdin and does nothing. Use `docker run --rm -i ...`.

---

## Dockerfile image layering: deps first, then COPY the whole dir

1. COPY dependency manifests + lockfiles, then install - caches until deps change.
2. `COPY . .` guarded by `.dockerignore` (exclude `.git`, `node_modules`, build artefacts, secrets, caches).

Never enumerate source files (`COPY a.py b.py …`): a new module gets silently omitted → runtime `ImportError` that tests miss, because tests mount the source dir and run against the mount, not the baked image. Must enumerate (monorepo, minimal image)? Verify one import against the **built** image.

---

## SELinux volume relabeling (podman / Fedora / RHEL)

On SELinux hosts a bind-mounted dir is unreadable in the container unless relabeled.
**Always add the lowercase `:z` suffix to the `-v` source.** It applies a *shared* label
readable by any container and back on the host, so multiple containers can share the same
volume; `:Z` (uppercase) applies a *private* label usable by only one container - use `:z`
so volumes stay shareable. It re-relabels recursively on every mount (so stale files
self-fix) and is ignored on non-SELinux hosts (macOS Docker Desktop) - always safe.

---

## Git commands: always `cd` then `git`, never `git -C`

**Always:**

```bash
cd <path> && git <cmd>
```

**Never:**

```bash
git -C <path> <cmd>
```

**Why:** Allowed git commands are matched by command name. The `-C` flag changes the effective command signature seen by the permission system, which invalidates pre-approved commands and triggers a new prompt every time.

---

## Host quirks

- **`docker exec` and `kubectl exec` need `-i` for a heredoc**, as `docker run` does. Without it the command reads EOF and exits 0 with no output.
- **Mount directories, not single files.** A single file is harder to relabel, and a script mostly needs its siblings.
- **`go test` caches a passing result, also for a test that writes files.** The key holds the values of the environment variables that the test reads, so a repeated run with the same values prints `(cached)` and does nothing. Add `-count=1` to a test that seeds data or has other effects. A pure-Go WebP encoder (`gen2brain/webp`) uses a system `libwebp` when it finds one: build and test with `-tags nodynamic` so the host and the distroless image run the same code.
- **`/home` is a symlink to `/var/home` on Bazzite.** A tool that refuses symlinks in a path fails. Give it the real path. Example: `SWC_NATIVE_BINDING_CACHE=/var/home/$USER/.cache/swc` for `@swc/core` in `npx jest`.
