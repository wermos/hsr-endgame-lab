/**
 * Run provenance (review F-14, validation rule V5): every run JSON records what produced it, so a result can be reproduced or
 * retired: the framework and NouSR commits (with a dirty flag), the Fribbels kernel commit, the datamine commit of the stage
 * files it read, the export's file name, the command line and the effective options (defaults included), Node's version and
 * the time. No absolute path is written (CLAUDE.md: outputs record paths relative to the repo; the export by file name only).
 * Plain Node (no NouSR imports), so `node --test provenance.test.ts` runs it.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { basename, dirname, isAbsolute, join, relative, resolve } from 'node:path'
import { isMainThread } from 'node:worker_threads'

/** The parent repository's root: the first folder up from this module (source or dist/ bundle) that holds tools/nousr. */
export function findRepo(start: string): string {
  for (let d = resolve(start); ; d = dirname(d)) {
    if (existsSync(join(d, 'tools', 'nousr'))) return d
    if (dirname(d) === d) throw new Error(`provenance: no tools/nousr above ${start}`)
  }
}
export const REPO = findRepo(import.meta.dirname)

export interface Commit {
  commit: string
  dirty: boolean
}

export interface Provenance {
  /** ISO time the run was written. */
  made: string
  /** The framework and NouSR commits when the run started (`COMMITS_AT_START`). */
  framework: Commit
  nousr: Commit
  /** Fribbels' optimizer (the damage kernel), NouSR's submodule `vendor/hsr-optimizer`. */
  kernel: Commit
  /** Datamine commit(s) named in the stage files' `source` (DimbreathBot/TurnBasedGameData @ <commit>), one per distinct commit. */
  datamine: string[]
  /** The export's file name (never its folder: personal path). */
  export: string
  /** The command line after `node dist/optimize.js`, paths made repo-relative. */
  args: string[]
  /** The effective options of the run, defaults included (e.g. pfScore, mocScore, noiseK). */
  options: Record<string, unknown>
  node: string
}

/** HEAD and whether the working tree differs (`git status --porcelain` not empty); 'unknown' when git cannot answer. */
export function gitCommit(dir: string): Commit {
  try {
    const commit = execFileSync('git', ['-C', dir, 'rev-parse', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
    const dirty =
      execFileSync('git', ['-C', dir, 'status', '--porcelain', '--untracked-files=no'], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      }).trim() !== ''
    return { commit, dirty }
  } catch {
    return { commit: 'unknown', dirty: true }
  }
}

/** Distinct datamine commits named in these stage files' `source` field; a file without one is listed as 'unknown <id>'. */
export function datamineOf(stageFiles: string[]): string[] {
  const out = new Set<string>()
  for (const f of stageFiles) {
    const src = existsSync(f) ? (JSON.parse(readFileSync(f, 'utf8').replace(/^﻿/, '')) as { source?: string }).source : undefined
    const m = src && /@\s*([0-9a-f]{7,40})\b/.exec(src)
    out.add(m ? m[1] : `unknown ${basename(f)}`)
  }
  return [...out].sort()
}

/** An argument that is an absolute path becomes repo-relative (forward slashes) when inside the repo, else its file name. */
export function portableArg(a: string, root = REPO): string {
  if (!isAbsolute(a) && !/^[A-Za-z]:[\\/]/.test(a)) return a
  const r = relative(root, a)
  return r && !r.startsWith('..') && !isAbsolute(r) ? r.split(/[\\/]/).join('/') : basename(a)
}

/** Option values made portable: a string that is a path (or a comma list of paths) loses its folder outside the repo. */
export function portableOptions(o: Record<string, unknown>, root = REPO): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(o).map(([k, v]) => [
      k,
      typeof v === 'string'
        ? v
            .split(',')
            .map(x => portableArg(x, root))
            .join(',')
        : v,
    ]),
  )
}

const commitsNow = () => {
  const nousr = join(REPO, 'tools/nousr')
  return { framework: gitCommit(REPO), nousr: gitCommit(nousr), kernel: gitCommit(join(nousr, 'vendor/hsr-optimizer')) }
}
/**
 * The commits when this module loaded, i.e. when the run started (2026-12-26: read at write time, a run of an hour recorded a NouSR
 * commit made while it ran, not the one its bundle was built from). Main thread only: workers load the bundle for every pool.
 */
const COMMITS_AT_START = isMainThread ? commitsNow() : undefined

export function provenance(o: { exportPath: string; stageFiles: string[]; options: Record<string, unknown>; argv?: string[] }): Provenance {
  return {
    made: new Date().toISOString(),
    ...(COMMITS_AT_START ?? commitsNow()),
    datamine: datamineOf(o.stageFiles),
    export: basename(o.exportPath),
    args: (o.argv ?? process.argv.slice(2)).map(a =>
      a
        .split(',')
        .map(x => portableArg(x))
        .join(','),
    ),
    options: portableOptions(o.options),
    node: process.version,
  }
}

/** The stage files of a period's nodes (`<prefix>-node1..N.json` in `dir`: NouSR's STAGE_DIR). */
export const stageFilesOf = (dir: string, prefix: string, nodes = 3): string[] =>
  Array.from({ length: nodes }, (_, n) => join(dir, `${prefix}-node${n + 1}.json`))
