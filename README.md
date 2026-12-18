# dotfiles

This repo is checked out in `~` itself, so `~/.claude` is the live copy. Never clone it a second time.

## Initial setup (macOS)

1. Install the command line tools. Git needs them.

   ```sh
   xcode-select --install
   ```

2. Create an SSH key. Add the public key to GitHub.

   ```sh
   ssh-keygen -t ed25519 -C "<email>"
   cat ~/.ssh/id_ed25519.pub
   ```

3. Check out this repo into `~`.

   ```sh
   cd ~
   git init
   git remote add origin git@github.com:thetillhoff/dotfiles.git
   git pull origin main
   git branch --set-upstream-to=origin/main main
   ```

4. Install oh-my-zsh. Answer `n` to the question about `.zshrc`, so the installer keeps the `.zshrc` of this repo.

   ```sh
   sh -c "$(curl -fsSL https://raw.githubusercontent.com/ohmyzsh/ohmyzsh/master/tools/install.sh)"
   ```

5. Run the bootstrap script. It works on macOS and Linux.

   ```sh
   ~/.config/dotfiles/bootstrap.sh
   ```

   The script does three things:

   - It installs Homebrew, if missing. The tracked `.zprofile` adds Homebrew to the `PATH` in new shells.
   - It installs all packages, taps and casks from `.Brewfile`. This includes the Nerd Font and Claude Code.
   - It defines the `sortjson` filter that `.gitattributes` uses. Claude Code rewrites `.claude/settings.json` with a changing key order. The filter sorts the keys, so git shows only real changes. Git does not run commands from tracked files, so each clone must define it.

6. Open a new terminal.

Before step 5, the shell prints errors for `nvm_find_nvmrc`, `starship` and `direnv`. The tools do not exist yet. The errors stop after step 6.

### Identity

`.gitconfig` sets no email. Git takes the identity from these tracked files:

- `~/code/.gitconfig`: default for every repo under `~`.
- `~/code/<org>/.gitconfig`: overrides the default for the repos in that directory. Add a matching `includeIf` to `.gitconfig` for a new org.

### Maintain `.Brewfile`

`.Brewfile` is shared by macOS and Linux. On Linux, `brew bundle install` can fail for mac-only entries. Install the rest and ignore those.

On macOS, the `brew` function in `.zshrc` rewrites `.Brewfile` after a successful `install`, `uninstall`, `reinstall`, `tap` or `untap`. It does nothing on Linux, because a Linux dump would drop the mac-only entries. On Linux, edit the file by hand.

### Git hooks

`.gitconfig` sets `core.hooksPath` to `~/.config/dotfiles/hooks`. Every repo on the machine then runs the `pre-commit` hook of this repo.

- The hook runs `prek` with `~/.config/dotfiles/prek.yaml`. This file holds the checks for all repos (`gitleaks`).
- Then the hook runs `prek` with the config of the repo (`.pre-commit-config.yaml` or `prek.toml`), if the repo has one and the place is trusted. A repo config can run any command, so a foreign clone never runs its own config.
- Trusted places: this repo and the org directories under `~/code` that `.gitconfig` lists. Each includes `~/.config/dotfiles/trusted.gitconfig`, which sets `dotfiles.trustRepoHooks`. To trust a new org directory, add that include to its `includeIf`. Never add it to `~/code/.gitconfig`: that file covers every repo under `~`.
- Without `prek`, the hook prints a warning and lets the commit pass. The bootstrap script installs `prek`.
- Do not run `pre-commit install` or `prek install` in a repo. The global hook already covers it.
- Only the `pre-commit` stage runs. A repo config for other stages, such as `commit-msg`, does not run.
- A repo that sets its own local `core.hooksPath` bypasses the global hook.
- `SKIP=<hook id> git commit` skips one hook. `git commit --no-verify` skips all hooks.

## amdgpu GPU-hang coredump capture

RX 6700 XT (Navi 22) can hang under GPU load: display goes "no signal" (audio keeps
playing, fans spin up), GPU won't self-recover because `mode1`/ASIC reset fails
(`-62`) -> only a hard reset gets out. Root cause = a userspace GL app (VS Code /
Electron / Chromium) trips a `gfxhub` UTCL2 permission page fault -> gfx ring timeout
-> failed reset. Known upstream class:

- drm/amd (kernel, NOT github): <https://gitlab.freedesktop.org/drm/amd/-/issues>
  see issues #1855, #2134 (Navi 22 reset failure)
- <https://github.com/pop-os/cosmic-comp/issues/2149> (same UTCL2 page-fault trigger)

The kernel writes a devcoredump to sysfs at hang time, but it's RAM-backed and wiped
on reboot - can't grab it manually since the screen is dead. Auto-capture is installed
(survives ostree updates, lives outside this repo):

- `/usr/local/bin/save-devcoredump` (-> /var/usrlocal/bin, persistent)
- `/etc/udev/rules.d/70-amdgpu-coredump.rules` (fires on `devcoredump` device add)

After a hang, the dump lands at `/var/log/amdgpu-devcoredump-*.bin`. That file + kernel
(`uname -r`) and mesa (`rpm -q mesa-vulkan-drivers`) versions = enough to file a fresh
drm/amd issue (only if it recurs; otherwise it's a known dup).

Safe end-to-end test (forces a real GPU reset - do it idle, not mid-work):
`echo 1 | sudo tee /sys/kernel/debug/dri/*/amdgpu_gpu_recover` then check `/var/log/`.

Mitigation to reduce the trigger: VS Code -> "Preferences: Configure Runtime Arguments"
-> `"disable-hardware-acceleration": true`.
