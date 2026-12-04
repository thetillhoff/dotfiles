export XDG_CACHE_HOME=$HOME/.cache

# Path to your Oh My Zsh installation.
export ZSH="$HOME/.oh-my-zsh"

# Uncomment the following line to use case-sensitive completion.
# CASE_SENSITIVE="true"

# Uncomment the following line to use hyphen-insensitive completion.
# Case-sensitive completion must be off. _ and - will be interchangeable.
# HYPHEN_INSENSITIVE="true"

# Uncomment one of the following lines to change the auto-update behavior
# zstyle ':omz:update' mode disabled  # disable automatic updates
# zstyle ':omz:update' mode auto      # update automatically without asking
# zstyle ':omz:update' mode reminder  # just remind me to update when it's time

# Uncomment the following line to change how often to auto-update (in days).
# zstyle ':omz:update' frequency 13

# Uncomment the following line if pasting URLs and other text is messed up.
# DISABLE_MAGIC_FUNCTIONS="true"

# Uncomment the following line to disable colors in ls.
# DISABLE_LS_COLORS="true"

# Uncomment the following line to disable auto-setting terminal title.
# DISABLE_AUTO_TITLE="true"

# Uncomment the following line to enable command auto-correction.
# ENABLE_CORRECTION="true"

# Uncomment the following line to display red dots whilst waiting for completion.
# You can also set it to another string to have that shown instead of the default red dots.
# e.g. COMPLETION_WAITING_DOTS="%F{yellow}waiting...%f"
# Caution: this setting can cause issues with multiline prompts in zsh < 5.7.1 (see #5765)
# COMPLETION_WAITING_DOTS="true"

# Uncomment the following line if you want to disable marking untracked files
# under VCS as dirty. This makes repository status check for large repositories
# much, much faster.
# DISABLE_UNTRACKED_FILES_DIRTY="true"

# Uncomment the following line if you want to change the command execution time
# stamp shown in the history command output.
# You can set one of the optional three formats:
# "mm/dd/yyyy"|"dd.mm.yyyy"|"yyyy-mm-dd"
# or set a custom format using the strftime function format specifications,
# see 'man strftime' for details.
# HIST_STAMPS="mm/dd/yyyy"

# Would you like to use another custom folder than $ZSH/custom?
# ZSH_CUSTOM=/path/to/new-custom-folder

# Which plugins would you like to load?
# Standard plugins can be found in $ZSH/plugins/
# Custom plugins may be added to $ZSH_CUSTOM/plugins/
# Example format: plugins=(rails git textmate ruby lighthouse)
# Add wisely, as too many plugins slow down shell startup.
plugins=(
  # aws
  # colorize
  # dotenv
  # git
  # helm
  # history
  # kubectl
  # kubectx
  # macos
  # npm
  # nvm
  # zsh-syntax-highlighting
)

# Homebrew home path
[ -s "/home/linuxbrew/.linuxbrew/bin/brew" ] && export BREW_HOME="/home/linuxbrew/.linuxbrew" # linux
[ -s "/opt/homebrew/bin/brew" ] && export BREW_HOME="/opt/homebrew" # mac

# Enable autocompletions of homebrew
[ -s "$BREW_HOME/share/zsh/site-functions" ] \
&& export FPATH="$BREW_HOME/share/zsh/site-functions:${FPATH}"

source $ZSH/oh-my-zsh.sh

# User configuration

# export MANPATH="/usr/local/man:$MANPATH"

# You may need to manually set your language environment
# export LANG=en_US.UTF-8

# Preferred editor for local and remote sessions — set in the vscode/cursor section below

# Compilation flags
# export ARCHFLAGS="-arch $(uname -m)"

# Set personal aliases, overriding those provided by Oh My Zsh libs,
# plugins, and themes. Aliases can be placed here, though Oh My Zsh
# users are encouraged to define aliases within a top-level file in
# the $ZSH_CUSTOM folder, with .zsh extension. Examples:
# - $ZSH_CUSTOM/aliases.zsh
# - $ZSH_CUSTOM/macos.zsh
# For a full list of active aliases, run `alias`.
#
# Example aliases
# alias zshconfig="mate ~/.zshrc"
# alias ohmyzsh="mate ~/.oh-my-zsh"

