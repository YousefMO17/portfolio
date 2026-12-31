// npm run portfolio:validate
// Content rules first, then the build, the link and leak checks, and the unit tests. Exits 1 on any problem.
// Options: --content-only (skip build, checks and tests)
import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateContent } from './lib/validate-core.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const c = async (f) => import(`../content/${f}.mjs`);
const [{ projects, categories }, { videos, videoTopics }, { series }, { roadmap }, { skillGroups, levels, stages }, { github }, { inframind }, { architectures }, { statusLabel }] =
  await Promise.all([c('projects'), c('videos'), c('series'), c('roadmap'), c('skills'), c('github'), c('inframind'), c('architectures'), import('../src/lib.mjs')]);
const { diagramModes } = await import('../src/components.mjs');
const synced = (f) => JSON.parse(readFileSync(join(ROOT, 'content/synced', f), 'utf8'));

const { errors, warnings } = validateContent({
  projects, categories, videos, videoTopics, series, roadmap, skillGroups, levels, stages, github, inframind, architectures, diagramModes,
  statuses: Object.keys(statusLabel), feed: synced('youtube.json').videos, repos: synced('github.json').repos,
  exists: (p) => existsSync(join(ROOT, 'public', p)),
});
console.log('\nContent');
errors.forEach((e) => console.log(`  ✗ ${e}`)); warnings.forEach((w) => console.log(`  ! ${w}`));
console.log(`  ${errors.length} error(s), ${warnings.length} warning(s)`);
let failed = errors.length > 0;
if (!process.argv.includes('--content-only')) {
  for (const [name, args] of [['Build', ['src/build.mjs']], ['Links, alt text and private files', ['scripts/check.mjs']], ['Unit tests', ['--test', 'tests/']]]) {
    const a = name === 'Unit tests' ? ['--test', ...['contact', 'sync', 'validate'].map((t) => `tests/${t}.test.mjs`)] : args;
    const r = spawnSync(process.execPath, a, { cwd: ROOT, encoding: 'utf8' });
    const out = (r.stdout + r.stderr).split('\n').filter((l) => /✗|Built|problem|not ok|^# (pass|fail)|^ℹ (pass|fail)|Error/.test(l));
    console.log(`\n${name}\n${out.map((l) => '  ' + l).join('\n')}`);
    if (r.status !== 0) { failed = true; console.log('  ✗ failed'); }
  }
}
console.log(failed ? '\nportfolio:validate found problems.\n' : '\nportfolio:validate passed.\n');
process.exit(failed ? 1 : 0);
