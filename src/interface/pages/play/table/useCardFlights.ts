import type { CardFlight } from '@application';
import { createComputed, on } from 'solid-js';
import type { Accessor } from 'solid-js';

/** How long a card takes to cross the table, in milliseconds. */
const FLY_MS = 480;
/** How long a revealed card takes to turn over, in milliseconds. */
const FLIP_MS = 420;

function prefersReducedMotion(): boolean {
  const reduced = globalThis.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches;
  return reduced;
}

function find(selector: string): HTMLElement | undefined {
  const found = document.querySelector<HTMLElement>(selector);
  return found ?? undefined;
}

/** The hand card a flight starts from: the named card, else the hand's first. */
function handOrigin(
  side: string,
  cardId: string | undefined,
): HTMLElement | undefined {
  const hand = find(`[data-hand="${side}"]`);
  if (hand === undefined) {
    return undefined;
  }
  const cards = [...hand.querySelectorAll<HTMLElement>('[data-hand-card]')];
  const card =
    cards.find((item) => item.dataset.handCard === cardId) ?? cards[0];
  // A hand card is a short clipped strip; its first child is the whole face.
  // The opponent's hand has no strip, and its first child is the card back.
  const face = (card ?? hand).firstElementChild;
  return face instanceof HTMLElement ? face : (card ?? hand);
}

/**
 * The card as it should travel: a bare picture of its face, or a card back
 * when the source has no face to show. Copying the source's markup would carry
 * its sizing with it, and that sizing belongs to the hand and the slab.
 */
function ghostOf(source: HTMLElement): {
  ghost: HTMLElement;
  box: DOMRect;
} {
  const face = source.querySelector('img');
  if (face !== null) {
    const picture = document.createElement('img');
    picture.src = face.currentSrc === '' ? face.src : face.currentSrc;
    picture.alt = '';
    picture.style.objectFit = 'contain';
    return { ghost: picture, box: face.getBoundingClientRect() };
  }
  const back = document.createElement('div');
  back.className =
    'texture-leather texture-opacity-40 rounded-[0.15rem] border border-bronze/60 bg-card-back';
  return { ghost: back, box: source.getBoundingClientRect() };
}

/**
 * Fly a copy of the card in `source` onto `target`. The copy is made now, so
 * the source may leave the page the moment this returns. `hold` stays hidden
 * under the copy until it lands, so the card is never seen twice.
 */
function fly(
  source: HTMLElement,
  target: HTMLElement,
  hold: HTMLElement | undefined,
): void {
  const { ghost, box: from } = ghostOf(source);
  const to = target.getBoundingClientRect();
  if (from.width === 0 || to.width === 0) {
    return;
  }
  Object.assign(ghost.style, {
    position: 'fixed',
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
    margin: '0',
    pointerEvents: 'none',
    zIndex: '200',
    transformOrigin: 'top left',
  });
  ghost.setAttribute('aria-hidden', 'true');
  document.body.append(ghost);
  if (hold !== undefined) {
    hold.style.opacity = '0';
  }
  // The card lands centred on its target at one scale: never stretched,
  // whatever shape the place it lands in.
  const factor = Math.min(to.width / from.width, to.height / from.height);
  const dx = to.left + to.width / 2 - (from.width * factor) / 2 - from.left;
  const dy = to.top + to.height / 2 - (from.height * factor) / 2 - from.top;
  const flight = ghost.animate(
    [
      { transform: 'none' },
      { transform: `translate(${dx}px, ${dy}px) scale(${factor})` },
    ],
    { duration: FLY_MS, easing: 'ease-in-out', fill: 'forwards' },
  );
  const land = (): void => {
    ghost.remove();
    if (hold !== undefined) {
      hold.style.opacity = '';
    }
  };
  flight.addEventListener('finish', land);
  flight.addEventListener('cancel', land);
}

/** Turn the card in a slot over about its long edge. Runs once the slot holds the face. */
function flip(slot: HTMLElement): void {
  slot.animate(
    [
      { transform: 'perspective(700px) rotateY(-90deg)' },
      { transform: 'perspective(700px) rotateY(0deg)' },
    ],
    { duration: FLIP_MS, easing: 'ease-out' },
  );
}

function start(flight: CardFlight): void {
  const slot = find(`[data-in-play-card="${flight.side}"]`);
  if (slot === undefined) {
    return;
  }
  if (flight.kind === 'play') {
    const origin = handOrigin(flight.side, flight.cardId);
    if (origin !== undefined) {
      fly(origin, slot, slot);
    }
    return;
  }
  if (flight.kind === 'discard') {
    // The pile's first child is the card back; the section also holds a caption.
    const pile = find(`[data-pile="discard-${flight.side}"] > div`);
    if (pile !== undefined && slot.childElementCount > 0) {
      fly(slot, pile, undefined);
    }
    return;
  }
  // The face is drawn when the event is folded in, just after this returns.
  queueMicrotask(() => {
    flip(slot);
  });
}

/**
 * Plays the card flights the table is sent: hand to in-play, the turn-over of
 * a reveal, and in-play to the discard pile. Each flight reads where cards sit
 * now, so the flights must be sent before the event is folded into the view.
 * It finds the places by their data attributes, so it works for any page that
 * draws the hands, slots, and piles. With motion cut it does nothing.
 */
function useCardFlights(flights: Accessor<CardFlight[]>): void {
  // A computed runs inside the update that set the flights, before the table redraws.
  createComputed(
    on(
      flights,
      (next) => {
        if (prefersReducedMotion()) {
          return;
        }
        for (const flight of next) {
          start(flight);
        }
      },
      { defer: true },
    ),
  );
}

export { useCardFlights };