#  android studio / jvm / expo
[ -s "/Library/Java/JavaVirtualMachines/zulu-17.jdk/Contents/Home" ] \
&& export JAVA_HOME=/Library/Java/JavaVirtualMachines/zulu-17.jdk/Contents/Home

[ -s "$HOME/Library/Android/sdk" ] \
&& export ANDROID_HOME="$HOME/Library/Android/sdk" \
&& export PATH=$PATH:$ANDROID_HOME/emulator \
&& export PATH=$PATH:$ANDROID_HOME/platform-tools

# asdf
[ -s "$BREW_HOME" ] \
&& [ -s "$BREW_HOME/opt/asdf/libexec/asdf.sh" ] \
&& source "$BREW_HOME/opt/asdf/libexec/asdf.sh"

# aws
# compinit already run by oh-my-zsh.sh above; only bashcompinit is needed for `complete -C`
[ -s "$BREW_HOME/bin/aws_completer" ] \
&& autoload bashcompinit \
&& bashcompinit \
&& complete -C "$BREW_HOME/bin/aws_completer" aws

# brew: refresh ~/.Brewfile after a successful change; macOS only, because a Linux dump would drop mac-only entries
brew() {
  command brew "$@" || return
  case "$1" in
    install|uninstall|reinstall|tap|untap)
      [ "$(uname -s)" = "Darwin" ] \
      && command brew bundle dump --file="$HOME/.Brewfile" --force --no-flatpak --no-npm --no-go --no-cargo --no-uv --no-krew --no-vscode --no-mas --no-winget 2>/dev/null
      ;;
  esac
}

# clear
alias cls="clear"

# cd
alias cd..="cd .."

[ -d "$HOME/.local/bin" ] \
&& export PATH="$PATH:$HOME/.local/bin"


# ec2connect
ec2connect() {
  aws ec2 describe-instances --output text \
    --filters "Name=instance-state-name,Values=running" \
    --query 'Reservations[].Instances[].[Tags[?Key==`Name`].Value|[0],InstanceId]' \
  | fzf --prompt="Select instance: " --query="$1" --select-1 \
  | awk '{print $NF}' | xargs -o aws ssm start-session --target
}

# git
if command -v git >/dev/null 2>&1; then
  alias gc="git checkout"
  alias gcb="git checkout -b"
  alias gcm="git commit -m"
  alias gd="git diff"
  alias gds="git diff --staged" # equivalent to git diff --cached
  alias gdc="git diff --cached" # equivalent to git diff --staged
  alias gst="git status"
  alias gsw="git switch"
  alias gswc="git switch -c"
  alias "git push -f"="echo "Aliased to git push --force-with-lease" && git push --force-with-lease"
  alias "git pull"="echo "Aliased to git pull --rebase" && git pull --rebase"
fi

