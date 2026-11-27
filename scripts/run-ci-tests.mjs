// Runs the WebdriverIO suite on the CI emulator.
// Retries ONCE, and only when the failure comes from emulator/Appium infrastructure
// (session could not start, device went offline, UiAutomator2 server died).
// A failed assertion is never retried, so flaky tests stay visible.
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const reportsDir = path.join(root, 'reports');
const extraArgs = process.argv.slice(2);

const INFRA_FAILURE_PATTERNS = [
  /Could not start a new session/i,
  /Failed to create a session/i,
  /session not created/i,
  /Could not find a connected Android device/i,
  /Error executing adbExec/i,
  /instrumentation process is not running/i,
  /UiAutomator2 server .* (crashed|not running|failed)/i,
  /device (offline|not found|'.*' not found)/i,
  /ECONNREFUSED 127\.0\.0\.1:4723/i,
  /Failed to install .* (timed out|INSTALL_FAILED)/i,
];

function runSuite() {
  return new Promise((resolve) => {
    let output = '';
    const child = spawn('npx', ['wdio', 'run', 'wdio.conf.ts', ...extraArgs], {
      cwd: root,
      shell: process.platform === 'win32',
    });
    for (const stream of [child.stdout, child.stderr]) {
      stream.on('data', (chunk) => {
        process.stdout.write(chunk);
        output += chunk.toString();
      });
    }
    child.on('close', (code) => resolve({ code: code ?? 1, output }));
  });
}

function resetAdb() {
  console.log('\n[run-ci-tests] Restarting adb and waiting for the emulator before the retry...');
  for (const args of [['kill-server'], ['start-server'], ['wait-for-device']]) {
    spawnSync('adb', args, { stdio: 'inherit', timeout: 120_000 });
  }
  spawnSync('adb', ['shell', 'while [ "$(getprop sys.boot_completed)" != "1" ]; do sleep 2; done'], {
    stdio: 'inherit',
    timeout: 180_000,
  });
}

rmSync(reportsDir, { recursive: true, force: true });
mkdirSync(reportsDir, { recursive: true });

let { code, output } = await runSuite();
writeFileSync(path.join(reportsDir, 'attempt-1.log'), output);

const infraPattern = INFRA_FAILURE_PATTERNS.find((pattern) => pattern.test(output));
if (code !== 0 && infraPattern) {
  console.log(`\n[run-ci-tests] Infrastructure failure detected (${infraPattern}); retrying the suite once.`);
  // Keep the first attempt's artefacts for diagnosis, then start clean.
  const firstAttemptDir = path.join(root, 'reports-attempt-1');
  rmSync(firstAttemptDir, { recursive: true, force: true });
  renameSync(reportsDir, firstAttemptDir);
  mkdirSync(reportsDir, { recursive: true });
  renameSync(firstAttemptDir, path.join(reportsDir, 'attempt-1'));
  resetAdb();
  ({ code } = await runSuite());
} else if (code !== 0) {
  console.log('\n[run-ci-tests] Test failures are not infrastructure-related; not retrying.');
}

process.exit(code);
