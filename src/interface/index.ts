// What `@interface` gives the rest of the app: the board, the facing pad, the
// button, the game status card and the router. The shims beside this file
// (`select.ts`, `input.ts` and the others) are separate paths into
// `components/`, imported by name.
import { BoardComponent } from './board';
import type { BoardCellViewProps } from './board';
import { FacingArrowPad } from './facing-arrow-pad';
import type { FacingArrowPadProps } from './facing-arrow-pad';
import { Button } from './components';
import { GameStatus } from './gameStatus';
import { router } from './routes';

export {
  type BoardCellViewProps,
  BoardComponent,
  FacingArrowPad,
  type FacingArrowPadProps,
  Button,
  GameStatus,
  router,
};
