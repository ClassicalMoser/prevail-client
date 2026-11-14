import {
  commandCardSchema,
  commandSchema,
  roundEffectSchema,
} from '@classicalmoser/prevail-rules/domain';
import type { Modifier } from '@classicalmoser/prevail-rules/domain';
import { defaultCommandCardDraft } from './cardDraftDefaults';
import { maxCardModifiers } from './modifierLimit';

const modifiers = (count: number): Modifier[] =>
  Array.from({ length: count }, () => ({ type: 'attack', value: 1 }));

const draft = defaultCommandCardDraft('00000000-0000-4000-8000-000000000001');

/** The editor's limit is the rules' limit, for every part of a card that has modifiers. */
describe('modifier limit', () => {
  it('lets a command hold the limit and no more', () => {
    expect.hasAssertions();
    const at = { ...draft.command, modifiers: modifiers(maxCardModifiers) };
    const over = {
      ...draft.command,
      modifiers: modifiers(maxCardModifiers + 1),
    };

    expect(commandSchema.safeParse(at).success).toBe(true);
    expect(commandSchema.safeParse(over).success).toBe(false);
  }, 1000);

  it('lets a round effect hold the limit and no more', () => {
    expect.hasAssertions();
    const restrictions = draft.command.restrictions;
    const at = { restrictions, modifiers: modifiers(maxCardModifiers) };
    const over = { restrictions, modifiers: modifiers(maxCardModifiers + 1) };

    expect(roundEffectSchema.safeParse(at).success).toBe(true);
    expect(roundEffectSchema.safeParse(over).success).toBe(false);
  }, 1000);

  it('lets a commit boost the limit of stats and no more', () => {
    expect.hasAssertions();
    const card = {
      ...draft,
      name: 'Feint',
      roundEffect: {
        restrictions: draft.command.restrictions,
        modifiers: modifiers(1),
      },
    };
    const at = { ...card, modifiers: ['attack', 'range'] };
    const over = { ...card, modifiers: ['attack', 'range', 'speed'] };

    expect(maxCardModifiers).toBe(2);
    expect(commandCardSchema.safeParse(at).success).toBe(true);
    expect(commandCardSchema.safeParse(over).success).toBe(false);
  }, 1000);
});