# gcai — generate a commit message via claude haiku and commit
gcai() {
  if git diff --cached --quiet; then
    echo "Nothing staged. Stage changes with 'git add' first." >&2
    return 1
  fi

  local skill_file="$HOME/.claude/skills/git/SKILL.md"
  if [[ ! -f "$skill_file" ]]; then
    echo "Git skill not found at $skill_file" >&2
    return 1
  fi

  local branch ticket ticket_prefix diff msg

  branch=$(git branch --show-current)
  ticket=$(echo "$branch" | grep -oE '[A-Za-z]+-[0-9]+' | head -1 | tr '[:lower:]' '[:upper:]')
  [[ -n "$ticket" ]] && ticket_prefix="$ticket: " || ticket_prefix=""

  diff=$(git diff --cached)

  msg=$(claude -p --model claude-haiku-4-5-20251001 --output-format text \
    "Generate a single git commit message for the staged diff below.
Follow the commit message rules in this skill guide:

$(cat "$skill_file")

Current branch: $branch
$([ -n "$ticket_prefix" ] && echo "Ticket prefix (from branch): $ticket_prefix — include it verbatim at the start")

Output ONLY the commit message, no quotes, no explanation.

Staged diff:
$diff")

  echo "$msg"
  echo -n "Commit? [Y/n] "
  read -r answer
  [[ "$answer" =~ ^[Nn] ]] && return 0
  git commit -m "$msg"
}

# ask — quick one-shot question via claude
ask() {
  [[ $# -eq 0 ]] && { echo "Usage: ask <question>" >&2; return 1; }
  claude -p --model claude-haiku-4-5-20251001 --output-format text "$*"
}

# tools — list brew tools and zsh functions with descriptions
tools() {
  local brewfile="$HOME/.Brewfile"
  local zshrc="$HOME/.zshrc"
  local col=24

  printf "Brew\n"
  awk -v col="$col" '
    /^#/ { desc = substr($0, 3); next }
    /^brew / {
      match($0, /"([^"]+)"/, arr); name = arr[1]
      sub(/.*\//, "", name)
      printf "  %-*s %s\n", col, name, desc
      desc = ""; next
    }
    { desc = "" }
  ' "$brewfile"

  printf "\nZsh functions\n"
  awk -v col="$col" '
    /^#/ { desc = substr($0, 3); next }
    /^[a-zA-Z_][a-zA-Z0-9_-]*\(\)/ {
      name = $1; gsub(/\(\).*/, "", name)
      printf "  %-*s %s\n", col, name, desc
      desc = ""; next
    }
    { desc = "" }
  ' "$zshrc"
}

# git-delta
if command -v delta >/dev/null 2>&1; then
  export GIT_PAGER=delta
else
  export GIT_PAGER=less
fi

# go
[ -d "$HOME/go" ] \
&& export GOPATH=$HOME/go \
&& export PATH=$GOPATH/bin:$PATH

# granted / assume
alias assume=". assume"

# homebrew
[ -s "$BREW_HOME/bin/brew" ] \
&& eval "$($BREW_HOME/bin/brew shellenv)"

# flux
if command -v flux >/dev/null 2>&1; then
  . <(flux completion zsh)
  alias f="flux"
  # alias fg="flux get" # `fg` is an existing command for putting a background job in the foreground
  # alias fga="flux get -A" # This could be confusing, as `fg` is already not allowed
fi

# kubectl
if command -v kubectl >/dev/null 2>&1; then
  alias k="kubectl"
  alias kg="kubectl get"
  alias kga="kubectl get -A"
  alias kgar="kubectl api-resources --verbs=list --namespaced -o name | xargs -n 1 kubectl get --show-kind --ignore-not-found"

  # kubectl apply
  alias kaf="kubectl apply -f"
  alias kak="kubectl apply -k"

  # kubectl delete
  alias kdelf="kubectl delete -f"
  alias kdelk="kubectl delete -k"
fi

# kubectx
if command -v kubectx >/dev/null 2>&1; then
  alias kctx="kubectx"
fi

# kubens
if command -v kubens >/dev/null 2>&1; then
  alias kns="kubens"
fi

# libpq
[ -d "$BREW_HOME/opt/libpq/bin" ] \
&& export PATH="$PATH:$BREW_HOME/opt/libpq/bin"

# enable iterm2 shell integration
[ -s "$HOME/.iterm2_shell_integration.zsh" ] \
&& source "$HOME/.iterm2_shell_integration.zsh"

# mysql-client
[ -d "/usr/local/opt/mysql-client/bin" ] \
&& export PATH="$PATH:/usr/local/opt/mysql-client/bin"

[ -d "$BREW_HOME/opt/mysql-client/bin" ] \
&& export PATH="$PATH:$BREW_HOME/opt/mysql-client/bin"

# nmap
if command -v nmap >/dev/null 2>&1; then
  alias portscan="nmap -sT -T4 -vv -p-"
fi

autoload -U add-zsh-hook

# nvm with nvmrc; Homebrew's nvm keeps nvm.sh outside NVM_DIR
NVM_SH=""
for f in "$HOME/.nvm/nvm.sh" "$BREW_HOME/opt/nvm/nvm.sh"; do
  [ -s "$f" ] && NVM_SH="$f" && break
done

if [ -n "$NVM_SH" ]; then
  export NVM_DIR="$HOME/.nvm"
  mkdir -p "$NVM_DIR"
  # --no-use skips slow version resolution at startup; load-nvmrc (chpwd hook) switches on demand
  \. "$NVM_SH" --no-use

  load-nvmrc() {
    local nvmrc_path
    nvmrc_path="$(nvm_find_nvmrc)"
    if [ -n "$nvmrc_path" ]; then
      local nvmrc_node_version
      nvmrc_node_version=$(nvm version "$(cat "${nvmrc_path}")")

      if [ "$nvmrc_node_version" = "N/A" ]; then
        nvm install
      elif [ "$nvmrc_node_version" != "$(nvm version)" ]; then
        nvm use
      fi
    elif [ -n "$(PWD=$OLDPWD nvm_find_nvmrc)" ] && [ "$(nvm version)" != "$(nvm version default)" ]; then
      echo "Reverting to nvm default version"
      nvm use default
    fi
  }
  add-zsh-hook chpwd load-nvmrc
  load-nvmrc
fi

# Source per-project shell completions on cd (any repo shipping .completion.zsh)
_load_dir_completion() { [[ -f .completion.zsh ]] && source .completion.zsh }
add-zsh-hook chpwd _load_dir_completion
_load_dir_completion

# open: macOS has it built in, so only Linux needs this one
if [[ "$(uname -s)" == "Linux" ]]; then

  open() {

    # nothing to open: let xdg-open print its usage message
    if [[ "$#" -eq 0 ]]; then
      xdg-open
      return
    fi

    local path_to_open

    # xdg-open takes one thing at a time, so hand them over one by one
    for path_to_open in "$@"; do

      # ( ... &) = run in the background, so the terminal stays free
      # systemd-cat = send app messages to the journal: journalctl --user -t open
      ( systemd-cat --identifier=open xdg-open "$path_to_open" & )

    done

  }

fi

# pbpaste
if command -v pbpaste >/dev/null 2>&1; then
  alias paste="pbpaste"
fi


# rancher desktop
[ -s "$HOME/.rd/bin" ] \
&& export PATH="$PATH:$HOME/.rd/bin"

# rust
[ -s "$HOME/.cargo/env" ] \
&& source "$HOME/.cargo/env"
[ -d "$HOME/.cargo/bin" ] \
&& export PATH="$PATH:$HOME/.cargo/bin"

# ruby (for some pre-commit hooks)
[ -s "$BREW_HOME" ] \
&& [ -s "$BREW_HOME/opt/ruby/bin" ] \
&& export PATH="$BREW_HOME/opt/ruby/bin:$PATH"

find-file() {
  # If no arguments provided, show help
  if [ $# -eq 0 ]; then
    echo "Usage: find-file <searchstring> [path]"
    echo "  searchstring: The string to search for in filenames"
    echo "  path: Optional path to search in (defaults to current directory)"
    return 0
  fi

  # Set default path to current directory if not provided
  local search_string="$1"
  local search_path="${2:-.}"
  local absolute_search_path=$(cd "$search_path" && pwd)

  # Check if fd is installed and use it, otherwise fall back to find
  if command -v fd >/dev/null 2>&1; then
    if [[ "$absolute_search_path" == "$HOME" ]]; then
      command fd -HI "$search_string" "$search_path" --exclude '/Library/' ${@:3}
    else
      command fd -HI "$search_string" "$search_path" ${@:3}
    fi
  else
    if [[ "$absolute_search_path" == "$HOME" ]]; then
      command find "$search_path" -path "$search_path/Library" -prune -o -iname "*$search_string*" -print ${@:3}
    else
      command find "$search_path" -iname "*$search_string*" -print ${@:3}
    fi
  fi
}

find-in-file() {
  # If no arguments provided, show help
  if [ $# -eq 0 ]; then
    echo "Usage: find-in-file <searchstring> [path] [--ext <extension>] [args...]"
    echo "  searchstring: The string to search for"
    echo "  path: Optional path to search in (defaults to current directory)"
    echo "  --ext: Optional file extension filter (e.g., --ext js)"
    echo "  args: Additional arguments passed to rg/grep"
    echo "    \`-l\` for printing the paths of files that contain the string instead of the lines"
    echo "    \`-n\` for printing the line number of the match"
    echo "    \`-B <N>\` for lines before the match"
    echo "    \`-A <N>\` for lines after the match"
    echo "    \`-C <N>\` for lines before and after the match"
    return 0
  fi

  local search_string="$1"
  local search_path="."
  local file_extension=""
  local remaining_args=()

  # If $2 exists and doesn't start with --, it's the path
  if [ $# -ge 2 ] && [[ "$2" != "--"* ]]; then
    search_path="$2"
    local start_idx=3
  else
    local start_idx=2
  fi

  # Look for --ext flag in remaining arguments
  local i=$start_idx
  while [ $i -le $# ]; do
    if [[ "${@[$i]}" == "--ext" ]] && [ $i -lt $# ]; then
      # Found --ext, get the next argument as extension
      ((i++))
      file_extension="${@[$i]}"
      file_extension="${file_extension#.}"  # Remove leading dot if present
    else
      # Keep other arguments
      remaining_args+=("${@[$i]}")
    fi
    ((i++))
  done

  local absolute_search_path=$(cd "$search_path" && pwd)

  # Check if ripgrep (rg) is installed and use it, otherwise fall back to grep
  if command -v rg >/dev/null 2>&1; then
    # Use ripgrep with case-insensitive search
    local rg_args=(-i --hidden --no-ignore)
    if [[ -n "$file_extension" ]]; then
      rg_args+=(-g "*.${file_extension}")
    fi
    # Exclude Library directory when searching from home
    if [[ "$absolute_search_path" == "$HOME" ]]; then
      rg_args+=(-g "!Library/**")
    fi
    # Exclude node_modules folders
    rg_args+=(-g "!**/node_modules/**")
    # Exclude cdk.out folders
    rg_args+=(-g "!**/cdk.out/**")

    command rg "${rg_args[@]}" "$search_string" "$search_path" "${remaining_args[@]}"
  else
    # Fall back to grep with case-insensitive search
    local grep_args=(-ril --binary-files=without-match)
    if [[ -n "$file_extension" ]]; then
      grep_args+=(--include="*.${file_extension}")
    fi
    # Exclude Library directory when searching from home
    if [[ "$absolute_search_path" == "$HOME" ]]; then
      grep_args+=(--exclude-dir=Library)
    fi
    # Exclude node_modules folders
    grep_args+=(--exclude-dir=node_modules)
    # Exclude cdk.out folders
    grep_args+=(--exclude-dir=cdk.out)

    command grep "${grep_args[@]}" "${remaining_args[@]}" "$search_path" "$search_string"
  fi
}

copy() {
  command rsync -aP --append-verify "$@"
}

# sops wrapper function
sops() {
  local age_keys_file="$HOME/.config/sops/age/keys.txt"

  if [[ ! -f "$age_keys_file" ]]; then
    echo "⚠️  Warning: Age keys file not found at $age_keys_file"
    echo "   Please ensure your SOPS age keys are properly configured before using sops."
    return 1
  fi

  # flatpak's filesystems=host excludes /tmp — each sandbox instance gets a private /tmp,
  # so VSCode can't find sops' temp file. Use a $HOME-based dir, which all sandboxes share.
  local sops_tmpdir="${XDG_CACHE_HOME:-$HOME/.cache}/sops-tmp"
  mkdir -p "$sops_tmpdir"
  TMPDIR="$sops_tmpdir" command sops "$@"
}

tailscale() {
  if [[ "$1" == "exitnode" ]]; then
    shift
    if [[ "$1" == "-h" || "$1" == "--help" || "$1" == "help" ]]; then
      cat <<'EOF'
Usage: tailscale exitnode [none|help]

  tailscale exitnode         Pick an exit node interactively via fzf.
  tailscale exitnode none    Disable the current exit node.
  tailscale exitnode help    Show this help.

All other 'tailscale ...' subcommands are passed through to the real
tailscale binary unchanged (e.g. 'tailscale up', 'tailscale down',
'tailscale status').
EOF
      return 0
    fi
    if [[ "$1" == "none" ]]; then
      command tailscale set --exit-node=""
      return $?
    fi

    if ! command -v fzf >/dev/null 2>&1; then
      echo "fzf is required for 'tailscale exitnode' selection." >&2
      return 1
    fi

    local selection
    selection="$(command tailscale exit-node list \
      | grep -E '^\s*[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+' \
      | fzf --prompt="Select exit node> " --height=40% --reverse)"

    if [[ -z "$selection" ]]; then
      echo "No exit node selected."
      return 1
    fi

    local hostname
    hostname="$(echo "$selection" | awk '{print $2}')"

    if [[ -z "$hostname" ]]; then
      echo "Could not determine hostname from selection." >&2
      return 1
    fi

    command tailscale set --exit-node="$hostname"
    return $?
  fi

  command tailscale "$@"
}

# task (taskfile.dev)
[ -s "$BREW_HOME/bin/task" ] \
&& eval "$(task --completion zsh)"

# opentofu / terraform
if command -v terraform >/dev/null 2>&1; then
  alias tf="terraform"
  alias tfa="terraform apply"
  alias tfp="terraform plan"
  alias tfi="terraform init"
  alias tfd="terraform destroy"
  alias tff="terraform fmt"
  alias tft="terraform validate"
fi

# vscode / cursor
# macOS: VSCode prepended so its `code` takes precedence over Cursor's `code` binary.
[ -d "/Applications/Visual Studio Code.app" ] \
  && export PATH="/Applications/Visual Studio Code.app/Contents/Resources/app/bin:$PATH"
[ -d "/Applications/Cursor.app" ] \
  && export PATH="$PATH:/Applications/Cursor.app/Contents/Resources/app/bin"

# EDITOR: VSCode only (macOS .app or Linux flatpak), fall back to vim
if [ -d "/Applications/Visual Studio Code.app" ]; then
  export EDITOR="code --wait"
elif [ -f "/var/lib/flatpak/exports/bin/com.visualstudio.code" ]; then
  export EDITOR="flatpak run com.visualstudio.code --wait"
  code() {
    if [ $# -eq 1 ] && [ -d "$1" ]; then
      flatpak run com.visualstudio.code --new-window "$@"
    else
      flatpak run com.visualstudio.code --reuse-window "$@"
    fi
  }
else
  export EDITOR="vim"
fi

# whatsmyip
whatsmyip() {
  # --- Local IPs with CIDR (exclude loopback) ---
  local ipv4_cidr ipv6_cidr
  ipv4_cidr=$(ip -4 addr show | awk '/inet / {ip=$2; if (ip !~ /^127\./) {print ip; exit}}')
  ipv6_cidr=$(ip -6 addr show | awk '/inet6 / {ip=$2; if (ip !~ /^::1/ && ip !~ /^fe80:/) {print ip; exit}}')

  # --- Public IPs ---
  local public_ipv4 public_ipv6
  public_ipv4="$(curl -4 -s https://icanhazip.com 2>/dev/null || echo "none")"
  public_ipv6="$(curl -6 -s https://icanhazip.com 2>/dev/null || echo "none")"

  # --- Output ---
  print "Local IPv4: $ipv4_cidr"
  print "Local IPv6: ${ipv6_cidr:-none}"
  print "Public IPv4: $public_ipv4"
  print "Public IPv6: $public_ipv6"
}


# pick a ~/code/* project and source its .envrc
cenv() {
  local name
  name=$(ls -d "$HOME/code"/*/ 2>/dev/null | sed "s|$HOME/code/||;s|/$||" \
    | fzf --prompt="Select context: " --query="${1:-}" --select-1) || return 0
  [[ -z "$name" ]] && return 0
  local envrc="$HOME/code/$name/.envrc"
  if [[ ! -f "$envrc" ]]; then
    echo "No .envrc in $HOME/code/$name" >&2
    return 1
  fi
  source "$envrc"
}

# ---
# This should only run on mac (    $(uname -s) == "Darwin"    ):

# download zsh-syntax-highlighting plugin
# [ -s "$HOME/.oh-my-zsh" ] && ( [ -s "$HOME/.oh-my-zsh/custom/plugins/zsh-syntax-highlighting" ] || git clone --depth=1 https://github.com/zsh-users/zsh-syntax-highlighting.git ~/.oh-my-zsh/custom/plugins/zsh-syntax-highlighting)

# ensure nerdfonts are installed
# [ -s "$BREW_HOME" ] && [ -s "$BREW_HOME/Caskroom/font-meslo-lg-nerd-font" ] || brew install --cask font-meslo-lg-nerd-font

eval "$(starship init zsh)"

eval "$(direnv hook zsh)"
