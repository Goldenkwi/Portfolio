#!/usr/bin/env bash
# Puts a finished build live. GitHub (workflows/deploy.yml) starts this over SSH with a key that can
# do nothing else: the command is the commit, the build comes in as a tar archive. What runs is the
# copy on the server, so after a change here it has to be copied there again (see README).
set -euo pipefail
trap '' HUP PIPE # a lost connection must not stop this halfway
umask 022
cd ~/marwebsite

commit=${SSH_ORIGINAL_COMMAND:-}
[[ $commit =~ ^[0-9a-f]{40}$ ]] || { echo "Send a commit."; exit 2; }
say() { echo "$*" || true; }

exec 9>deploy.lock
flock -w 600 9 || { say "Another deploy is still running."; exit 1; }

old=$(readlink current)
new=releases/$(date -u +%Y%m%d-%H%M%S)-${commit:0:7}
trial=
finish() {
  [[ -z $trial ]] || kill "$trial" 2>/dev/null || true
  [[ $(readlink current) == "$new" ]] || rm -rf "$new"
}
trap finish EXIT

# The main pages, and the scripts and styles of the front page, have to come from this build.
works() {
  local at=http://127.0.0.1:$1 front path
  front=$(curl -fsS -m 10 "$at/") || return 1
  [[ $front == *"$build"* ]] || return 1
  for path in /about /projects /journey /contact $(grep -oE '/_next/static/[^"\\?]+\.(css|js)' <<<"$front" | sort -u); do
    curl -fsSg -m 10 -o /dev/null "$at$path" || return 1
  done
}
wait_for() {
  for _ in {1..60}; do
    works "$1" 2>/dev/null && return
    [[ -z $trial ]] || kill -0 "$trial" 2>/dev/null || return 1
    sleep 0.5
  done
  return 1
}

say "Unpacking ${commit:0:7}"
mkdir "$new"
tar -xzf - -C "$new"
exec </dev/null
build=$(<"$new/.next/BUILD_ID")

say "Installing"
(cd "$new" && nice npm ci --omit=dev --ignore-scripts --no-audit --no-fund) >deploy.log 2>&1 || { tail -20 deploy.log; exit 1; }

say "Trying it on a spare port"
(cd "$new" && exec nice node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3190) >deploy.log 2>&1 9>&- &
trial=$!
wait_for 3190 || { say "It does not work, so the old version stays."; tail -20 deploy.log; exit 1; }
kill "$trial"
wait "$trial" || true
trial=

# systemd starts the site again by itself, from wherever "current" points. That takes no root rights.
switch_to() {
  local running
  ln -sfn "$1" current.new
  mv -T current.new current
  running=$(systemctl show -p MainPID --value marwebsite)
  if ((running > 1)); then kill "$running" || true; fi
}

say "Switching over"
switch_to "$new"
if ! wait_for 3100; then
  say "It does not start there, going back."
  build=$(<"$old/.next/BUILD_ID")
  switch_to "$old"
  wait_for 3100 && say "The old version is back."
  exit 1
fi
say "Live: ${commit:0:7}"

# Keep the last three, to be able to go back.
printf '%s\n' releases/*-*-* | sort | head -n -3 | while read -r dir; do
  [[ $dir -ef current ]] || rm -rf "$dir"
done
