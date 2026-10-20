import { hostedGameModeFromSelect } from './hostedGameModeFromSelect';

/** The mode `<select>` yields a string. Only mini and standard are hosted. */
describe('hosted game mode from a select', () => {
  it('keeps mini and standard and treats anything else as standard', () => {
    expect.hasAssertions();

    const mini = hostedGameModeFromSelect('mini');
    const standard = hostedGameModeFromSelect('standard');
    const other = hostedGameModeFromSelect('epic');

    expect(mini).toBe('mini');
    expect(standard).toBe('standard');
    expect(other).toBe('standard');
  }, 1000);
});
