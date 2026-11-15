import { tempCommandCards } from '@classicalmoser/prevail-rules/sampleValues';
import { recoverCommandCardDraft } from './recoverCommandCardDraft';

function withLegacyRestrictions(
  restrictions: Record<string, unknown>,
  roundRestrictions: Record<string, unknown>,
): unknown {
  const card = tempCommandCards[0];
  const stored = {
    ...card,
    command: {
      ...card.command,
      restrictions,
    },
    roundEffect: {
      ...card.roundEffect,
      restrictions: roundRestrictions,
    },
  };
  return stored;
}

describe('recoverCommandCardDraft function', () => {
  it('keeps a card that already matches the schema', () => {
    expect.hasAssertions();
    const stored = {
      ...tempCommandCards[0],
      unitSupport: { supportType: 'generic', count: 1 },
    };
    const recovered = recoverCommandCardDraft(stored, stored.id);

    expect(recovered.card).toStrictEqual(stored);
    expect(recovered.messages).toStrictEqual([]);
    expect(recovered.notices).toStrictEqual([]);
  }, 1000);

  it('maps a trait-only legacy restriction onto the trait filter', () => {
    expect.hasAssertions();
    const stored = withLegacyRestrictions(
      {
        inspirationRangeRestriction: 2,
        traitRestrictions: ['missile'],
        unitRestrictions: [],
      },
      {
        inspirationRangeRestriction: -1,
        traitRestrictions: [],
        unitRestrictions: [],
      },
    );
    const recovered = recoverCommandCardDraft(stored, tempCommandCards[0].id);

    expect(recovered.card.command.restrictions).toStrictEqual({
      restrictionType: 'trait',
      inspirationRangeRestriction: 2,
      traitRestrictions: ['missile'],
    });
    expect(recovered.card.roundEffect.restrictions).toStrictEqual({
      restrictionType: 'none',
      inspirationRangeRestriction: -1,
    });
    expect(recovered.messages).toStrictEqual([]);
  }, 1000);

  it('maps a unit-type-only legacy restriction onto the unit-type filter', () => {
    expect.hasAssertions();
    const unitTypeId = '00000000-0000-4000-8000-000000000010';
    const stored = withLegacyRestrictions(
      {
        inspirationRangeRestriction: 1,
        traitRestrictions: [],
        unitRestrictions: [unitTypeId],
      },
      {
        inspirationRangeRestriction: -1,
        traitRestrictions: [],
        unitRestrictions: [],
      },
    );
    const recovered = recoverCommandCardDraft(stored, tempCommandCards[0].id);

    expect(recovered.card.command.restrictions).toStrictEqual({
      restrictionType: 'unitType',
      inspirationRangeRestriction: 1,
      unitRestrictions: [unitTypeId],
    });
    expect(recovered.messages).toStrictEqual([]);
  }, 1000);

  it('keeps traits and reports unit types when a legacy restriction mixed both', () => {
    expect.hasAssertions();
    const unitTypeId = '00000000-0000-4000-8000-000000000010';
    const stored = withLegacyRestrictions(
      {
        inspirationRangeRestriction: 1,
        traitRestrictions: ['phalanx'],
        unitRestrictions: [unitTypeId],
      },
      {
        inspirationRangeRestriction: -1,
        traitRestrictions: [],
        unitRestrictions: [],
      },
    );
    const recovered = recoverCommandCardDraft(stored, tempCommandCards[0].id);

    expect(recovered.card.command.restrictions).toStrictEqual({
      restrictionType: 'trait',
      inspirationRangeRestriction: 1,
      traitRestrictions: ['phalanx'],
    });
    expect(recovered.messages).toStrictEqual([]);
    expect(recovered.notices).toStrictEqual([
      `Command unit type restrictions were not copied because a card cannot require both traits and unit types: ${unitTypeId}`,
    ]);
  }, 1000);

  it('opens a draft for the requested id when the body is not a card', () => {
    expect.hasAssertions();
    const id = '00000000-0000-4000-8000-000000000099';
    const recovered = recoverCommandCardDraft(null, id);

    expect(recovered.card.id).toBe(id);
    expect(recovered.messages.length).toBeGreaterThan(0);
  }, 1000);
});
