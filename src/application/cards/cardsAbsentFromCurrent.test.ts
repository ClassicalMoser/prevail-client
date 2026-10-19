import type { CardListItem } from '@classicalmoser/prevail-contracts';
import {
  cardListLabel,
  cardsAbsentFromCurrent,
} from './cardsAbsentFromCurrent';

const listed: CardListItem[] = [
  { id: 'published', name: 'Hold', version: '1.0.0' },
  { id: 'draft', name: 'Sketch', version: null },
  { id: 'blank', name: null, version: null },
];

describe('cards absent from the current set', () => {
  it('keeps catalog rows the published current set does not include', () => {
    expect.hasAssertions();
    const absent = cardsAbsentFromCurrent(listed, new Set(['published']));

    expect(absent.map((item) => item.id)).toStrictEqual(['draft', 'blank']);
  }, 1000);

  it('labels a nameless row Untitled', () => {
    expect.hasAssertions();
    const label = cardListLabel(listed[2]);

    expect(label).toBe('Untitled');
  }, 1000);
});
