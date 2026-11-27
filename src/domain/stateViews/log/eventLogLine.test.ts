import { tempUnits } from '@classicalmoser/prevail-rules/sampleValues';
import { createUnitInstance } from '@classicalmoser/prevail-rules/domain';
import type { ProjectedEvent } from '@classicalmoser/prevail-rules/domain';
import { eventLogLine } from './eventLogLine';

const [unitType] = tempUnits;

// The text of an event's line, or nothing.
function lineText(event: ProjectedEvent): string | undefined {
  return eventLogLine(event)?.text;
}

describe('eventLogLine function', () => {
  it('says a choice as its maker’s doing, the side apart', () => {
    expect.hasAssertions();
    const line = eventLogLine({
      eventType: 'playerChoice',
      choiceType: 'moveCommander',
      player: 'white',
      to: 'B-2',
    });

    expect(line).toStrictEqual({
      side: 'white',
      text: 'moved the commander to B-2',
    });
  }, 1000);

  it('keeps an opponent’s face-down card face down', () => {
    expect.hasAssertions();

    expect(
      lineText({
        eventType: 'playerChoice',
        choiceType: 'chooseCard',
        player: 'black',
        card: 'hidden',
      }),
    ).toBe('chose a card, face down');
  }, 1000);

  it('names a side’s own units by type, once each with a count', () => {
    expect.hasAssertions();
    const units = [1, 2, 3].map((n) =>
      createUnitInstance('white', unitType, n),
    );

    expect(
      lineText({
        eventType: 'playerChoice',
        choiceType: 'issueCommands',
        player: 'white',
        allocation: { allocationType: 'lines', lines: [units] },
      }),
    ).toBe(`ordered a line of ${unitType.name} ×3`);
  }, 1000);

  it('names an enemy unit with its side', () => {
    expect.hasAssertions();
    const target = createUnitInstance('black', unitType, 1);

    expect(
      lineText({
        eventType: 'playerChoice',
        choiceType: 'performRangedAttack',
        player: 'white',
        targetUnit: target,
        supportingUnits: [],
      }),
    ).toBe(`shot at Black ${unitType.name}`);
  }, 1000);

  it('says what each side’s melee did to it', () => {
    expect.hasAssertions();
    const holds = {
      unitRouted: false,
      unitReversed: false,
      unitRetreated: false,
    };

    expect(
      lineText({
        eventType: 'gameEffect',
        effectType: 'resolveMelee',
        attackResultOnWhiteUnit: { ...holds, unitRetreated: true },
        attackResultOnBlackUnit: holds,
      }),
    ).toBe('Melee: White retreats, Black holds');
  }, 1000);

  it('gives bookkeeping no line', () => {
    expect.hasAssertions();

    expect(
      eventLogLine({
        eventType: 'gameEffect',
        effectType: 'completeUnitMovement',
      }),
    ).toBeUndefined();
  }, 1000);
});
