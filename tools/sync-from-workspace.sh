#!/bin/sh
# Copy edited working files from /home/claude/<path> into this repository (for sessions that
# work in the original folders rather than through the symlinks in CLAUDE.md). Tracked files only;
# add new files by hand with git add after checking they hold no pupil data or school originals.
cd "$(dirname "$0")/.." || exit 1
git ls-files | while IFS= read -r f; do
  src="/home/claude/$f"
  [ -f "$src" ] && [ ! "$src" -ef "$f" ] && ! cmp -s "$src" "$f" && cp -p "$src" "$f" && echo "updated $f"
done
git status --short
