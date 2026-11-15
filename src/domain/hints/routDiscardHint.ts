import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';
import type { SeatSelection } from '@selection';

/** Copy for the rout-discard penalty, or undefined when that choice is not active. */
// Read by `presentRoutChoice` for the rail's detail under the rout choice.
function routDiscardHint(
  options: LegalPlayerChoiceOptions | undefined,
  selection: SeatSelection,
): string | undefined {
  // Not a rout payment: another choice's hint speaks.
  if (options?.choiceType !== 'chooseRoutDiscard') {
    return undefined;
  }

  // The owner discards cards equal to the routed unit's Morale (§9.3.2).
  const need = options.routDiscard.numberToDiscard;
  const have = options.routDiscard.cardIds.length;
  const cards = need === 1 ? 'card' : 'cards';

  // The hand cannot cover the Morale, so the player is shown the shortfall
  // before they pick; being unable to pay loses the game (§9.3.4).
  if (have < need) {
    const hint = `${have} of ${need} ${cards} in hand`;
    return hint;
  }

  // The player is counting off the cards they choose to give up.
  const picked =
    selection.kind === 'routDiscard' ? selection.selectedCardIds.length : 0;
  const hint = `Discard ${picked} of ${need}`;
  return hint;
}

export { routDiscardHint };
