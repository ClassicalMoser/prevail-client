import { botVsBotTableTitle, seatTableTitle } from './playTableTitles';

describe('seatTableTitle and botVsBotTableTitle functions', () => {
  it('names a seat by its colour', () => {
    expect.hasAssertions();
    const title = seatTableTitle('black');

    expect(title).toBe("Black's seat");
  }, 1000);

  it('names a watch of two bots', () => {
    expect.hasAssertions();
    const title = botVsBotTableTitle();

    expect(title).toBe('Bot vs bot');
  }, 1000);
});
