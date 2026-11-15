import { tempUnits } from '@classicalmoser/prevail-rules/sampleValues';
import { recoverUnitCardDraft } from './recoverUnitCardDraft';

/** A stored unit the current schema rejects still opens as a draft. */
describe('recoverUnitCardDraft function', () => {
  it('keeps a card that already matches the schema', () => {
    expect.hasAssertions();
    const stored = tempUnits[0];
    const recovered = recoverUnitCardDraft(stored, stored.id);

    expect(recovered.card).toStrictEqual(stored);
    expect(recovered.messages).toStrictEqual([]);
  }, 1000);

  it('keeps the name when the stat block is not a unit', () => {
    expect.hasAssertions();
    const stored = {
      ...tempUnits[0],
      stats: { attack: 'nope' },
    };
    const recovered = recoverUnitCardDraft(stored, stored.id);

    expect(recovered.card.name).toBe(stored.name);
    expect(recovered.card.stats.attack).toBe(3);
    expect(recovered.messages).toStrictEqual([]);
  }, 1000);

  it('opens a non-object as the empty draft for that id', () => {
    expect.hasAssertions();
    const id = '00000000-0000-4000-8000-000000000099';
    const recovered = recoverUnitCardDraft('nope', id);

    expect(recovered.card.id).toBe(id);
    expect(recovered.card.name).toBe('');
    expect(recovered.messages).toStrictEqual([
      'Too small: expected array to have >=1 items',
    ]);
  }, 1000);
});
