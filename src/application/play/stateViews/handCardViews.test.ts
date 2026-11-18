import type { Coordinate } from '@classicalmoser/prevail-rules/domain';
import { tempCommandCards } from '@classicalmoser/prevail-rules/sampleValues';
import type { PlayHighlights } from '@selection';
import { handCardViews } from './handCardViews';

/** Highlights that mark these cards and nothing else. */
function cardMarks(cardIds: PlayHighlights['cardIds']): PlayHighlights {
  const highlights: PlayHighlights = {
    cells: {},
    facingPickerCells: new Set<Coordinate>(),
    facingPickerFacings: {},
    cardIds,
  };
  return highlights;
}

describe('handCardViews function', () => {
  it('marks each card as the seat’s highlights say, and the rest none', () => {
    expect.hasAssertions();
    const [first, second] = tempCommandCards;
    const views = handCardViews(
      [first, second],
      cardMarks({ [first.id]: 'legal' }),
    );

    expect(views.map((view) => view.highlight)).toStrictEqual([
      'legal',
      'none',
    ]);
  }, 1000);

  it('leaves every card unmarked where nobody chooses', () => {
    expect.hasAssertions();
    const views = handCardViews(tempCommandCards);

    expect(views.every((view) => view.highlight === 'none')).toBe(true);
  }, 1000);
});
