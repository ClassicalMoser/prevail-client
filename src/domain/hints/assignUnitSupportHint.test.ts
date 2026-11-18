import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';
import { assignUnitSupportHint } from './assignUnitSupportHint';

// The hint reads only the choice type; the rest of the options is unused.
const supportOptions = {
  choiceType: 'assignUnitSupport',
} as unknown as LegalPlayerChoiceOptions;

describe('assignUnitSupportHint function', () => {
  it('counts the units still without a place', () => {
    expect.hasAssertions();
    const hint = assignUnitSupportHint(supportOptions, 3);

    expect(hint).toBe('3 units unsupported');
  }, 1000);

  it('counts a single unit in the singular', () => {
    expect.hasAssertions();
    const hint = assignUnitSupportHint(supportOptions, 1);

    expect(hint).toBe('1 unit unsupported');
  }, 1000);

  it('says every unit is supported when none is left without a place', () => {
    expect.hasAssertions();
    const hint = assignUnitSupportHint(supportOptions, 0);

    expect(hint).toBe('Every unit supported');
  }, 1000);

  it('says nothing outside the support check', () => {
    expect.hasAssertions();
    const hint = assignUnitSupportHint(undefined, 2);

    expect(hint).toBeUndefined();
  }, 1000);
});
