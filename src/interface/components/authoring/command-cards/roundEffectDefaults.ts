import type {
  Restrictions,
  RoundEffect,
} from '@classicalmoser/prevail-rules/domain';

/** Restrictions used when a card has no round effect yet. */
const emptyRoundEffectRestrictions = (): Restrictions => ({
  restrictionType: 'none',
  inspirationRangeRestriction: -1,
});

/** Default round effect shell for cards loaded without one. */
const emptyRoundEffect = (): RoundEffect => ({
  restrictions: emptyRoundEffectRestrictions(),
  modifiers: [],
});

export { emptyRoundEffectRestrictions, emptyRoundEffect };
