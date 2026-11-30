import { formatCop, parseCop } from './money';

describe('formatCop', () => {
  it.each([
    [0, '$0'],
    [950, '$950'],
    [120000, '$120.000'],
    [1500000, '$1.500.000'],
    [10000000, '$10.000.000'],
  ])('formats %d as %s', (value, expected) => {
    expect(formatCop(value)).toBe(expected);
  });
});

describe('parseCop', () => {
  it.each([
    ['120.000', 120000],
    ['$ 1.500.000', 1500000],
    ['80000', 80000],
    ['', null],
    ['abc', null],
  ])('parses %s', (input, expected) => {
    expect(parseCop(input)).toBe(expected);
  });
});
