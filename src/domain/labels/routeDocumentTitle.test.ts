import { routeDocumentTitle } from './routeDocumentTitle';

describe('routeDocumentTitle function', () => {
  it('titles a seat by its colour and leaves the game id out', () => {
    expect.hasAssertions();
    const title = routeDocumentTitle('/play/abc-123/white');

    expect(title).toBe("White's seat · Prevail");
  }, 1000);

  it('titles a watch of two bots', () => {
    expect.hasAssertions();
    const title = routeDocumentTitle('/play/bot-vs-bot/abc-123');

    expect(title).toBe('Bot vs bot · Prevail');
  }, 1000);

  it('titles the lobby apart from the tables beneath it', () => {
    expect.hasAssertions();
    const title = routeDocumentTitle('/play');

    expect(title).toBe('Play · Prevail');
  }, 1000);

  it('titles a new army apart from an army being edited', () => {
    expect.hasAssertions();
    const titles = [
      routeDocumentTitle('/armies/new'),
      routeDocumentTitle('/armies/42'),
    ];

    expect(titles).toStrictEqual(['New army · Prevail', 'Army · Prevail']);
  }, 1000);

  it('gives the home page and an unknown address the site name alone', () => {
    expect.hasAssertions();
    const titles = [routeDocumentTitle('/'), routeDocumentTitle('/nowhere')];

    expect(titles).toStrictEqual(['Prevail', 'Prevail']);
  }, 1000);
});
