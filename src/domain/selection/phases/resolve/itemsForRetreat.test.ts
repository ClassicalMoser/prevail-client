import {
  chooseRetreatOptionScenario,
  chooseWhetherToRetreatScenario,
} from '../../testing/seatScenarios';
import {
  itemsForRetreatOption,
  itemsForWhetherToRetreat,
} from './itemsForRetreat';

describe('itemsForRetreatOption function', () => {
  it('words each retreat by the space it ends on', () => {
    expect.hasAssertions();
    // White's unit on E-5 may turn either way and step back, onto D-4 or D-6.
    const { state, options } = chooseRetreatOptionScenario();

    const items = itemsForRetreatOption(options, state);

    expect(items.map((item) => item.label)).toStrictEqual([
      'Retreat to D-4',
      'Retreat to D-6',
    ]);
  }, 1000);

  it('keys each retreat by its path so two retreats never share a button', () => {
    expect.hasAssertions();
    const { state, options } = chooseRetreatOptionScenario();

    const items = itemsForRetreatOption(options, state);

    expect(items.map((item) => item.id)).toStrictEqual([
      'retreat-turnLeft-step',
      'retreat-turnRight-step',
    ]);
  }, 1000);

  it('says only "Retreat" when there is no snapshot to read the ending from', () => {
    expect.hasAssertions();
    const { options } = chooseRetreatOptionScenario();

    const items = itemsForRetreatOption(options);

    expect(items.map((item) => item.label)).toStrictEqual([
      'Retreat',
      'Retreat',
    ]);
  }, 1000);
});

describe('itemsForWhetherToRetreat function', () => {
  it('offers the defender a button to fall back and a button to stay and fight', () => {
    expect.hasAssertions();
    const { options } = chooseWhetherToRetreatScenario();

    const items = itemsForWhetherToRetreat(options);

    expect(items.map((item) => [item.label, item.id])).toStrictEqual([
      ['Retreat', 'retreat-0-true'],
      ['Stay', 'retreat-1-false'],
    ]);
  }, 1000);
});
