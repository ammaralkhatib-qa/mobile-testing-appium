// Writes a Markdown summary of the JUnit results to $GITHUB_STEP_SUMMARY (or stdout locally).
import { appendFileSync, existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const junitDir = path.resolve(import.meta.dirname, '..', process.argv[2] ?? 'reports/tests/junit');
const title = process.argv[3] ?? 'Android test results';

const attr = (tag, name) => Number(tag.match(new RegExp(`\\s${name}="(\\d+)"`))?.[1] ?? 0);

const rows = [];
const totals = { tests: 0, failures: 0, errors: 0, skipped: 0 };

if (existsSync(junitDir)) {
  for (const file of readdirSync(junitDir).filter((f) => f.endsWith('.xml'))) {
    const xml = readFileSync(path.join(junitDir, file), 'utf8');
    for (const [tag] of xml.matchAll(/<testsuite\s[^>]*>/g)) {
      const suite = {
        name: tag.match(/\sname="([^"]*)"/)?.[1] ?? file,
        tests: attr(tag, 'tests'),
        failures: attr(tag, 'failures'),
        errors: attr(tag, 'errors'),
        skipped: attr(tag, 'skipped'),
      };
      if (suite.tests === 0) continue;
      rows.push(suite);
      for (const key of Object.keys(totals)) totals[key] += suite[key];
    }
  }
}

const passed = totals.tests - totals.failures - totals.errors - totals.skipped;
const lines = [
  `## ${title}`,
  '',
  rows.length === 0
    ? 'No JUnit results found.'
    : `**${passed} passed**, ${totals.failures + totals.errors} failed, ${totals.skipped} skipped (${totals.tests} tests)`,
  '',
];
if (rows.length > 0) {
  lines.push('| Suite | Tests | Failed | Skipped |', '| --- | ---: | ---: | ---: |');
  for (const s of rows) lines.push(`| ${s.name} | ${s.tests} | ${s.failures + s.errors} | ${s.skipped} |`);
}

const markdown = `${lines.join('\n')}\n`;
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, markdown);
} else {
  console.log(markdown);
}
