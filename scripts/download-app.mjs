// Downloads the pinned My Demo App APK into apps/ and verifies its SHA-256.
// The APK (~18 MB) is never committed; CI caches the apps/ folder by version.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const app = JSON.parse(readFileSync(path.join(root, 'app.config.json'), 'utf8'));
const target = path.join(root, 'apps', app.apkFile);

const sha256 = (buffer) => createHash('sha256').update(buffer).digest('hex');

function verify(buffer) {
  const actual = sha256(buffer);
  if (app.sha256 && actual !== app.sha256) {
    throw new Error(`Checksum mismatch for ${app.apkFile}: expected ${app.sha256}, got ${actual}`);
  }
  return actual;
}

if (existsSync(target)) {
  verify(readFileSync(target));
  console.log(`APK already present and verified: ${path.relative(root, target)}`);
  process.exit(0);
}

console.log(`Downloading ${app.downloadUrl}`);
const response = await fetch(app.downloadUrl, { redirect: 'follow' });
if (!response.ok) {
  throw new Error(`Download failed: HTTP ${response.status} ${response.statusText}`);
}
const buffer = Buffer.from(await response.arrayBuffer());
const digest = verify(buffer);

mkdirSync(path.dirname(target), { recursive: true });
writeFileSync(target, buffer);
console.log(`Saved ${path.relative(root, target)} (${(buffer.length / 1024 / 1024).toFixed(1)} MB, sha256 ${digest})`);
