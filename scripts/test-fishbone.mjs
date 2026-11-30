import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../static/fishbone-utils.js', import.meta.url), 'utf8');
const { LAB_DATA, FISHBONE_DIAGRAMS, PORTRAIT_FISHBONE_DIAGRAMS, getCategoryOrder, getFillInResultsBreakdown } = runInNewContext(
  `${source}\n({ LAB_DATA, FISHBONE_DIAGRAMS, PORTRAIT_FISHBONE_DIAGRAMS, getCategoryOrder, getFillInResultsBreakdown })`
);

function isCorrect(input, expected) {
  return getFillInResultsBreakdown([input], [expected]).details[0].correct;
}

test('each of the 32 labs has a distinct place in desktop and portrait diagrams', () => {
  let total = 0;
  for (const category of getCategoryOrder()) {
    const { labs } = LAB_DATA[category];
    for (const diagrams of [FISHBONE_DIAGRAMS, PORTRAIT_FISHBONE_DIAGRAMS]) {
      const { positions } = diagrams[category];
      assert.equal(positions.length, labs.length, category);
      assert.equal(new Set(positions.map(position => position.join(','))).size, labs.length, category);
    }
    total += labs.length;
  }
  assert.equal(total, 32);
});

test('a range answer needs both correct endpoints and accepts the displayed unit', () => {
  const expected = '0.0-0.3 mg/dL';
  assert.ok(isCorrect('0 to 0.30 mg/dL', expected));
  assert.ok(isCorrect('0–.3', expected));
  assert.ok(isCorrect('5,000-10,000/mm³', '5,000-10,000/mm³'));
  assert.equal(isCorrect('0.0-0.5', expected), false);
  assert.equal(isCorrect('0.0', expected), false);
  assert.equal(isCorrect('0.0-0.3 g/dL', expected), false);
  assert.equal(isCorrect('unknown', expected), false);
});

test('D-dimer grading checks the cutoff direction, value and unit', () => {
  const expected = '≤500 ng/mL FEU';
  assert.ok(isCorrect('<= 500', expected));
  assert.ok(isCorrect('≤500.0 ng/mL FEU', expected));
  assert.equal(isCorrect('>=500', expected), false);
  assert.equal(isCorrect('500', expected), false);
  assert.equal(isCorrect('<=501', expected), false);
  assert.equal(isCorrect('<=500 ng/mL DDU', expected), false);
});
