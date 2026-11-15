import { commandTypeChoices } from './authoringChoices';

/** An author picks from rules values shown in words, never as keys. */
describe('commandTypeChoices list', () => {
  it('labels a camelCase rules key in words and keeps the key as the value', () => {
    expect.hasAssertions();
    const ranged = commandTypeChoices.find(
      (choice) => choice.value === 'rangedAttack',
    );

    expect(ranged).toStrictEqual({
      value: 'rangedAttack',
      label: 'Ranged attack',
    });
  }, 1000);
});
