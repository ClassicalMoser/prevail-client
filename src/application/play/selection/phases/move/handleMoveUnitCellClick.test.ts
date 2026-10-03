import {
  createEmptyGameState,
  createUnitInstance,
  tempUnits,
} from '@classicalmoser/prevail-rules/domain';
import type {
  Coordinate,
  LegalPlayerChoiceOptions,
  UnitPlacement,
  UnitWithPlacement,
} from '@classicalmoser/prevail-rules/domain';

import type { SeatSelection } from '@application/play/selection/core/types';
import { handleMoveUnitCellClick } from './handleMoveUnitCellClick';
import { handleMoveUnitFacingClick } from './handleMoveUnitFacingClick';
import { emptyHighlightDraft } from '@application/play/selection/core/highlightDraft';
import { applyMoveUnitHighlights } from './applyMoveUnitHighlights';

const blackEquites = (coordinate: Coordinate): UnitWithPlacement => ({
  unit: createUnitInstance('black', tempUnits[0], 1),
  placement: { coordinate, facing: 'north' },
});

function moveOptions(
  units: UnitWithPlacement[],
): Extract<LegalPlayerChoiceOptions, { choiceType: 'moveUnit' }> {
  return {
    choiceType: 'moveUnit',
    expectedEventNumber: 1,
    playerSource: 'black',
    moveUnits: {
      player: 'black',
      units,
    },
  };
}

describe('unit move presentation', () => {
  it('shows facing arrows on every destination without legal cell chrome', () => {
    expect.hasAssertions();
    const origin: Coordinate = 'E-5';
    const unit = blackEquites(origin);
    const destinations: UnitPlacement[] = [
      { coordinate: origin, facing: 'north' },
      { coordinate: origin, facing: 'northEast' },
      { coordinate: 'E-4', facing: 'north' },
    ];
    const selection: SeatSelection = {
      kind: 'moveUnit',
      unit,
      destinations,
    };
    const draft = emptyHighlightDraft();
    applyMoveUnitHighlights(draft, moveOptions([unit]), selection);

    expect(draft.cells[origin]).toBe('selected');
    expect(draft.cells['E-4']).toBeUndefined();
    expect(draft.facingPickerCells.has(origin)).toBe(true);
    expect(draft.facingPickerCells.has('E-4')).toBe(true);
    expect(draft.facingPickerFacings[origin]).toStrictEqual([
      'north',
      'northEast',
    ]);
  }, 1000);

  it('clears the selected unit when its cell is clicked again', () => {
    expect.hasAssertions();
    const origin: Coordinate = 'E-5';
    const unit = blackEquites(origin);
    const selection: SeatSelection = {
      kind: 'moveUnit',
      unit,
      destinations: [{ coordinate: origin, facing: 'north' }],
    };
    const result = handleMoveUnitCellClick({
      coordinate: origin,
      options: moveOptions([unit]),
      selection,
      state: createEmptyGameState('mini'),
    });

    expect(result.selection).toMatchObject({
      kind: 'moveUnit',
      unit: undefined,
      destinations: [],
    });
  }, 1000);

  it('submits when a facing is chosen on a legal destination', () => {
    expect.hasAssertions();
    const origin: Coordinate = 'E-5';
    const dest: Coordinate = 'E-4';
    const unit = blackEquites(origin);
    const selection: SeatSelection = {
      kind: 'moveUnit',
      unit,
      destinations: [
        { coordinate: origin, facing: 'north' },
        { coordinate: dest, facing: 'north' },
      ],
    };
    const result = handleMoveUnitFacingClick({
      coordinate: dest,
      facing: 'north',
      options: moveOptions([unit]),
      selection,
    });

    expect(result.submit).toMatchObject({
      choiceType: 'moveUnit',
      to: { coordinate: dest, facing: 'north' },
      moveCommander: false,
    });
  }, 1000);
});
