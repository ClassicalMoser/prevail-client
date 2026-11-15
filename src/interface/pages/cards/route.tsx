import { lazyRouteComponent } from '@tanstack/solid-router';
import { Notice, Page } from '@interface/components';
import type { JSX } from 'solid-js';

/** Code-split route entry for `/cards`; page module loads on first match. */
const CardBrowserRoute = lazyRouteComponent(
  () => import('./CardBrowserPage'),
  'CardBrowserPage',
);

// Shown while the browser's code loads; the page is split off so the front page
// does not carry it.
const CardBrowserRoutePending = (): JSX.Element => (
  <Page>
    <Notice>Loading cards…</Notice>
  </Page>
);

export { CardBrowserRoute, CardBrowserRoutePending };
