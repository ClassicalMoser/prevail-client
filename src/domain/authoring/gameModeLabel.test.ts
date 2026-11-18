import { gameModeLabel } from './gameModeLabel';

describe('gameModeLabel function', () => {
  it("names a mode in the game's words", () => {
    expect.hasAssertions();
    const label = gameModeLabel('mini');

    expect(label).toBe('Mini');
  }, 1000);
});
