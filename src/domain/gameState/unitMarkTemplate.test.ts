import { unitMarkTemplate } from './unitMarkTemplate';

/** Ink follows the side. Name lines stay one until names can be told apart. */
describe('unitMarkTemplate function', () => {
  it('prints a white one-line token for white', () => {
    expect.hasAssertions();
    const template = unitMarkTemplate('white');

    expect(template).toStrictEqual({ ink: 'white', nameLines: 'one' });
  }, 1000);

  it('prints a black one-line token for black', () => {
    expect.hasAssertions();
    const template = unitMarkTemplate('black');

    expect(template).toStrictEqual({ ink: 'black', nameLines: 'one' });
  }, 1000);
});
