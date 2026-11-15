import { setupScenario } from '../../testing/seatScenarios';
import { handleSetupFacingClick } from './handleSetupFacingClick';
import { initialSetupSelection } from './initialSelection';

describe('handleSetupFacingClick function', () => {
  it('a click on a facing arrow sets the selected unit on that cell facing that way', () => {
    expect.hasAssertions();
    const { options } = setupScenario();
    const first = options.setupUnits.units[0];

    const result = handleSetupFacingClick({
      coordinate: 'A-3',
      facing: 'east',
      options,
      selection: initialSetupSelection(options),
    });

    expect(result.selection).toMatchObject({
      kind: 'setup',
      placements: [
        { unit: first, placement: { coordinate: 'A-3', facing: 'east' } },
      ],
    });
  }, 1000);

  it('a click on an arrow of a cell outside the deployment zone places nothing', () => {
    expect.hasAssertions();
    const { options } = setupScenario();
    const selection = initialSetupSelection(options);

    const result = handleSetupFacingClick({
      coordinate: 'I-5',
      facing: 'east',
      options,
      selection,
    });

    expect(result).toStrictEqual({ selection });
  }, 1000);

  it('a click on an arrow of a cell that already holds a unit places nothing', () => {
    expect.hasAssertions();
    const { options } = setupScenario();
    const placed = handleSetupFacingClick({
      coordinate: 'A-3',
      facing: 'east',
      options,
      selection: initialSetupSelection(options),
    });

    // The second unit is selected, but A-3 is taken.
    const result = handleSetupFacingClick({
      coordinate: 'A-3',
      facing: 'west',
      options,
      selection: placed.selection,
    });

    expect(result).toStrictEqual({ selection: placed.selection });
  }, 1000);

  it('a click on an arrow leaves the draft as it was when deployment is not being staged', () => {
    expect.hasAssertions();
    const { options } = setupScenario();

    const result = handleSetupFacingClick({
      coordinate: 'A-3',
      facing: 'east',
      options,
      selection: { kind: 'idle' },
    });

    expect(result).toStrictEqual({ selection: { kind: 'idle' } });
  }, 1000);
});
