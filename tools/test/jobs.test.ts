// tools/lib/jobs.ts: the jobs CI makes from the workspaces a change affects. Run: node --test "tools/test/*.test.ts"
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { jobs, needsTemplates } from '../lib/jobs.ts';
import { changedRef } from '../lib/changed.ts';
import { ROOT, workspaces, type Workspace } from '../lib/workspaces.ts';

const ws = (dir: string, scripts: Record<string, string>): Workspace => ({
  kind: dir.startsWith('packages/') ? 'package' : dir.startsWith('games/') ? 'game' : 'lab',
  name: dir.split('/')[1]!,
  dir,
  pkgName: `@wb/${dir.split('/')[1]}`,
  description: '',
  scripts,
  uses: [],
});
const ALL = [
  ws('packages/core', { test: 'vitest run', build: 'vite build' }),
  ws('games/overworld', { test: 'x', smoke: 'y', build: 'z' }),
  ws('games/tethys', { test: 'x', build: 'z' }),
  ws('labs/quiet', { build: 'vite build' }),
];

test('everything (a push to main): one job per workspace with anything to run, in catalog order', () => {
  assert.deepEqual(jobs(ALL, null), [
    { name: 'core', dir: 'packages/core', test: true, build: true, smoke: false, boot: false },
    { name: 'overworld', dir: 'games/overworld', test: true, build: true, smoke: true, boot: true },
    { name: 'tethys', dir: 'games/tethys', test: true, build: true, smoke: false, boot: true },
    { name: 'quiet', dir: 'labs/quiet', test: false, build: true, smoke: false, boot: true },
  ]);
});

test('a package builds and tests but is never booted; a game or lab that builds is', () => {
  const [core, , , quiet] = jobs(ALL, null);
  assert.equal(core!.boot, false);
  assert.equal(quiet!.boot, true);
});

test('a pull request: only the affected ones', () => {
  assert.deepEqual(jobs(ALL, ['games/tethys']).map(j => j.name), ['tethys']);
});

test('a workspace with nothing to run makes no job, even when affected', () => {
  assert.deepEqual(jobs([ws('labs/empty', { dev: 'vite' })], ['labs/empty']), []);
});

test('the templates are tried for a shared change or a package, not for a game alone', () => {
  assert.equal(needsTemplates(null), true);
  assert.equal(needsTemplates(['packages/core', 'games/tethys']), true);
  assert.equal(needsTemplates(['games/tethys', 'labs/quiet']), false);
  assert.equal(needsTemplates([]), false);
});

test('a split suite (package.json "shards"): its tests in n jobs, -1 to -n, each told its part; the build, browser tests and boot in one named for it', () => {
  const tethys = { ...ws('games/tethys', { test: 'x', build: 'z' }), shards: 3 };
  assert.deepEqual(jobs([tethys], null), [
    { name: 'tethys', dir: 'games/tethys', test: false, build: true, smoke: false, boot: true },
    { name: 'tethys-1', dir: 'games/tethys', test: true, build: false, smoke: false, boot: false, shard: '1/3' },
    { name: 'tethys-2', dir: 'games/tethys', test: true, build: false, smoke: false, boot: false, shard: '2/3' },
    { name: 'tethys-3', dir: 'games/tethys', test: true, build: false, smoke: false, boot: false, shard: '3/3' },
  ]);
});

test('a split suite with nothing to build is only its parts; "shards" without tests, or of 1, splits nothing', () => {
  assert.deepEqual(jobs([{ ...ws('packages/slow', { test: 'x' }), shards: 2 }], null).map(j => [j.name, j.shard]), [['slow-1', '1/2'], ['slow-2', '2/2']]);
  assert.deepEqual(jobs([{ ...ws('labs/quiet', { build: 'z' }), shards: 2 }], null).map(j => j.name), ['quiet']);
  assert.deepEqual(jobs([{ ...ws('games/one', { test: 'x' }), shards: 1 }], null), [{ name: 'one', dir: 'games/one', test: true, build: false, smoke: false, boot: false }]);
});

