import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { formatValue, formatPercent, formatPerServing, MISSING_DASH, MISSING_LABEL, NOT_PRESENT_LABEL } from './format';

describe('formatValue', () => {
  it('displays actual zero with its unit', () => {
    assert.equal(formatValue(0, 'g'), '0 g');
    assert.equal(formatValue(0, 'mg'), '0 mg');
    assert.equal(formatValue(0, 'kcal'), '0 kcal');
  });

  it('displays a real value with its unit', () => {
    assert.equal(formatValue(7.8, 'g'), '7.8 g');
    assert.equal(formatValue(480, 'kcal'), '480 kcal');
  });

  it('displays an em dash for null', () => {
    assert.equal(formatValue(null, 'g'), MISSING_DASH);
  });

  it('displays an em dash for undefined', () => {
    assert.equal(formatValue(undefined, 'g'), MISSING_DASH);
  });

  it('never converts missing values to zero', () => {
    assert.notEqual(formatValue(null, 'g'), '0 g');
    assert.notEqual(formatValue(undefined, 'g'), '0 g');
  });
});

describe('formatPercent', () => {
  it('displays 0% for actual zero', () => {
    assert.equal(formatPercent(0, 2000), '0%');
  });

  it('displays a real percentage', () => {
    assert.equal(formatPercent(54, 2000), '3%');
  });

  it('displays an em dash for null', () => {
    assert.equal(formatPercent(null, 2000), MISSING_DASH);
  });

  it('displays an em dash for undefined', () => {
    assert.equal(formatPercent(undefined, 2000), MISSING_DASH);
  });

  it('never converts missing values to 0%', () => {
    assert.notEqual(formatPercent(null, 2000), '0%');
  });
});

describe('formatPerServing', () => {
  it('displays 0 for an actual zero value', () => {
    assert.equal(formatPerServing(0, 0.25, 1, 'g'), '0.0 g');
  });

  it('displays a real per-serving value', () => {
    assert.equal(formatPerServing(20, 0.25, 1, 'g'), '5.0 g');
  });

  it('displays an em dash for a null value', () => {
    assert.equal(formatPerServing(null, 0.25, 1, 'g'), MISSING_DASH);
  });

  it('displays an em dash for a null factor', () => {
    assert.equal(formatPerServing(5, null, 1, 'g'), MISSING_DASH);
  });

  it('displays an em dash for an undefined value', () => {
    assert.equal(formatPerServing(undefined, 0.25, 1, 'g'), MISSING_DASH);
  });

  it('never converts a missing value to 0.0 g', () => {
    assert.notEqual(formatPerServing(null, 0.25, 1, 'g'), '0.0 g');
  });
});

describe('missing-data labels', () => {
  it('provides a user-friendly missing-data label', () => {
    assert.equal(MISSING_LABEL, 'Not reported in available product data');
  });

  it('provides a distinct not-present label', () => {
    assert.equal(NOT_PRESENT_LABEL, 'Not present');
  });

  it('keeps missing and not-present labels different', () => {
    assert.notEqual(MISSING_LABEL, NOT_PRESENT_LABEL);
  });
});
