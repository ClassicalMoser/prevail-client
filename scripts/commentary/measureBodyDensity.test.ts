import { measureBodyDensity } from './measureBodyDensity';

describe('measureBodyDensity function', () => {
  it('counts a JSX comment line as a comment, not as code that opens a body', () => {
    expect.hasAssertions();
    const text = [
      'function view() {',
      '  return (',
      '    <div>',
      '      {/* why this row is here */}',
      '      <span />',
      '    </div>',
      '  );',
      '}',
    ].join('\n');

    expect(measureBodyDensity(text)).toStrictEqual({ code: 6, comments: 1 });
  }, 1000);

  it('keeps a multi-line JSX comment in the comment count until it closes', () => {
    expect.hasAssertions();
    const text = [
      'function view() {',
      '  return (',
      '    <div>',
      '      {/* first line',
      '          second line */}',
      '      <span />',
      '    </div>',
      '  );',
      '}',
    ].join('\n');

    expect(measureBodyDensity(text)).toStrictEqual({ code: 6, comments: 2 });
  }, 1000);
});
