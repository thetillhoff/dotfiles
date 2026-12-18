# The following lines were added by Docker Desktop to add commands to your PATH.
export PATH="$PATH:/Users/till.hoffmann/.docker/bin"
# End of Docker Desktop section.

# Login-shell environment: exported variables and PATH, one section per program.
# Sections are alphabetical, except homebrew, which comes first because later sections use BREW_HOME.
# Interactive-only setup (aliases, functions, completions, prompt, hooks) lives in .zshrc.

# homebrew; shellenv also sets FPATH, which must exist before compinit runs in .zshrc
[ -x "/home/linuxbrew/.linuxbrew/bin/brew" ] && export BREW_HOME="/home/linuxbrew/.linuxbrew" # linux
[ -x "/opt/homebrew/bin/brew" ] && export BREW_HOME="/opt/homebrew" # mac
[ -n "$BREW_HOME" ] && eval "$("$BREW_HOME/bin/brew" shellenv zsh)"

# android studio / jvm / expo
[ -d "/Library/Java/JavaVirtualMachines/zulu-17.jdk/Contents/Home" ] \
&& export JAVA_HOME=/Library/Java/JavaVirtualMachines/zulu-17.jdk/Contents/Home

[ -d "$HOME/Library/Android/sdk" ] \
&& export ANDROID_HOME="$HOME/Library/Android/sdk" \
&& export PATH=$PATH:$ANDROID_HOME/emulator \
&& export PATH=$PATH:$ANDROID_HOME/platform-tools

# docker desktop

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

# libpq
[ -d "$BREW_HOME/opt/libpq/bin" ] \
&& export PATH="$PATH:$BREW_HOME/opt/libpq/bin"

# local binaries
[ -d "$HOME/.local/bin" ] \
&& export PATH="$PATH:$HOME/.local/bin"

# mysql-client
[ -d "/usr/local/opt/mysql-client/bin" ] \
&& export PATH="$PATH:/usr/local/opt/mysql-client/bin"

[ -d "$BREW_HOME/opt/mysql-client/bin" ] \
&& export PATH="$PATH:$BREW_HOME/opt/mysql-client/bin"

# rancher desktop
[ -d "$HOME/.rd/bin" ] \
&& export PATH="$PATH:$HOME/.rd/bin"

# ruby (for some pre-commit hooks)
[ -d "$BREW_HOME/opt/ruby/bin" ] \
&& export PATH="$BREW_HOME/opt/ruby/bin:$PATH"

# rust
[ -s "$HOME/.cargo/env" ] \
&& source "$HOME/.cargo/env"
[ -d "$HOME/.cargo/bin" ] \
&& export PATH="$PATH:$HOME/.cargo/bin"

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
else
  export EDITOR="vim"
fi

# tenv
export TENV_AUTO_INSTALL=true

# xdg
export XDG_CACHE_HOME=$HOME/.cache
