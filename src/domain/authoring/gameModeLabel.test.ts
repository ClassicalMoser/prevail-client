import { gameModeLabel } from './gameModeLabel';

describe('gameModeLabel function', () => {
  it('names a known mode without the raw key alone', () => {
    expect.hasAssertions();
    const label = gameModeLabel('mini');

    expect(label).toBe('Mini');
  }, 1000);

  it('spaces an unknown mode instead of showing the raw key alone', () => {
    expect.hasAssertions();
    const label = gameModeLabel('futureMode');

    expect(label).toBe('Future Mode');
  }, 1000);
});