test('split browser tests (package.json "smokeShards"): -browser-1 to -n each build and run their part; the job named for it keeps the build and boot', () => {
  const tethys = { ...ws('games/tethys', { test: 'x', build: 'z', smoke: 's' }), shards: 2, smokeShards: 2 };
  assert.deepEqual(jobs([tethys], null), [
    { name: 'tethys', dir: 'games/tethys', test: false, build: true, smoke: false, boot: true },
    { name: 'tethys-1', dir: 'games/tethys', test: true, build: false, smoke: false, boot: false, shard: '1/2' },
    { name: 'tethys-2', dir: 'games/tethys', test: true, build: false, smoke: false, boot: false, shard: '2/2' },
    { name: 'tethys-browser-1', dir: 'games/tethys', test: false, build: true, smoke: true, boot: false, smokeShard: '1/2' },
    { name: 'tethys-browser-2', dir: 'games/tethys', test: false, build: true, smoke: true, boot: false, smokeShard: '2/2' },
  ]);
  // without "shards", the tests stay in the job named for it; without browser tests, "smokeShards" splits nothing
  assert.deepEqual(jobs([{ ...ws('games/one', { test: 'x', build: 'z', smoke: 's' }), smokeShards: 2 }], null).map(j => [j.name, j.test, j.smoke, j.smokeShard]), [
    ['one', true, false, undefined],
    ['one-browser-1', false, true, '1/2'],
    ['one-browser-2', false, true, '2/2'],
  ]);
  assert.deepEqual(jobs([{ ...ws('games/two', { test: 'x', build: 'z' }), smokeShards: 3 }], null).map(j => j.name), ['two']);
});

test('browser tests in a group ("smokeGroups") are left out of a pull request that changes none of its files, and never of main', () => {
  const core = ws('packages/core', { test: 'x' });
  const game = { ...ws('games/tethys', { build: 'z', smoke: 's' }), smokeShards: 2, uses: ['@wb/core'], smokeGroups: { sky: ['src/clouds.js', 'sky/'], sea: ['src/sea.js'] } };
  const skip = (dirs: string[] | null, files: string[] | null, g: Workspace = game) => jobs([core, g], dirs, files).filter(j => j.smoke).map(j => j.smokeSkip);
  const only = ['games/tethys'];
  assert.deepEqual(skip(only, ['games/tethys/src/eel.js']), ['sky,sea', 'sky,sea'], 'neither reached');
  assert.deepEqual(skip(only, ['games/tethys/src/eel.js', 'games/tethys/src/clouds.js']), ['sea', 'sea'], 'one of its files');
  assert.deepEqual(skip(only, ['games/tethys/sky/new.js', 'games/tethys/src/sea.js']), [undefined, undefined], 'a folder, and a file');
  assert.deepEqual(skip(only, ['games/other/src/clouds.js']), ['sky,sea', 'sky,sea'], "another game's file of the same name");
  assert.deepEqual(skip(null, null), [undefined, undefined], 'main');
  assert.deepEqual(skip(null, ['tools/plan.ts', 'games/tethys/src/eel.js']), [undefined, undefined], 'a change every workspace shares');
  assert.deepEqual(skip(['packages/core', 'games/tethys'], ['packages/core/src/a.ts']), [undefined, undefined], 'a package it uses');
  assert.deepEqual(skip(only, ['games/tethys/src/eel.js'], { ...game, smokeShards: 1 }), ['sky,sea'], 'in one job');
});

test('every file that a group of browser tests watches is there: a renamed one would be left out without a word', () => {
  for (const w of workspaces()) for (const [g, files] of Object.entries(w.smokeGroups ?? {})) for (const f of files) assert.ok(existsSync(join(ROOT, w.dir, f)), `${w.dir}: ${g} watches ${f}, which is not there`);
});

test('nothing affected, no jobs', () => {
  assert.deepEqual(jobs(ALL, []), []);
});

test('--changed reads as origin/main, --changed=<ref> as that ref, nothing as null', () => {
  assert.equal(changedRef(['--changed']), 'origin/main');
  assert.equal(changedRef(['x', '--changed=origin/dev']), 'origin/dev');
  assert.equal(changedRef(['--keep']), null);
});
