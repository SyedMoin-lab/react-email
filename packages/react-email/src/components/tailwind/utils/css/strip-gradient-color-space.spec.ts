import { generate, parse } from 'css-tree';
import { stripGradientColorSpace } from './strip-gradient-color-space.js';

const strip = (value: string) => {
  const ast = parse(value, { context: 'value' });
  stripGradientColorSpace(ast);
  return generate(ast);
};

describe('stripGradientColorSpace()', () => {
  it.each([
    [
      'linear-gradient(to right in oklab, red 0%, blue 100%)',
      'linear-gradient(to right,red 0%,blue 100%)',
    ],
    [
      'linear-gradient(in oklch longer hue to right, red, blue)',
      'linear-gradient(to right,red,blue)',
    ],
    ['radial-gradient(in oklab, red, blue)', 'radial-gradient(red,blue)'],
    [
      'conic-gradient(from 45deg in oklch longer hue, red, blue)',
      'conic-gradient(from 45deg,red,blue)',
    ],
    [
      'repeating-linear-gradient(45deg in srgb, red, blue)',
      'repeating-linear-gradient(45deg,red,blue)',
    ],
  ])('turns %s into %s', (value, expected) => {
    expect(strip(value)).toBe(expected);
  });

  it.each([
    'linear-gradient(to right,red,blue)',
    'linear-gradient(red,blue)',
    'url(in.png)',
  ])('leaves %s as it is', (value) => {
    expect(strip(value)).toBe(value);
  });
});
