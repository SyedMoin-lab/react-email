import {
  type CompatibilityCheckingResult,
  checkCompatibility,
} from './check-compatibility';

const collect = async (reactCode: string) => {
  const results: CompatibilityCheckingResult[] = [];
  const stream = await checkCompatibility(reactCode, '');
  const reader = stream.getReader();
  while (true) {
    const { done, value } = await reader.read();
    if (value) results.push(value);
    if (done) break;
  }
  return results;
};

const findHslResult = (results: CompatibilityCheckingResult[]) =>
  results.find((result) => result.entry.slug === 'css-hsl-hsla');

describe('checkCompatibility() — hsl()/hsla() detection', () => {
  it('flags background-color: hsl(...) as Outlook-incompatible', async () => {
    const results = await collect(
      "<Section style={{ backgroundColor: 'hsl(200, 50%, 50%)' }} />",
    );
    const hslResult = findHslResult(results);
    expect(hslResult).toBeDefined();
    expect(hslResult?.status).toBe('error');
    expect(hslResult?.statsPerEmailClient.outlook?.status).toBe('error');
    expect(hslResult?.entry.source).toBe('react-email');
    expect(hslResult?.entry.url).toBe(
      'https://github.com/resend/react-email/issues/2947',
    );
  });

  it('flags color: hsla(...) as Outlook-incompatible', async () => {
    const results = await collect(
      "<Section style={{ color: 'hsla(120, 100%, 50%, 0.5)' }} />",
    );
    const hslResult = findHslResult(results);
    expect(hslResult).toBeDefined();
    expect(hslResult?.status).toBe('error');
  });

  it('tolerates whitespace variations in hsl() arguments', async () => {
    const results = await collect(
      "<Section style={{ backgroundColor: 'hsl( 200 , 50% , 50% )' }} />",
    );
    expect(findHslResult(results)).toBeDefined();
  });

  it('does not flag hex or rgb() colors', async () => {
    const results = await collect(
      "<Section style={{ color: '#ff0000', backgroundColor: 'rgb(255, 0, 0)' }} />",
    );
    expect(findHslResult(results)).toBeUndefined();
  });
});

describe('checkCompatibility() with CSS units', () => {
  const findUnitResult = (
    results: CompatibilityCheckingResult[],
    unit: string,
  ) => results.find((result) => result.entry.slug === `css-unit-${unit}`);

  it('flags a unit that Outlook does not support', async () => {
    const results = await collect("<Section style={{ padding: '1.5rem' }} />");
    const remResult = findUnitResult(results, 'rem');
    expect(remResult?.status).toBe('error');
    expect(remResult?.statsPerEmailClient.outlook?.status).toBe('error');
  });

  it('finds units anywhere in the value', async () => {
    const results = await collect(
      "<Section style={{ margin: '1rem 0', height: 'calc(100vh - 20px)' }} />",
    );
    expect(findUnitResult(results, 'rem')).toBeDefined();
    expect(findUnitResult(results, 'vh')).toBeDefined();
  });

  it('does not flag px or unitless values', async () => {
    const results = await collect(
      "<Section style={{ padding: '16px 0', lineHeight: 1.5 }} />",
    );
    expect(results).toEqual([]);
  });
});
