import type { ArmyCompositionStatus } from '@classicalmoser/prevail-rules/domain';
import { armyCompositionNotes } from './armyCompositionNotes';

// A status written by hand rather than from `getArmyCompositionStatus`, so the
// cases test how notes are made from figures. Cost is over the ceiling and the
// morale floor is unset, so a met, an unmet and an absent rule are all present.
const status: ArmyCompositionStatus = {
  cost: { value: 60, limit: 50, met: false },
  morale: { value: 4, limit: null, met: true },
  unitTypeCount: { value: 2, limit: 4, met: true },
  cardsPerInitiative: {
    value: { 1: 1, 2: 0, 3: 1, 4: 1 },
    limit: 1,
    met: false,
  },
};

describe('armyCompositionNotes function', () => {
  it('shows figures to the eye and says the state in words', () => {
    expect.hasAssertions();
    const [cost] = armyCompositionNotes(status);

    expect(cost).toStrictEqual({
      key: 'cost',
      text: 'Cost 60/50',
      label: 'Cost 60 of at most 50, not met',
      met: false,
    });
  }, 1000);

  it('leaves out the rules the mode does not set', () => {
    expect.hasAssertions();
    const keys = armyCompositionNotes(status).map((entry) => entry.key);

    expect(keys).toStrictEqual([
      'cost',
      'unitTypes',
      'commands',
      'initiative-1',
      'initiative-2',
      'initiative-3',
      'initiative-4',
    ]);
  }, 1000);

  it('counts the hand against the size the spread fixes', () => {
    expect.hasAssertions();
    const commands = armyCompositionNotes(status).find(
      (entry) => entry.key === 'commands',
    );

    expect(commands).toStrictEqual({
      key: 'commands',
      text: 'Commands 3/4',
      label: 'Commands 3 of 4, not met',
      met: false,
    });
  }, 1000);

  it('spells out initiative for assistive technology', () => {
    expect.hasAssertions();
    const second = armyCompositionNotes(status).find(
      (entry) => entry.key === 'initiative-2',
    );

    expect(second).toStrictEqual({
      key: 'initiative-2',
      text: 'Init 2: 0/1',
      label: 'Initiative 2: 0 of 1 cards, not met',
      met: false,
    });
  }, 1000);
});
