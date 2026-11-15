import { chooseRetreatOptionScenario } from '../../testing/seatScenarios';
import { chooseRetreatCellClick } from './chooseRetreatCellClick';

describe('chooseRetreatCellClick function', () => {
  it('a click on the space a retreat ends on chooses that retreat', () => {
    expect.hasAssertions();
    const { state, options } = chooseRetreatOptionScenario();

    const result = chooseRetreatCellClick({
      coordinate: 'D-6',
      options,
      selection: { kind: 'idle' },
      state,
    });

    expect(result.submit).toMatchObject({
      choiceType: 'chooseRetreatOption',
      player: 'white',
      path: ['turnRight', 'step'],
    });
  }, 1000);

  it('a click on a space no retreat ends on leaves the draft as it was', () => {
    expect.hasAssertions();
    const { state, options } = chooseRetreatOptionScenario();

    const result = chooseRetreatCellClick({
      coordinate: 'D-5',
      options,
      selection: { kind: 'idle' },
      state,
    });

    expect(result).toStrictEqual({ selection: { kind: 'idle' } });
  }, 1000);
});
