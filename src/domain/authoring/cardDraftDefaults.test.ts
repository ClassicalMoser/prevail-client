import {
  defaultCommandCardDraft,
  defaultUnitCardDraft,
} from './cardDraftDefaults';

describe('defaultCommandCardDraft and defaultUnitCardDraft functions', () => {
  it('starts a command card at cost 7', () => {
    expect.hasAssertions();
    const card = defaultCommandCardDraft('card-1');

    expect(card.cost).toBe(7);
  }, 1000);

  it('starts a unit card at cost 11', () => {
    expect.hasAssertions();
    const card = defaultUnitCardDraft('unit-1');

    expect(card.cost).toBe(11);
  }, 1000);
});
