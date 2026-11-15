import { botVsBotTableTitle, seatTableTitle } from './playTableTitles';

/** The site's name, last in every title so the tab leads with the page. */
const SITE = 'Prevail';

/**
 * The document title for an address: the page's name, then the site's.
 * An address no page claims is the site's name alone.
 * Total: every path has a title. Read by `RootLayout`, which sets
 * `document.title` when the route changes (WCAG 2.4.2).
 */
function routeDocumentTitle(pathname: string): string {
  // A seat: `/play/:gameId/white|black`. Checked before the lobby's prefix.
  const seat = /^\/play\/[^/]+\/(?<side>white|black)\/?$/u.exec(pathname);
  if (seat?.groups?.side === 'white' || seat?.groups?.side === 'black') {
    const title = `${seatTableTitle(seat.groups.side)} · ${SITE}`;

    // The caller gets the seat's name.
    return title;
  }

  // A watch of two bots: `/play/bot-vs-bot/:gameId`.
  if (/^\/play\/bot-vs-bot\/[^/]+\/?$/u.test(pathname)) {
    const title = `${botVsBotTableTitle()} · ${SITE}`;

    // The caller gets the watch's name.
    return title;
  }

  // Each page's own name, by its address.
  const pages: [RegExp, string][] = [
    [/^\/cards\/?$/u, 'Cards'],
    [/^\/armies\/?$/u, 'Armies'],
    [/^\/armies\/new\/?$/u, 'New army'],
    [/^\/armies\/[^/]+\/?$/u, 'Army'],
    [/^\/command-cards\/[^/]+\/?$/u, 'Command card'],
    [/^\/unit-cards\/[^/]+\/?$/u, 'Unit card'],
    [/^\/play\/?$/u, 'Play'],
  ];
  const page = pages.find(([pattern]) => pattern.test(pathname));
  if (page !== undefined) {
    const title = `${page[1]} · ${SITE}`;

    // The caller gets the page's name.
    return title;
  }

  // The home page, and any address no page claims.
  return SITE;
}

export { routeDocumentTitle };
