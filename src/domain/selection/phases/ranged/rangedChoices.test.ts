import { tempUnits } from '@classicalmoser/prevail-rules/sampleValues';
import { createUnitInstance } from '@classicalmoser/prevail-rules/domain';
import type {
  Coordinate,
  LegalPlayerChoiceOptions,
  UnitWithPlacement,
} from '@classicalmoser/prevail-rules/domain';

import { handleChooseShooterCellClick } from './handleChooseShooterCellClick';
import { initialRangedSelection } from './initialSelection';

const placed = (
  side: 'white' | 'black',
  coordinate: Coordinate,
): UnitWithPlacement => ({
  unit: createUnitInstance(side, tempUnits[0], 1),
  placement: { coordinate, facing: 'north' },
});

// Two cells in one column; the tests only name the units and read their cells,
// so range and arc are not tested.
const shooter = placed('black', 'E-5');
const target = placed('white', 'C-5');

describe('handleChooseShooterCellClick and initialRangedSelection functions', () => {
  it('names the clicked unit as the one to fire', () => {
    expect.hasAssertions();
    const options: Extract<
      LegalPlayerChoiceOptions,
      { choiceType: 'chooseShooter' }
    > = {
      choiceType: 'chooseShooter',
      playerSource: 'black',
      rangedAttackers: { player: 'black', attackers: [shooter] },
    };
    const result = handleChooseShooterCellClick({
      coordinate: 'E-5',
      options,
      selection: { kind: 'idle' },
    });

    expect(result.submit).toMatchObject({
      choiceType: 'chooseShooter',
      player: 'black',
    });
  }, 1000);

  it('starts the aim with the named shooter and its legal targets', () => {
    expect.hasAssertions();
    const selection = initialRangedSelection({
      choiceType: 'performRangedAttack',
      playerSource: 'black',
      shooter,
      targets: [target],
    });

    expect(selection).toMatchObject({
      kind: 'performRangedAttack',
      attacker: shooter,
      target: undefined,
      legalUnitCoordinates: ['C-5'],
    });
  }, 1000);
});
