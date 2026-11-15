import {
  commitSubjectFromState,
  commitSubjectText,
} from './commitSubjectFromState';
import type { CommitUnit } from './commitSubjectFromState';

// Plain value objects are enough: the sentence reads only a unit's name, side
// and space, never a rules `UnitInstance`.
const mine: CommitUnit = {
  name: 'Legion',
  playerSide: 'white',
  coordinate: 'B-3',
};
const theirs: CommitUnit = {
  name: 'Velites',
  playerSide: 'black',
  coordinate: 'C-2',
};

describe('commitSubjectText function', () => {
  it('names a move from the mover', () => {
    expect.hasAssertions();

    expect(commitSubjectText({ kind: 'movement', mover: mine }, 'white')).toBe(
      'Your Legion at B-3 is moving',
    );
  }, 1000);

  it('reads an enemy shot at your unit from your seat', () => {
    expect.hasAssertions();

    const text = commitSubjectText(
      { kind: 'rangedDefense', shooter: theirs, target: mine },
      'white',
    );

    expect(text).toBe('Enemy Velites at C-2 is shooting your Legion at B-3');
  }, 1000);

  it('names an enemy shooter alone, before any target is chosen', () => {
    expect.hasAssertions();

    const text = commitSubjectText(
      { kind: 'rangedAttack', shooter: theirs },
      'white',
    );

    expect(text).toBe('Enemy Velites at C-2 is taking a shot');
  }, 1000);

  it('names both sides of a melee', () => {
    expect.hasAssertions();

    const text = commitSubjectText(
      { kind: 'melee', location: 'B-3', units: [mine, theirs] },
      'white',
    );

    expect(text).toBe('Melee at B-3: your Legion against enemy Velites');
  }, 1000);

  it('has nothing to say without a game state', () => {
    expect.hasAssertions();

    expect(
      commitSubjectFromState(undefined, 'commitToMovement', 'white'),
    ).toBeUndefined();
  }, 1000);
});
