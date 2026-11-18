import { dockLayout } from '@interface/lib';
import type { DockCard } from '@interface/lib';
import {
  createContext,
  createMemo,
  createSignal,
  onCleanup,
  onMount,
  useContext,
} from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

/** How much of each card the next one covers at rest. */
const overlap = 0.4;
/** The narrowest a card at rest may be, in CSS pixels. */
const narrowestFace = 28;
/** The widest a card at rest may be, in board squares (`--u`). */
const widestFace = 2.32;
/** A grown card is at least this wide, in CSS pixels, so its name reads. */
const readableFace = 176;
/** Or this many board squares, where a square is large. */
const readableSquares = 3.2;
/** How far from the pointer cards still grow, in resting card widths. */
const reachFaces = 2.2;
/**
 * How far a card at rest leans anticlockwise, in degrees. Each card shows 0.6
 * of its width past the next, and the name band runs about 0.09 of a card's
 * width down from its top edge: a lean whose tangent is 0.09 / 0.6 lifts the
 * whole band clear of the next card, whatever the hand's size.
 */
const restingLean = 9;
/** A grown card stands no taller than this share of the window. */
const tallestShare = 0.55;
/** How long the hand takes to settle as the pointer comes or goes, in ms. */
const settleMs = 260;
/** How closely it follows the pointer moving along it, in ms. */
const trackMs = 90;

/** Where one card of the dock goes: its place, its growth and its depth. */
interface DockPlace {
  /** The card's style: its position, scale and stacking. */
  style: JSX.CSSProperties;
  /** How near the pointer it is, from 0 to 1. */
  reach: number;
}

// Handed to each `PlayHandDockCard` by its `PlayHandDock`.
const DockContext = createContext<(index: number) => DockPlace>();

