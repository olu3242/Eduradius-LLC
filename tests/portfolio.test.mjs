import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { initiatives, STAGES, portfolioStep } from '../components/marketing/portfolio-data.ts';

test('all sixteen initiatives are unique and have public-facing descriptions and stages', () => {
  assert.equal(initiatives.length, 16);
  assert.equal(new Set(initiatives.map(p => p.id)).size, 16);
  assert.deepEqual(STAGES.map(stage => initiatives.filter(p => p.stage === stage).length), [2, 11, 3]);
  for (const p of initiatives) {
    assert.match(p.id, /^[a-z0-9-]+$/);
    assert.ok(p.name && p.sector && p.description && p.focus && STAGES.includes(p.stage));
  }
});
test('only local brand assets are referenced and nine product files exist', () => {
  const marks = initiatives.flatMap(p => p.brand.kind === 'image' ? [p.brand.src] : []);
  assert.equal(new Set(marks.filter(p => p.startsWith('/brand/portfolio/'))).size, 9);
  for (const mark of marks) {
    assert.match(mark, /^\/brand\/(portfolio|refresh-v2)\/[a-z0-9.-]+\.(svg|png)$/);
    if (mark.startsWith('/brand/portfolio/')) assert.ok(existsSync(new URL('../public' + mark, import.meta.url)), mark);
  }
  assert.deepEqual(initiatives.filter(p=>p.brand.kind==='text').map(p=>p.id), ['gold-rush','portledger']);
});
test('spotlight clamps at both ends and moves deterministically', () => {
  assert.equal(portfolioStep(0, -1), 0);
  assert.equal(portfolioStep(0, 1), 1);
  assert.equal(portfolioStep(15, 1), 15);
  assert.equal(portfolioStep(15, -1), 14);
});
test('homepage retains prior sections and wires portfolio briefing context', () => {
  const page = readFileSync(new URL('../app/page.tsx',import.meta.url),'utf8');
  for (const id of ['about','approach','capabilities','teaming','insights','readiness-kit']) assert.ok(page.includes('id="' + id + '"'), id);
  assert.match(page, /\['Portfolio', 'portfolio'\]/);
  assert.match(page, /<ProductPortfolio onRequest=\{name => request\('Project briefing', 'Portfolio initiative: ' \+ name\)\}/);
});
