import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateContent } from '../scripts/lib/validate-core.mjs';

const base = (o = {}) => ({
  projects: [], categories: ['Cloud'], videos: [], videoTopics: { cloud: 'Cloud' }, series: [{ id: 's' }], roadmap: { months: ['Jan', 'Feb'], tracks: [], done: [] }, skillGroups: [], levels: { applied: { stage: 'handson' } }, stages: { handson: {} },
  github: { selected: [] }, inframind: {}, architectures: [], diagramModes: ['proposed', 'implemented'], statuses: ['planned', 'completed'], feed: [], repos: {}, exists: () => true, ...o });
const project = (o) => ({ id: 'P', slug: 'p', title: 't', subtitle: 's', summary: 's', tier: 'small', tags: ['Cloud'], status: 'planned', evidence: 'concept', ...o });
const has = (o, re) => assert.ok(validateContent(base(o)).errors.some((e) => re.test(e)), `expected an error matching ${re}`);

test('valid content passes', () => assert.deepEqual(validateContent(base({ projects: [project()] })).errors, []));
test('a planned project cannot show results, screenshots or a repository', () => {
  has({ projects: [project({ results: [{}] })] }, /cannot have "results"/);
  has({ projects: [project({ screens: [{ src: 'x', alt: 'a' }] })] }, /cannot have "screens"/);
  has({ projects: [project({ links: [{ href: 'https://github.com/x', label: 'r' }] })] }, /cannot have repository/);
});
test('duplicates and unknown references are reported', () => {
  has({ projects: [project(), project()] }, /used twice/);
  has({ projects: [project({ diagram: { mode: 'proposed', nodes: [{ id: 'a' }], edges: [['a', 'b']] } })] }, /unknown node "b"/);
});
test('a published video needs a URL and a date', () => {
  const v = { id: 'v', kind: 'short', series: 's', topic: 'cloud', status: 'published', title: 'a', titleAr: 'ب', poster: '/p' };
  has({ videos: [v] }, /need a public URL/); has({ videos: [{ ...v, youtube: 'u' }] }, /need a date/);
});
test('roadmap status must match the project', () => has({ projects: [project()], roadmap: { months: ['Jan'], done: [], tracks: [{ items: [{ title: 'P', href: '/projects/p/', status: 'completed', window: [1, 1] }] }] } }, /but the project says "planned"/));
test('hands-on skills need evidence', () => has({ skillGroups: [{ skills: [{ name: 'X', level: 'applied' }] }] }, /need evidence/));
