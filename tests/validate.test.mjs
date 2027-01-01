import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateContent } from '../scripts/lib/validate-core.mjs';

const base = (o = {}) => ({
  projects: [], categories: ['Cloud'], videos: [], videoTopics: { cloud: 'Cloud' }, series: [{ id: 's' }], skillGroups: [], levels: { applied: { stage: 'handson' } }, stages: { handson: {} },
  github: { selected: [] }, architectures: [], diagramModes: ['conceptual', 'implemented'], statuses: ['completed'], feed: [], repos: {}, exists: () => true, ...o });
const project = (o) => ({ id: 'P', slug: 'p', title: 't', subtitle: 's', summary: 's', tier: 'small', tags: ['Cloud'], status: 'completed', evidence: 'verified', ...o });
const has = (o, re) => assert.ok(validateContent(base(o)).errors.some((e) => re.test(e)), `expected an error matching ${re}`);

test('valid content passes', () => assert.deepEqual(validateContent(base({ projects: [project()] })).errors, []));
test('a planned project cannot be published', () => {
  has({ projects: [project({ status: 'planned' })] }, /unknown status "planned"/);
  has({ projects: [project({ evidence: 'concept' })] }, /cannot be published/);
});
test('duplicates and unknown references are reported', () => {
  has({ projects: [project(), project()] }, /used twice/);
  has({ projects: [project({ diagram: { mode: 'conceptual', nodes: [{ id: 'a' }], edges: [['a', 'b']] } })] }, /unknown node "b"/);
});
test('a published video needs a URL and a date', () => {
  const v = { id: 'v', kind: 'short', series: 's', topic: 'cloud', status: 'published', title: 'a', titleAr: 'ب', poster: '/p' };
  has({ videos: [v] }, /need a public URL/); has({ videos: [{ ...v, youtube: 'u' }] }, /need a date/);
});
test('hands-on skills need evidence', () => has({ skillGroups: [{ skills: [{ name: 'X', level: 'applied' }] }] }, /need evidence/));
