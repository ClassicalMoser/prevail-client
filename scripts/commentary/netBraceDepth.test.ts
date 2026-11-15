import { netBraceDepth } from './netBraceDepth';

describe('netBraceDepth function', () => {
  it('ignores a brace inside a string', () => {
    expect.hasAssertions();
    expect(netBraceDepth("const cell = '{E-5}';")).toBe(0);
  }, 1000);

  it('ignores a brace after a line comment', () => {
    expect.hasAssertions();
    expect(netBraceDepth('run(); // opens {')).toBe(0);
  }, 1000);

  it('counts a brace that opens a body', () => {
    expect.hasAssertions();
    expect(netBraceDepth('function f() {')).toBe(1);
  }, 1000);
});
