#!/bin/sh
# Set up a new machine after the checkout of the dotfiles repo. Safe to run again.
set -eu

find_brew() {
  for candidate in /opt/homebrew/bin/brew /home/linuxbrew/.linuxbrew/bin/brew; do
    if [ -x "$candidate" ]; then
      echo "$candidate"
      return
    fi
  done
}

brew_bin=$(find_brew)
if [ -z "$brew_bin" ]; then
  /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
  brew_bin=$(find_brew)
fi
[ -n "$brew_bin" ] || { echo "error: Homebrew is not installed" >&2; exit 1; }
eval "$("$brew_bin" shellenv)"

# The Brewfile is shared with Linux. Mac-only entries fail there.
if ! brew bundle install --no-upgrade --file "$HOME/.Brewfile"; then
  [ "$(uname)" = Linux ] || exit 1
  echo "warning: some Brewfile entries failed on Linux" >&2
fi

# Git runs no command from a tracked file, so each clone defines the filter itself.
cd "$HOME"
git config filter.sortjson.clean 'jq -S .'

command -v prek >/dev/null 2>&1 || { echo "error: prek is missing after brew bundle" >&2; exit 1; }
echo "Done. Open a new terminal."
