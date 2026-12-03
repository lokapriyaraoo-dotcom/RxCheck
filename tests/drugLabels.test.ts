import { describe, expect, it } from 'vitest';
import { getLabelName, getLabelText, normalizeSearchTerm } from '../services/drugLabels';

describe('Medicine Explorer label helpers', () => {
  it('normalizes whitespace and trims search terms', () => {
    expect(normalizeSearchTerm('  metformin   500 mg  ')).toBe('metformin 500 mg');
  });
  it('limits excessively long search terms', () => {
    expect(normalizeSearchTerm('x'.repeat(120))).toHaveLength(100);
  });
  it('prefers brand name and falls back to generic name', () => {
    expect(getLabelName({ openfda: { brand_name: ['Brand'], generic_name: ['Generic'] } })).toBe('Brand');
    expect(getLabelName({ openfda: { generic_name: ['Generic'] } })).toBe('Generic');
  });
  it('joins label sections and handles missing fields', () => {
    expect(getLabelText(['First section', 'Second section'])).toBe('First section\n\nSecond section');
    expect(getLabelText(undefined)).toBe('');
  });
});
