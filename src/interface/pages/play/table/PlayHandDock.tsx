import {
  cardTransform,
  dockLayout,
  farHandCut,
  handOverlap,
  handReach,
  handSizes,
  nearestCard,
  restingCentres,
} from '@interface/lib';
import type { DockCard, DockRow, HandSizes } from '@interface/lib';
import {
  createContext,
  createMemo,
  createSignal,
  onCleanup,
  onMount,
  useContext,
} from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

/** How long the hand takes to settle as the pointer comes or goes, in ms. */
const settleMs = 260;
/** How closely it follows the pointer moving along it, in ms. */
const trackMs = 90;

// Handed to each `PlayHandDockCard` by its `PlayHandDock`: the card's style
// by its place in the row.
const DockContext = createContext<(index: number) => JSX.CSSProperties>();

/**
 * A row of cards along one edge of the table, laid over one another and
 * running off the edge, as cards held at a table do. As the pointer moves
 * along the row, or focus moves through it, the cards nearest grow, rise and
 * push their neighbours apart (`dockLayout`), so the one under it shows whole.
 * `up` is the near edge: cards rise over the board and their lower part tucks
 * under the bar below. `down` is the far edge on a watch: cards hang from the
 * table's edge, cut along the board's edge until they grow. Sizes and poses
 * are `handFan`'s; this owns the measuring, the pointer and the timing. Each
 * card is a `PlayHandDockCard`.
 */
// Mounted by `PlayHandStrip` and `PlaySetupUnitStrip`. It owns the pointer's
// place along the row; the cards are the caller's.
function PlayHandDock(props: {
  /** How many cards are in the row. */
  count: Accessor<number>;
  /** Which way the cards rise: `up` at the near edge, `down` at the far. */
  open: 'up' | 'down';
  /** The cards, each a `PlayHandDockCard`. */
  children: JSX.Element;
}): JSX.Element {
  // The row's room, kept as the table resizes: its width, its band's height,
  // the table's square and the window's height.
  const [room, setRoom] = createSignal({
    width: 0,
    band: 0,
    square: 0,
    windowHeight: window.innerHeight,
  });
  // Where the pointer or focus is along the row; nothing when it is away.
  const [focus, setFocusAt] = createSignal<number | undefined>();
  // True for a moment after the pointer comes or goes, so the hand leans back
  // or stands up slowly, and then follows the pointer closely.
  const [settling, setSettling] = createSignal(false);
  let settleTimer: ReturnType<typeof setTimeout> | undefined = undefined;
  const setFocus = (next: number | undefined): void => {
    const arriving = (focus() === undefined) !== (next === undefined);
    if (arriving) {
      setSettling(true);
      clearTimeout(settleTimer);
      settleTimer = setTimeout(() => {
        setSettling(false);
      }, settleMs);
    }
    setFocusAt(next);
  };
  onCleanup(() => {
    clearTimeout(settleTimer);
  });
  let rowElement: HTMLDivElement | undefined;

  onMount(() => {
    const element = rowElement;
    if (element === undefined) {
      return;
    }
    const observer = new ResizeObserver(([entry]) => {
      if (entry === undefined) {
        return;
      }
      // The square is set on the table by `PlayTableFrame` as `--u`.
      const u = Number.parseFloat(
        getComputedStyle(element).getPropertyValue('--u'),
      );
      setRoom({
        width: entry.contentRect.width,
        band: entry.contentRect.height,
        square: Number.isFinite(u) ? u : 0,
        windowHeight: window.innerHeight,
      });
    });
    observer.observe(element);
    onCleanup(() => {
      observer.disconnect();
    });
  });

  const sizes = createMemo(
    (): HandSizes => handSizes({ ...room(), count: props.count() }),
  );
  const row = (): DockRow => ({
    count: props.count(),
    face: sizes().face,
    overlap: handOverlap,
    width: room().width,
  });
  const layout = createMemo((): DockCard[] =>
    dockLayout({
      ...row(),
      magnify: sizes().magnify,
      radius: sizes().radius,
      focus: focus(),
    }),
  );
  // The card brought to the front; none while the pointer is away.
  const active = createMemo(() => nearestCard(layout()));
  const pace = (): string => `${settling() ? settleMs : trackMs}ms`;

  // A card's style: its pose, its pace and its depth. Every card keeps the
  // overlap it rests in, each over the one to its left; only the active card
  // comes to the front.
  const place = (index: number): JSX.CSSProperties => {
    const card = layout()[index] ?? { centre: 0, scale: 1, reach: 0 };
    const style: JSX.CSSProperties = {
      transform: cardTransform(card, sizes(), props.open),
      'transition-duration': pace(),
      'transform-origin': 'top right',
      'z-index': index === active() ? props.count() + 1 : index,
    };

    // Where the card stands.
    return style;
  };

  // While the hand is in use, the space its grown cards take, rising from the
  // row's foot at the near edge and hanging from its top at the far edge.
  const reachArea = (): JSX.CSSProperties => {
    if (focus() === undefined || props.count() === 0) {
      return { display: 'none' };
    }
    const reach = handReach(layout(), sizes());
    const style: JSX.CSSProperties = {
      left: `${reach.left}px`,
      width: `${reach.width}px`,
      height: `${reach.height}px`,
    };
    if (props.open === 'up') {
      style.bottom = '0px';
    } else {
      style.top = '0px';
    }

    // Where the pointer still counts as on the hand.
    return style;
  };

  // The far hand's straight cut, as an inset below the row's own foot; open
  // on every other side, so a card leans and glows freely there.
  const clip = (): string | undefined => {
    if (props.open === 'up') {
      return undefined;
    }
    const band = room().band;
    const cut = farHandCut(sizes(), band, focus() !== undefined);

    // Cut below the row's foot by how far the cards show past it.
    return `inset(-100vh -100vw ${band - cut}px -100vw)`;
  };

  return (
    <div
      ref={(element) => {
        rowElement = element;
      }}
      class="relative h-full w-full transition-[clip-path] ease-out motion-reduce:transition-none"
      style={{
        '--face': `${sizes().face}px`,
        'clip-path': clip(),
        'transition-duration': `${settleMs}ms`,
      }}
      onPointerMove={(event) => {
        const box = event.currentTarget.getBoundingClientRect();
        setFocus(event.clientX - box.left);
      }}
      onPointerLeave={() => {
        setFocus(undefined);
      }}
      onFocusIn={(event) => {
        const card = event.target.closest<HTMLElement>('[data-dock-index]');
        const index = Number(card?.dataset.dockIndex);
        const centre = restingCentres(row())[index];
        if (Number.isInteger(index) && centre !== undefined) {
          setFocus(centre);
        }
      }}
      onFocusOut={(event) => {
        const next = event.relatedTarget;
        if (!(next instanceof Node) || !event.currentTarget.contains(next)) {
          setFocus(undefined);
        }
      }}
    >
      {/* While the hand is in use, the whole reach of its grown cards */}
      {/* hears the pointer: a pointer left in a gap the cards opened, or */}
      {/* where a card stood before it grew, is still on the hand, so the */}
      {/* hand does not settle under it and grow again. At rest it is */}
      {/* nothing, and the board beside the hand takes the pointer. */}
      <div aria-hidden="true" class="absolute" style={reachArea()} />
      <DockContext.Provider value={place}>
        {props.children}
      </DockContext.Provider>
    </div>
  );
}

