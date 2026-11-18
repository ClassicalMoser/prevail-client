import { isCommitmentChoiceType } from '@classicalmoser/prevail-rules/domain';
import type {
  GameState,
  LegalPlayerChoiceOptions,
  PlayerSide,
  UnitSupport,
} from '@classicalmoser/prevail-rules/domain';
import { handCardsFromState } from '@selection';

/**
 * Unit-support category printed on one hand card.
 * Undefined when the card is not in this seat's hand. The click then does nothing.
 */
function unitSupportOnHandCard(
  state: GameState | undefined,
  side: PlayerSide,
  cardId: string,
): UnitSupport | undefined {
  if (state === undefined) {
    return undefined;
  }
  const cards = handCardsFromState(state, side);
  const card = cards.find((entry) => entry.id === cardId);
  if (card === undefined) {
    return undefined;
  }
  const support = card.unitSupport;
  return support;
}

/**
 * A hand-card click, routed by the rules choice type.
 * Rout toggles a discard. Support selects that card's category.
 * Choose-card and the commit choices pick the card id.
 * Every other choice ignores the hand.
 */
function activateHandCard(args: {
  cardId: string;
  options: LegalPlayerChoiceOptions | undefined;
  state: GameState | undefined;
  side: PlayerSide;
  onToggleRoutCard: (cardId: string) => void;
  onSelectAssignUnitSupportCard: (pick: { unitSupport: UnitSupport }) => void;
  onChooseCardId: (cardId: string) => void;
}): void {
  const options = args.options;
  if (options === undefined) {
    return;
  }
  if (options.choiceType === 'chooseRoutDiscard') {
    args.onToggleRoutCard(args.cardId);
    return;
  }
  if (options.choiceType === 'assignUnitSupport') {
    const support = unitSupportOnHandCard(args.state, args.side, args.cardId);
    if (support !== undefined) {
      args.onSelectAssignUnitSupportCard({ unitSupport: support });
    }
    return;
  }
  if (
    options.choiceType === 'chooseCard' ||
    isCommitmentChoiceType(options.choiceType)
  ) {
    args.onChooseCardId(args.cardId);
  }
}

export { activateHandCard };
