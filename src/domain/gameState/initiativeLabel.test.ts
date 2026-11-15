import { initiativeLabel } from './initiativeLabel';

describe('initiativeLabel function', () => {
  it('names white when white holds the round', () => {
    expect.hasAssertions();
    const label = initiativeLabel('white');

    expect(label).toBe('White has initiative');
  }, 1000);

  it('names black when black holds the round', () => {
    expect.hasAssertions();
    const label = initiativeLabel('black');

    expect(label).toBe('Black has initiative');
  }, 1000);

  it('says nothing before a round side exists', () => {
    expect.hasAssertions();
    const label = initiativeLabel();

    expect(label).toBe('');
  }, 1000);
});
