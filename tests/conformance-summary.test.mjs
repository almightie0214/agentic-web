import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import test from 'node:test';

const disclaimer = 'Browser behavior, exact-name loader refusal, live HTTPS/CORS, consent, keys, router isolation, private context, cycles, and execution-limit enforcement remain unverified. '
  + 'demo-kit must observe duplicate-agent and wrong explicit peer-name refusal before any model call in a real browser; Node does not run the vendor loader.';

function runCli() {
  const result = spawnSync(process.execPath, ['tools/check-conformance.mjs'], {
    cwd: new URL('../', import.meta.url), encoding: 'utf8', timeout: 15_000,
  });
  assert.ifError(result.error);
  assert.equal(result.signal, null, result.stderr);
  const lines = result.stdout.replace(/\r?\n$/, '').split(/\r?\n/);
  const summary = lines.pop();
  const match = /^Static repository conformance: (PASS|FAIL)\b/.exec(summary);
  assert.ok(match, `Expected a final conformance summary, got: ${summary}\n${result.stderr}`);
  return { lines, summary, verdict: match[1], status: result.status };
}

test('CLI summary counts the printed status lines and preserves the disclaimer', () => {
  const { lines, summary, verdict } = runCli();
  const count = status => lines.filter(line => line.startsWith(`[${status}]`)).length;
  assert.equal(summary, `Static repository conformance: ${verdict} (pass ${count('pass')}, warning ${count('warning')}, fail ${count('fail')}). ${disclaimer}`);
});

test('CLI exits with 0 for a PASS summary and 1 for a FAIL summary', () => {
  const { status, verdict } = runCli();
  assert.equal(status, verdict === 'PASS' ? 0 : 1);
});
