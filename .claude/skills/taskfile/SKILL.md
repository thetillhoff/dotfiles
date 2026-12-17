---
name: taskfile
description: >
  Gotchas of go-task. Use whenever you write, change or debug a Taskfile.yaml or
  Taskfile.yml: env variables, YAML anchors, background servers in tasks.
---

# Taskfile

- **A variable of the caller's shell wins over the `env:` block of a task.** A variable exported for one environment then affects a task for another. Set such a variable on the command itself (`- VAR='{{.VALUE}}' cmd`).
- **A task cannot set a variable in the shell that called it.** For a tool that reads an env var (`AZURE_CONFIG_DIR`), either print an `export` line for `eval "$(task ...)"`, or keep the state on disk (a symlink or a file) so the plain tool finds it in every shell.
- **A YAML anchor must come before its alias**, otherwise no task lists (`unknown anchor ... referenced`). Put a task that reuses an anchor below the task that defines it.
- **A background server needs a script.** In an inline command, `server=$!` with `trap 'kill $server' EXIT` does not stop the server, and the next run tests the old process. Put start, wait and stop into `scripts/*.sh`, check first that the port is free, and call the script from the task.
