import { tempUnits } from '@classicalmoser/prevail-rules/sampleValues';
import {
  addUnitToBoard,
  createEmptyGameState,
  createUnitInstance,
} from '@classicalmoser/prevail-rules/domain';

import {
  armyGroupSpoken,
  armyGroupTally,
  reserveBySide,
} from './reserveBySide';

describe('reserveBySide function', () => {
  it('splits the reserve by side, one group per type', () => {
    expect.hasAssertions();
    const [first, second] = tempUnits;
    const reserve = reserveBySide({
      ...createEmptyGameState('mini'),
      reservedUnits: [
        createUnitInstance('white', first, 1),
        createUnitInstance('black', first, 1),
        createUnitInstance('white', first, 2),
        createUnitInstance('black', second, 1),
      ],
    });

    expect(reserve.white.map((group) => group.remaining)).toStrictEqual([2]);
    expect(
      reserve.black.map((group) => group.unitType.id).toSorted(),
    ).toStrictEqual([first.id, second.id].toSorted());
  }, 1000);

  it('keeps the units on the board and the routed in the roster, out of the reserve', () => {
    expect.hasAssertions();
    const [unitType] = tempUnits;
    const empty = createEmptyGameState('mini');
    const reserve = reserveBySide({
      ...empty,
      boardState: addUnitToBoard(empty.boardState, {
        unit: createUnitInstance('white', unitType, 1),
        placement: { coordinate: 'A-1', facing: 'south' },
      }),
      routedUnits: [createUnitInstance('white', unitType, 2)],
      reservedUnits: [createUnitInstance('white', unitType, 3)],
    });

    expect(
      reserve.white.map(({ remaining, routed, total }) => [
        remaining,
        routed,
        total,
      ]),
    ).toStrictEqual([[1, 1, 3]]);
  }, 1000);

  it('gives two empty rosters before a state arrives', () => {
    expect.hasAssertions();

    expect(reserveBySide(undefined)).toStrictEqual({ white: [], black: [] });
  }, 1000);
});

describe('armyGroupTally function', () => {
  it('counts the army, the reserve and the routed, each only when there are some', () => {
    expect.hasAssertions();
    const [unitType] = tempUnits;
    const empty = createEmptyGameState('mini');
    const groups = reserveBySide({
      ...empty,
      boardState: addUnitToBoard(empty.boardState, {
        unit: createUnitInstance('white', unitType, 1),
        placement: { coordinate: 'A-1', facing: 'south' },
      }),
      routedUnits: [createUnitInstance('white', unitType, 2)],
    }).white;

    expect(groups.map((group) => armyGroupTally(group))).toStrictEqual([
      '×2 · 1 routed',
    ]);
  }, 1000);

  it('says nothing of a lone unit on the board', () => {
    expect.hasAssertions();
    const [unitType] = tempUnits;
    const empty = createEmptyGameState('mini');
    const groups = reserveBySide({
      ...empty,
      boardState: addUnitToBoard(empty.boardState, {
        unit: createUnitInstance('white', unitType, 1),
        placement: { coordinate: 'A-1', facing: 'south' },
      }),
    }).white;

    expect(groups.map((group) => armyGroupTally(group))).toStrictEqual([
      undefined,
    ]);
  }, 1000);
});

describe('armyGroupSpoken function', () => {
  it('names the type and says its counts in words', () => {
    expect.hasAssertions();
    const [unitType] = tempUnits;
    const groups = reserveBySide({
      ...createEmptyGameState('mini'),
      reservedUnits: [
        createUnitInstance('white', unitType, 1),
        createUnitInstance('white', unitType, 2),
      ],
    }).white;

    expect(groups.map((group) => armyGroupSpoken(group))).toStrictEqual([
      `${unitType.name}, 2 in the army, 2 in reserve`,
    ]);
  }, 1000);
});
