import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { initiatives, STAGES, portfolioStep } from '../components/marketing/portfolio-data.ts';

test('exactly five approved initiatives have public-facing descriptions and stages', () => {
  assert.equal(initiatives.length, 5);
  assert.deepEqual(initiatives.map(p => p.id), ['fido','cybergents','assurapay','i-way','foodify']);
  assert.deepEqual(STAGES.map(stage => initiatives.filter(p => p.stage === stage).length), [2, 3]);
  for (const p of initiatives) {
    assert.match(p.id, /^[a-z0-9-]+$/);
    assert.ok(p.name && p.sector && p.description && p.focus && STAGES.includes(p.stage));
  }
});
test('only the four approved local brand assets and the original Foodify mark are referenced', () => {
  const marks = initiatives.flatMap(p => p.brand.kind === 'image' ? [p.brand.src] : []);
  assert.deepEqual(marks, ['/brand/portfolio/fido.png','/brand/portfolio/cybergents.svg','/brand/portfolio/assurapay.png','/brand/portfolio/i-way.svg']);
  for (const mark of marks) {
    assert.match(mark, /^\/brand\/(portfolio|refresh-v2)\/[a-z0-9.-]+\.(svg|png)$/);
    if (mark.startsWith('/brand/portfolio/')) assert.ok(existsSync(new URL('../public' + mark, import.meta.url)), mark);
  }
  assert.deepEqual(readdirSync(new URL('../public/brand/portfolio/',import.meta.url)).sort(), ['assurapay.png','cybergents.svg','fido.png','i-way.svg']);
  assert.deepEqual(initiatives.filter(p=>p.brand.kind==='native').map(p=>[p.id,p.brand.mark]), [['foodify','foodify']]);
});
test('spotlight clamps at both ends and moves deterministically', () => {
  assert.equal(portfolioStep(0, -1), 0);
  assert.equal(portfolioStep(0, 1), 1);
  assert.equal(portfolioStep(4, 1), 4);
  assert.equal(portfolioStep(4, -1), 3);
});
test('homepage retains prior sections and wires portfolio briefing context', () => {
  const page = readFileSync(new URL('../app/page.tsx',import.meta.url),'utf8');
  for (const id of ['about','approach','capabilities','teaming','insights','readiness-kit']) assert.ok(page.includes('id="' + id + '"'), id);
  assert.match(page, /\['Portfolio', 'portfolio'\]/);
  assert.match(page, /<ProductPortfolio onRequest=\{name => request\('Project briefing', 'Portfolio initiative: ' \+ name\)\}/);
});
