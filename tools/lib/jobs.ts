// tools/lib/jobs.ts — CI's jobs for a set of workspaces: one per workspace with anything to run, in catalog order, each
// with its tests, its build, its browser tests and (for a game or lab) its boot check. A workspace whose package.json
// has "shards": n gets its tests split across n jobs, <name>-1 … <name>-n, each given SHARD=k/n, and its build, browser
// tests and boot in a job of its own named for it. "smokeShards": n does the same for its browser tests: <name>-browser-1
// … -n, each building and running `npm run smoke` with SHARD=k/n, and the job named for it keeps the build and the boot
// (Tethys, 27 Nov 2026: its browser tests took 31 of the job's 45 minutes in a row, and a slow runner cancelled a good
// pull request). "smokeGroups" names browser tests that a pull request leaves out when it changes none of the files they watch
// (docs/decisions.md, 36). Pure: tools/plan.ts decides which workspaces and writes the matrix.
import type { Workspace } from './workspaces.ts';

export interface Job {
  /** the check's name on the pull request: the workspace's folder name, with -k for one part of a split suite */
  name: string;
  dir: string;
  test: boolean;
  build: boolean;
  smoke: boolean;
  /** boot the build in headless Chromium (tools/look.ts): games and labs that build */
  boot: boolean;
  /** `k/n`: this job runs the k-th of n parts of the tests (package.json "shards"), passed to them as SHARD */
  shard?: string;
  /** `k/n`: this job runs the k-th of n parts of the browser tests (package.json "smokeShards"), passed to them as SHARD */
  smokeShard?: string;
  /** the groups of browser tests this pull request leaves out (package.json "smokeGroups"), with commas, passed to them as SMOKE_SKIP */
  smokeSkip?: string;
}

/**
 * the groups of a workspace's browser tests that these changed files cannot reach. None when everything runs (`dirs` or `files`
 * null: main, or a change shared by every workspace), and none when a package it uses is among the changed.
 */
export function skipped(w: Workspace, all: Workspace[], dirs: string[] | null, files: string[] | null): string[] {
  if (!w.smokeGroups || dirs === null || files === null) return [];
  if (all.some(u => dirs.includes(u.dir) && w.uses.includes(u.pkgName))) return [];
  const mine = files.filter(f => f.startsWith(w.dir + '/')).map(f => f.slice(w.dir.length + 1));
  return Object.keys(w.smokeGroups).filter(g => !mine.some(f => w.smokeGroups![g]!.some(p => (p.endsWith('/') ? f.startsWith(p) : f === p))));
}

/** the jobs for these workspaces (null: all of them), leaving out any with nothing to run; `files`: what a pull request changed */
export function jobs(all: Workspace[], dirs: string[] | null, files: string[] | null = null): Job[] {
  return all
    .filter(w => dirs === null || dirs.includes(w.dir))
    .flatMap(w => {
      const job: Job = {
        name: w.name,
        dir: w.dir,
        test: !!w.scripts.test,
        build: !!w.scripts.build,
        smoke: !!w.scripts.smoke,
        boot: w.kind !== 'package' && !!w.scripts.build,
      };
      const n = w.shards ?? 1,
        m = job.smoke ? (w.smokeShards ?? 1) : 1,
        skip = job.smoke ? skipped(w, all, dirs, files).join(',') : '';
      const parts: Job[] = job.test && n > 1
        ? Array.from({ length: n }, (_, i) => ({
            name: `${w.name}-${i + 1}`,
            dir: w.dir,
            test: true,
            build: false,
            smoke: false,
            boot: false,
            shard: `${i + 1}/${n}`,
          }))
        : [];
      const browsers: Job[] = m > 1
        ? Array.from({ length: m }, (_, i) => ({
            name: `${w.name}-browser-${i + 1}`,
            dir: w.dir,
            test: false,
            build: !!w.scripts.build,
            smoke: true,
            boot: false,
            smokeShard: `${i + 1}/${m}`,
            ...(skip ? { smokeSkip: skip } : {}),
          }))
        : [];
      if (skip && !browsers.length) job.smokeSkip = skip;
      if (!parts.length && !browsers.length) return [job];
      return [{ ...job, test: job.test && !parts.length, smoke: job.smoke && !browsers.length }, ...parts, ...browsers];
    })
    .filter(j => j.test || j.build || j.smoke);
}

/** whether the templates must be tried: the change is shared (null), or reaches a package, which the templates import */
export function needsTemplates(dirs: string[] | null): boolean {
  return dirs === null || dirs.some(d => d.startsWith('packages/'));
}
