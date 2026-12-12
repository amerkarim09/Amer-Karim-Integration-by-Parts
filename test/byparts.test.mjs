import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import B from '../lib.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const libSource = readFileSync(path.join(root, 'lib.js'), 'utf8');
const pageSource = readFileSync(path.join(root, 'index.html'), 'utf8');

const near = (got, want, tol) => Math.abs(got - want) <= tol;

test('Simpson gets x squared right on 0 to 3', () => {
  assert.ok(near(B.simpson((x) => x * x, 0, 3), 9, 1e-9));
});

test('the exact and the numerical answers agree for all four products', () => {
  [['xexp', 0], ['xcos', 0], ['xsin', 0], ['xlnx', 1]].forEach((pair) => {
    const d = B.definite(pair[0], pair[1], 2);
    assert.ok(d.gap < 1e-8, pair[0] + ' gap ' + d.gap);
  });
});

test('x e to the x from 0 to 2 is e squared plus one', () => {
  const d = B.definite('xexp', 0, 2);
  assert.ok(near(d.exact, Math.E * Math.E + 1, 1e-12));
});

test('x cos x from 0 to 2 matches its antiderivative', () => {
  const d = B.definite('xcos', 0, 2);
  const want = 2 * Math.sin(2) + Math.cos(2) - 1;
  assert.ok(near(d.exact, want, 1e-12));
});

test('the two terms of the formula add back to the integral', () => {
  const t = B.terms('xexp', 0, 2);
  assert.ok(near(t.boundary, 2 * Math.E * Math.E, 1e-12));
  assert.ok(near(t.second, Math.E * Math.E - 1, 1e-12));
  assert.ok(near(t.boundary - t.second, t.exact, 1e-12));
});

test('the same holds for the logarithm product', () => {
  const t = B.terms('xlnx', 1, 2);
  assert.ok(near(t.boundary - t.second, t.exact, 1e-12));
});

test('every pair carries the four pieces of the formula', () => {
  B.pairs.forEach((pair) => {
    assert.ok(pair.u && pair.dv && pair.du && pair.v, pair.key);
    const d = B.definite(pair.key, pair.min === null ? 0 : 1, 1.5);
    assert.ok(d.u === pair.u && d.v === pair.v, pair.key);
  });
});

test('every refusal carries its Arabic message', () => {
  assert.throws(() => B.definite('xexp', 2, 1), /الحد الأعلى لازم يكون أكبر من الحد الأدنى/);
  assert.throws(() => B.definite('xexp', 1, 1), /الحد الأعلى لازم يكون أكبر من الحد الأدنى/);
  assert.throws(() => B.definite('xlnx', 0, 2), /مش معرّفة عند الصفر أو الأعداد السالبة/);
  assert.throws(() => B.definite('xlnx', -1, 2), /مش معرّفة عند الصفر أو الأعداد السالبة/);
  assert.throws(() => B.definite('nope', 0, 1), /الزوج غير معروف/);
  assert.throws(() => B.definite('xexp', 'a', 1), /حدود التكامل لازم تكون أرقام/);
});

test('the library works in a bare context with no module object', () => {
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(libSource, sandbox);
  assert.ok(sandbox.ByParts);
  assert.ok(near(sandbox.ByParts.simpson((x) => x, 0, 2), 2, 1e-9));
});

test('the page loads the same library the tests run', () => {
  const tags = pageSource.match(/<script src="lib\.js[^"]*"><\/script>/g) || [];
  assert.equal(tags.length, 1);
  assert.ok(pageSource.includes('ByParts.definite'));
  assert.ok(pageSource.includes('ByParts.terms'));
  assert.ok(pageSource.includes('ByParts.pairs'));
  assert.ok(!/total \* h \/ 3/.test(pageSource), 'the page must not carry its own Simpson rule');
  assert.ok(/[\u0600-\u06FF]/.test(libSource), 'the messages the page shows are Arabic');
});
