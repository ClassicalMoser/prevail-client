import { createRootRoute, createRoute, redirect } from '@tanstack/solid-router';
import {
  ArmiesPage,
  ArmyEditorPage,
  CardBrowserRoute,
  CardBrowserRoutePending,
  CommandCardEditorPage,
  HomePage,
  NewArmyPage,
  BotVsBotPage,
  PlayLobbyPage,
  PlayPage,
  UnitCardEditorPage,
} from '@interface/pages';
import { AdminLayout } from './AdminLayout';
import { RootLayout } from './RootLayout';
import { seatSearch } from './seatSearch';

// Each route's document title is set by `RootLayout` from the address (`routeDocumentTitle`).

const rootRoute = createRootRoute({
  component: RootLayout,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: HomePage,
});

const cardsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'cards',
  component: CardBrowserRoute,
  pendingComponent: CardBrowserRoutePending,
});

// The signed-in gate: `AdminLayout` wraps every route below it, so each page
// can assume a session.
const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'admin',
  component: AdminLayout,
});

// The old card lists now live in one browser at `/cards`, so the old paths send
// the visitor there.
const commandCardsRedirect = createRoute({
  getParentRoute: () => rootRoute,
  path: 'command-cards',
  beforeLoad: () => {
    throw redirect({ to: '/cards' });
  },
});

const commandCardEditorRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: 'command-cards/$cardId',
  component: CommandCardEditorPage,
});

const unitCardsRedirect = createRoute({
  getParentRoute: () => rootRoute,
  path: 'unit-cards',
  beforeLoad: () => {
    throw redirect({ to: '/cards' });
  },
});

const unitCardEditorRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: 'unit-cards/$cardId',
  component: UnitCardEditorPage,
});

const armiesRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: 'armies',
  component: ArmiesPage,
});

const armyNewRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: 'armies/new',
  component: NewArmyPage,
});

const armyEditorRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: 'armies/$armyId',
  component: ArmyEditorPage,
});

const playLobbyRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: 'play',
  component: PlayLobbyPage,
});

const playBotVsBotRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: 'play/bot-vs-bot/$gameId',
  component: BotVsBotPage,
});

const playSeatRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: 'play/$gameId/$side',
  component: PlayPage,
  // A seat opened on a room carries `room=true`, so the page can say it waits
  // for an opponent until the game arrives.
  validateSearch: seatSearch,
});

export const routeTree = rootRoute.addChildren([
  indexRoute,
  cardsRoute,
  commandCardsRedirect,
  unitCardsRedirect,
  adminRoute.addChildren([
    commandCardEditorRoute,
    unitCardEditorRoute,
    armiesRoute,
    armyNewRoute,
    armyEditorRoute,
    playLobbyRoute,
    playBotVsBotRoute,
    playSeatRoute,
  ]),
]);
