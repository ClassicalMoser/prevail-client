import { tempUnits } from '@classicalmoser/prevail-rules/sampleValues';
import {
  modifierName,
  removeChoiceName,
  unitTypeChoices,
} from './authoringNames';

/** An author reads unit cards and modifiers by name, never by id or key. */
describe('unitTypeChoices, removeChoiceName and modifierName functions', () => {
  it('offers unit cards by name in alphabetical order, keeping the id as the value', () => {
    expect.hasAssertions();
    const choices = unitTypeChoices([
      { ...tempUnits[0], id: 'b', name: 'Velites' },
      { ...tempUnits[0], id: 'a', name: 'Hastati' },
    ]);

    expect(choices).toStrictEqual([
      { value: 'a', label: 'Hastati' },
      { value: 'b', label: 'Velites' },
    ]);
  }, 1000);

  it('names a remove button by what it removes', () => {
    expect.hasAssertions();

    expect(removeChoiceName('Hastati')).toBe('Remove Hastati');
  }, 1000);

  it('names a modifier by its stat in words and its signed change', () => {
    expect.hasAssertions();

    expect(modifierName({ type: 'attack', value: 1 })).toBe('Attack +1');
    expect(modifierName({ type: 'defense', value: -2 })).toBe(
      'Defense \u22122',
    );
    expect(modifierName({ type: 'speed', value: 0 })).toBe('Speed 0');
  }, 1000);
});
