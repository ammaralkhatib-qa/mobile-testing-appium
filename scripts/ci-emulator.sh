#!/usr/bin/env bash
# Runs inside reactivecircus/android-emulator-runner after the emulator has booted.
set -uo pipefail

mkdir -p reports
adb devices
adb shell input keyevent 82 || true # dismiss the lock screen if shown

# Main suite: fails the build on any test failure (one retry for emulator infra only).
node scripts/run-ci-tests.mjs
status=$?

# Known-issue reproductions are expected to fail; their result never fails the build.
if REPORT_RUN=known-issues npx wdio run wdio.conf.ts --suite knownIssues; then
  echo "::warning::Known-issue reproductions passed - a documented bug may be fixed; review docs/BUG_REPORTS.md"
else
  echo "::notice::Known-issue reproductions failed as expected (see docs/BUG_REPORTS.md)"
fi

adb logcat -d > reports/logcat.txt || true
exit $status
