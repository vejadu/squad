/**
 * Source-analysis regression tests for the `--board-owner` CLI flag.
 *
 * Guards against parsing/help-text regressions for the flag added in PR #1087
 * (issue #1079). Mirrors the source-analysis style of cli-command-wiring.test.ts
 * — we read the cli-entry.ts source directly to assert flag plumbing and help
 * text are present, without needing to spawn the CLI.
 */

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const CLI_ENTRY = join(process.cwd(), 'packages', 'squad-cli', 'src', 'cli-entry.ts');
const source = readFileSync(CLI_ENTRY, 'utf-8');

describe('cli-entry --board-owner flag wiring (PR #1087, issue #1079)', () => {
  it('documents --board-owner in the watch help text', () => {
    expect(source).toMatch(/--board-owner\s+X\b[^\n]*default\s+@me/i);
  });

  it('parses --board-owner from argv and threads it into board capability config', () => {
    // Look for the argv lookup …
    expect(source).toContain("args.indexOf('--board-owner')");
    // … and the resulting assignment into capabilities.board.owner.
    expect(source).toMatch(/owner:\s*args\[boardOwnerIdx\s*\+\s*1\]/);
  });

  it('lists --board-owner as a known value-flag so its argument is not treated as positional', () => {
    // The knownValueFlags Set is used to skip flag-values when scanning for
    // positional args like prompts. Missing entries cause the value (e.g. the
    // org name) to be misclassified as a prompt.
    const valueFlagsBlock = source.match(/const knownValueFlags = new Set\(\[([\s\S]*?)\]\);/);
    expect(valueFlagsBlock, 'knownValueFlags Set not found in cli-entry.ts').not.toBeNull();
    expect(valueFlagsBlock![1]).toContain("'--board-owner'");
  });

  it('respects an explicit --no-board: --board-owner must not re-enable a disabled capability', () => {
    // Both --board-project and --board-owner should be guarded against
    // overwriting `capabilities['board'] = false` set by --no-board.
    // We check for the runtime guard rather than an exact string so the
    // implementation can refactor without breaking this test.
    const boardOwnerBlock = source.match(
      /args\.indexOf\('--board-owner'\)[\s\S]{0,400}?capabilities\['board'\]\s*=/,
    );
    expect(boardOwnerBlock, '--board-owner parsing block not found').not.toBeNull();
    expect(boardOwnerBlock![0]).toMatch(/capabilities\['board'\]\s*!==\s*false/);

    const boardProjectBlock = source.match(
      /args\.indexOf\('--board-project'\)[\s\S]{0,400}?capabilities\['board'\]\s*=/,
    );
    expect(boardProjectBlock, '--board-project parsing block not found').not.toBeNull();
    expect(boardProjectBlock![0]).toMatch(/capabilities\['board'\]\s*!==\s*false/);
  });
});
