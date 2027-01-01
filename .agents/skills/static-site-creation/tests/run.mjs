#!/usr/bin/env node
/** tests/run.mjs — every test of this skill once, in groups side by side. Exit 0 = all pass. */
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const only = (f, p) => [f, `--test-name-pattern=${p}`];
const named = ['^plan refused: [a-e]', '^plan refused: [^a-e]', '^not DONE: [a-l]', '^not DONE: [^a-l]', '^validate.sh: a', '^validate.sh: u', '^validate.ps1: a', '^validate.ps1: u', '^the user asked'];
const GROUPS = [...named.map((p) => only('contract', p)), ['contract', `--test-skip-pattern=${named.join('|')}`],   // the rest, so none is left out
  only('version', '^done:'), only('version', '^done is'), ['version', '--test-skip-pattern=^done'], ['isolation'], ['sync']];
// the gates build three apps each: start them first
GROUPS.sort((a, b) => /validate\.(sh|ps1): /.test(b[1]) - /validate\.(sh|ps1): /.test(a[1]));
let next = 0, fail = 0; const total = { tests: 0, pass: 0, skipped: 0 };
const work = async () => {
  while (next < GROUPS.length) {
    const [file, ...args] = GROUPS[next++];
    await new Promise((end) => {
      const p = spawn(process.execPath, ['--test', '--test-reporter=tap', ...args, join(HERE, `${file}.test.mjs`)]); let out = '';
      p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { out += d; });
      p.on('close', (code) => {
        for (const k of Object.keys(total)) total[k] += Number(out.match(new RegExp(`^# ${k} (\\d+)`, 'm'))?.[1] ?? 0);
        if (code !== 0) { fail++; console.log(`FAIL ${file} ${args.join(' ')}\n${out}`); }
        end();
      });
    });
  }
};
await Promise.all(Array.from({ length: 8 }, work));
console.log(`${total.tests} tests, ${total.pass} passed, ${total.skipped} skipped${fail ? `, ${fail} group(s) FAILED` : ''}`);
process.exit(fail ? 1 : 0);
