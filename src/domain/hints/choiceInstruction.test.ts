import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';

import { choiceInstruction } from './choiceInstruction';

describe('choiceInstruction function', () => {
  it('gives choose-card no how-to line', () => {
    expect.hasAssertions();
    // Spec only needs choiceType; full LegalPlayerChoiceOptions is overkill here.
    const options = {
      choiceType: 'chooseCard',
    } as LegalPlayerChoiceOptions;
    const instruction = choiceInstruction(options);

    expect(instruction).toBe('');
  }, 1000);

  it('gives issuing a command no how-to line', () => {
    expect.hasAssertions();
    // Spec only needs choiceType; full LegalPlayerChoiceOptions is overkill here.
    const options = {
      choiceType: 'issueCommands',
    } as LegalPlayerChoiceOptions;
    const instruction = choiceInstruction(options);

    expect(instruction).toBe('');
  }, 1000);

  it('gives commander movement no how-to line', () => {
    expect.hasAssertions();
    // Spec only needs choiceType; full LegalPlayerChoiceOptions is overkill here.
    const options = {
      choiceType: 'moveCommander',
    } as LegalPlayerChoiceOptions;
    const instruction = choiceInstruction(options);

    expect(instruction).toBe('');
  }, 1000);

  it('gives a unit move no how-to line', () => {
    expect.hasAssertions();
    // Spec only needs choiceType; full LegalPlayerChoiceOptions is overkill here.
    const options = {
      choiceType: 'moveUnit',
    } as LegalPlayerChoiceOptions;
    const instruction = choiceInstruction(options);

    expect(instruction).toBe('');
  }, 1000);

  it('returns an empty string when the choice has no static instruction', () => {
    expect.hasAssertions();
    // Spec only needs choiceType; full LegalPlayerChoiceOptions is overkill here.
    const options = {
      choiceType: 'performRangedAttack',
    } as LegalPlayerChoiceOptions;
    const instruction = choiceInstruction(options);

    expect(instruction).toBe('');
  }, 1000);
});
