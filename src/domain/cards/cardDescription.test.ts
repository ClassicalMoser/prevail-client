import {
  tempCommandCards,
  tempUnits,
} from '@classicalmoser/prevail-rules/sampleValues';
import { commandCardDescription, unitCardDescription } from './cardDescription';
import type { CommandCard } from '@classicalmoser/prevail-rules/domain';

/** Every unit type a card's round effect is restricted to, all named `name`. */
function roundEffectUnitNames(
  card: CommandCard,
  name: string,
): Map<string, string> {
  const names = new Map<string, string>();
  const restrictions = card.roundEffect?.restrictions;
  if (restrictions?.restrictionType === 'unitType') {
    for (const id of restrictions.unitRestrictions) {
      names.set(id, name);
    }
  }
  return names;
}

describe('commandCardDescription and unitCardDescription functions', () => {
  it('says a command card part by part, each part under its heading', () => {
    expect.hasAssertions();
    const card = tempCommandCards[0];
    const said = commandCardDescription(card, new Map());

    expect(said.split('. ').map((part) => part.split(':')[0])).toStrictEqual([
      `Initiative ${card.initiative}`,
      'Commit',
      'Command',
      'Round effect',
      'Support',
      `${card.cost} cost`,
    ]);
  }, 1000);

  it('names the unit types a command reaches from the names it is given', () => {
    expect.hasAssertions();
    // No sample card names unit types yet, so the second one has its round
    // effect given to the first sample unit type.
    const card: CommandCard = {
      ...tempCommandCards[1],
      roundEffect: {
        ...tempCommandCards[1].roundEffect,
        restrictions: {
          inspirationRangeRestriction: 1,
          restrictionType: 'unitType',
          unitRestrictions: [tempUnits[0].id],
        },
      },
    };
    const names = roundEffectUnitNames(card, 'Hastati');

    expect(commandCardDescription(card, names)).toContain('Hastati');
  }, 1000);

  it('says a unit card by its traits, stats, limit and cost', () => {
    expect.hasAssertions();
    const unit = tempUnits[0];

    expect(unitCardDescription(unit)).toBe(
      `Traits: Formation, Melee, Javelin. Attack ${unit.stats.attack}, Range ${unit.stats.range}, Speed ${unit.stats.speed}, Flexibility ${unit.stats.flexibility}, Reverse ${unit.stats.reverse}, Retreat ${unit.stats.retreat}, Rout ${unit.stats.rout}, Morale ${unit.morale}. Limit ${unit.limit} per army. ${unit.cost} cost`,
    );
  }, 1000);
});
