import type {
  PlayerSide,
  UnitFacing,
} from '@classicalmoser/prevail-rules/domain';

import { boardCellAccessibleName } from './boardCellAccessibleName';

describe('boardCellAccessibleName function', () => {
  it('names an empty cell by its board coordinate without the hyphen', () => {
    expect.hasAssertions();
    const name = boardCellAccessibleName({
      coordinate: 'E-5',
      units: [],
    });

    expect(name).toBe('E5');
  }, 1000);

  it('names a unit cell with facing and legal-move state', () => {
    expect.hasAssertions();
    const facing: UnitFacing = 'north';
    const name = boardCellAccessibleName({
      coordinate: 'C-4',
      units: [{ label: 'White Velites', facing }],
      highlight: 'legal',
    });

    expect(name).toBe('C4, White Velites facing north, legal move');
  }, 1000);

  it('names a unit the support check has not yet placed as unsupported', () => {
    expect.hasAssertions();
    const facing: UnitFacing = 'south';
    const name = boardCellAccessibleName({
      coordinate: 'E-7',
      units: [{ label: 'White Velites', facing }],
      highlight: 'exposed',
    });

    expect(name).toBe('E7, White Velites facing south, unsupported');
  }, 1000);

  it('names a compound facing without the camelCase key', () => {
    expect.hasAssertions();
    // A compound facing is the case where the key and the spoken word differ.
    const facing: UnitFacing = 'northEast';
    const name = boardCellAccessibleName({
      coordinate: 'A-1',
      units: [{ label: 'Black Equites', facing }],
    });

    expect(name).toBe('A1, Black Equites facing northeast');
  }, 1000);

  it('names an engaged pair and selected state', () => {
    expect.hasAssertions();
    // Two units of opposite sides in one cell stand for an engaged pair (§2.2.1).
    const name = boardCellAccessibleName({
      coordinate: 'D-3',
      units: [
        { label: 'White Velites', facing: 'north' },
        { label: 'Black Hastati', facing: 'south' },
      ],
      highlight: 'selected',
    });

    expect(name).toBe(
      'D3, White Velites facing north and Black Hastati facing south, selected',
    );
  }, 1000);

  it('names a facing-picker cell so the player hears choose facing', () => {
    expect.hasAssertions();
    const name = boardCellAccessibleName({
      coordinate: 'B-2',
      units: [{ label: 'White Velites', facing: 'south' }],
      facingPicker: true,
    });

    expect(name).toBe('B2, White Velites facing south, choose facing');
  }, 1000);

  it('names a commanded unit with the command in words', () => {
    expect.hasAssertions();
    const name = boardCellAccessibleName({
      coordinate: 'C-4',
      units: [
        {
          label: 'White Velites',
          facing: 'north',
          commandLabel: 'Move 2 units',
        },
        { label: 'Black Hastati', facing: 'south' },
      ],
    });

    expect(name).toBe(
      'C4, White Velites facing north, commanded to Move 2 units and Black Hastati facing south',
    );
  }, 1000);

  it('names a commander-only cell by side word', () => {
    expect.hasAssertions();
    const commanders: PlayerSide[] = ['white'];
    const name = boardCellAccessibleName({
      coordinate: 'F-6',
      units: [],
      commanders,
    });

    expect(name).toBe('F6, White commander');
  }, 1000);
});