/**
 * One card in a `PlayHandDock`, at its place in the row. Lit while it is a legal
 * choice, in woad once chosen, white under the pointer.
 */
function PlayHandDockCard(props: {
  /** The card's place in the row, from the left. */
  index: number;
  /** A legal choice now, or the one chosen. */
  lit?: boolean;
  /** The card chosen. */
  chosen?: boolean;
  /** The card's own data marks, such as `data-hand-card` and its group. */
  marks?: Record<string, string>;
  /** Extra classes from the caller, such as a dimmed card. */
  class?: string;
  /** Receives the card's element, for the caller's focus and flights. */
  ref?: (element: HTMLDivElement) => void;
  /** The face and the control laid over it. */
  children: JSX.Element;
}): JSX.Element {
  const place = useContext(DockContext);
  const style = (): JSX.CSSProperties => place?.(props.index) ?? {};

  return (
    <div
      ref={props.ref}
      {...props.marks}
      data-dock-index={props.index}
      data-lit={props.lit === true ? '' : undefined}
      data-chosen={props.chosen === true ? '' : undefined}
      class={`group/hand absolute top-0 left-0 w-(--face) [--glow:var(--color-legal)] transition-transform ease-out will-change-transform hover:[--glow:var(--color-hovered)] data-chosen:[--glow:var(--color-chosen)] data-lit:[filter:drop-shadow(0_0_0.35rem_color-mix(in_oklab,var(--glow)_95%,transparent))_drop-shadow(0_0_0.9rem_color-mix(in_oklab,var(--glow)_55%,transparent))] motion-reduce:transition-none [&_[class*='aspect-5']]:w-(--face) [&_[class*='aspect-5']]:max-w-none [&_img]:block [&_img]:rounded-none [&_p]:hidden ${props.class ?? ''}`}
      style={style()}
    >
      {props.children}
    </div>
  );
}

export { PlayHandDock, PlayHandDockCard };