/**
 * A row of cards along one edge of the table, laid over one another and
 * running off the edge, as cards held at a table do. As the pointer moves
 * along the row, or focus moves through it, the cards nearest grow, rise and
 * push their neighbours apart (`dockLayout`), so the one under it shows whole;
 * nothing is cropped. `up` is the near edge: cards rise over the board and
 * their lower part tucks under the bar below. `down` is the far edge on a
 * watch: cards hang and grow down. Each card is a `PlayHandDockCard`.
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
  // The row's width and the table's square, kept as the table resizes.
  const [width, setWidth] = createSignal(0);
  const [square, setSquare] = createSignal(0);
  // The band's height: the hand's row fills it, between the board's edge and
  // the table's.
  const [band, setBand] = createSignal(0);
  // Where the pointer or focus is along the row; nothing when it is away.
  const [focus, setFocusAt] = createSignal<number | undefined>();
  // The window's height, which caps how tall a grown card stands.
  const [windowHeight, setWindowHeight] = createSignal(window.innerHeight);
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
      setWidth(entry.contentRect.width);
      setBand(entry.contentRect.height);
      setWindowHeight(window.innerHeight);
      // The square is set on the table by `PlayTableFrame` as `--u`.
      const u = Number.parseFloat(
        getComputedStyle(element).getPropertyValue('--u'),
      );
      setSquare(Number.isFinite(u) ? u : 0);
    });
    observer.observe(element);
    onCleanup(() => {
      observer.disconnect();
    });
  });

  // A card's width at rest: the row's width shared out, no wider than the
  // band shows well (the band shows the top seven-twelfths of a card), within
  // its bounds.
  const face = createMemo((): number => {
    const count = Math.max(1, props.count());
    const shared = (width() - 24) / (overlap + (1 - overlap) * count);
    const widest = square() > 0 ? square() * widestFace : 144;
    const fits = band() > 0 ? (band() * 12) / 7 : widest;
    const size = Math.min(widest, fits, Math.max(narrowestFace, shared));
    return size;
  });
  // How much of each card shows at rest: the band the table gives the hand,
  // from the board's edge to the table's, or all of a card that fits in it.
  const peek = (): number => {
    const height = (face() * 7) / 5;
    const shown = band() > 0 ? band() : Math.max(36, (face() * 7) / 12);
    return Math.min(shown, height);
  };
  // A grown card is wide enough to read, however small the hand at rest, but
  // no taller than a share of the window.
  const magnify = (): number => {
    const readable = Math.max(readableFace, square() * readableSquares);
    const tallest = (windowHeight() * tallestShare * 5) / 7;
    const scale = Math.max(1.35, Math.min(readable, tallest) / face());
    return scale;
  };
  const layout = createMemo((): DockCard[] => {
    const cards = dockLayout({
      count: props.count(),
      face: face(),
      overlap,
      magnify: magnify(),
      radius: face() * reachFaces,
      width: width(),
      focus: focus(),
    });
    return cards;
  });
  // How much of a card shows past the edge at a reach: the band at rest, all
  // of the grown card under the pointer.
  const shownOf = (reach: number): number => {
    const height = (face() * 7) / 5;
    return peek() + reach * (height * magnify() - peek());
  };
  // The far hand is cut along one straight line, as a slot in the table's
  // edge would hide it: at the band's foot at rest, and as low as the most
  // reached card needs to show whole. One line, not one cut per card, so the
  // hand's foot is straight whatever each card leans or grows.
  const cutLine = createMemo((): number =>
    Math.max(peek(), ...layout().map((card) => shownOf(card.reach))),
  );

  // The card nearest the pointer, the one brought to the front; none while
  // the pointer is away.
  const active = createMemo((): number | undefined => {
    let nearest: number | undefined;
    let best = 0;
    layout().forEach((card, index) => {
      if (card.reach > best) {
        best = card.reach;
        nearest = index;
      }
    });
    return nearest;
  });
  // A grown card rises until, under the pointer, all of it stands clear of
  // the edge.
  const place = (index: number): DockPlace => {
    const card = layout()[index] ?? { left: 0, scale: 1, reach: 0 };
    // The near hand rises over the board, its foot tucked under the bar. The
    // far hand keeps its top edge level and hangs down over the board; the
    // row cuts it along one straight line (`cutLine`).
    const lift = props.open === 'up' ? peek() - shownOf(card.reach) : 0;
    // Every card keeps the overlap it rests in, each over the one to its
    // left; only the active card comes to the front.
    const depth = index === active() ? props.count() + 1 : index;
    // A card leans while it rests, so its name shows past the next, and
    // stands up as it is reached; both hands lean alike.
    const lean = -restingLean * (1 - card.reach);
    // The near hand leans about the top's middle. The far hand hangs from the
    // table's far edge, so it leans about its top right corner: no part of
    // its top rises past the edge to hide its name.
    const pivot = props.open === 'up' ? 0 : face() / 2;
    const leanAbout = `translate(${pivot}px, 0) rotate(${lean}deg) translate(${-pivot}px, 0)`;
    const style: JSX.CSSProperties = {
      transform: `translate(${card.left}px, ${lift}px) ${leanAbout} scale(${card.scale})`,
      'transition-duration': `${settling() ? settleMs : trackMs}ms`,
      'transform-origin': 'top center',
      'z-index': depth,
    };

    return { style, reach: card.reach };
  };

  // The space the grown cards take, from the leftmost card's edge to the
  // rightmost's and as tall as a card grows, rising from the row's foot at
  // the near edge and hanging from its top at the far edge.
  const reachArea = (): JSX.CSSProperties => {
    const cards = layout();
    if (focus() === undefined || cards.length === 0) {
      return { display: 'none' };
    }
    const left = Math.min(...cards.map((card) => card.left));
    const right = Math.max(
      ...cards.map((card) => card.left + face() * card.scale),
    );
    const tall = ((face() * 7) / 5) * magnify();
    const style: JSX.CSSProperties = {
      left: `${left}px`,
      width: `${right - left}px`,
      height: `${tall}px`,
    };
    if (props.open === 'up') {
      style.bottom = '0px';
    } else {
      style.top = '0px';
    }

    // Where the pointer still counts as on the hand.
    return style;
  };

  // The resting centre of card `index`, where focus on it is taken to be.
  const restingCentre = (index: number): number => {
    const stride = face() * (1 - overlap);
    const count = props.count();
    const restWidth = face() + stride * (count - 1);
    const centre = (width() - restWidth) / 2 + face() / 2 + index * stride;
    return centre;
  };

  return (
    <div
      ref={(element) => {
        rowElement = element;
      }}
      class="relative h-full w-full transition-[clip-path] ease-out motion-reduce:transition-none"
      style={{
        '--face': `${face()}px`,
        // The far hand's cut, below the row's own foot; open on every other
        // side, so a card leans and glows freely there.
        'clip-path':
          props.open === 'down'
            ? `inset(-100vh -100vw ${band() - cutLine()}px -100vw)`
            : undefined,
        'transition-duration': `${settling() ? settleMs : trackMs}ms`,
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
        if (Number.isInteger(index)) {
          setFocus(restingCentre(index));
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
  const style = (): JSX.CSSProperties => place?.(props.index).style ?? {};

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
