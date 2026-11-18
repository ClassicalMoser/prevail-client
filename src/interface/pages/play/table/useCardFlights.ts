import type { CardFlight } from '@application';
import { createComputed, on } from 'solid-js';
import type { Accessor } from 'solid-js';

/** How long a card takes to cross the table, in milliseconds. */
const FLY_MS = 480;
/** How long a revealed card takes to turn over, in milliseconds. */
const FLIP_MS = 420;

// Read each time flights arrive, so a player who cuts motion mid-game is heard.
// The same helper is written in `board/BoardMoveToken`; compare before sharing.
function prefersReducedMotion(): boolean {
  const reduced = globalThis.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches;

  // The caller gets whether to skip the animation.
  return reduced;
}

// Find, not get: the table's parts exist only on the pages that draw them, so
// a missing one is an ordinary answer and the flight is skipped.
function find(selector: string): HTMLElement | undefined {
  const found = document.querySelector<HTMLElement>(selector);

  // The caller gets the element, or nothing when it is not on the page.
  return found ?? undefined;
}

/** The hand card a flight starts from: the named card, else the hand's first. */
function handOrigin(
  side: string,
  cardId: string | undefined,
): HTMLElement | undefined {
  // No hand on the page (the home tutorial), so no card to fly from.
  const hand = find(`[data-hand="${side}"]`);
  if (hand === undefined) {
    return undefined;
  }

  // The played card leaves from its own place in the hand; a card the strip
  // does not show (the opponent's) leaves from the hand's first.
  const cards = [...hand.querySelectorAll<HTMLElement>('[data-hand-card]')];
  const card =
    cards.find((item) => item.dataset.handCard === cardId) ?? cards[0];
  // The card's whole face is marked `data-card-face`: within a hand card,
  // which is a short clipped strip, or the card back of a hand with no strip
  // (the opponent's). The mark names it, so no layout is assumed.
  const face = (card ?? hand).querySelector<HTMLElement>('[data-card-face]');

  // The caller gets the element to copy the picture from.
  return face ?? undefined;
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
  // A face-up card travels as its picture; a card without one as a card back.
  const face = source.querySelector('img');
  if (face !== null) {
    const picture = document.createElement('img');
    picture.src = face.currentSrc === '' ? face.src : face.currentSrc;
    picture.alt = '';
    picture.style.objectFit = 'contain';

    // The caller gets the copy and where it starts.
    return { ghost: picture, box: face.getBoundingClientRect() };
  }
  const back = document.createElement('div');
  back.className =
    'texture-leather-30 rounded-[0.15rem] border border-bronze/60 bg-card-back';

  // The caller gets a card back and where the source sits.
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

  // A place with no size is not on screen (a hidden band), so nothing flies.
  if (from.width === 0 || to.width === 0) {
    return;
  }

  // The copy floats above the table at the source's own place and size, and
  // takes no pointer events, so it never steals a click.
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
  // The copy is for the eye; the card's real place already names it.
  ghost.setAttribute('aria-hidden', 'true');
  document.body.append(ghost);

  // The place the card is going to stays blank until it lands, so the card is
  // never seen in two places.
  if (hold !== undefined) {
    hold.style.opacity = '0';
  }
  // The card lands centred on its target at one scale: never stretched,
  // whatever shape the place it lands in.
  const factor = Math.min(to.width / from.width, to.height / from.height);
  const dx = to.left + to.width / 2 - (from.width * factor) / 2 - from.left;
  const dy = to.top + to.height / 2 - (from.height * factor) / 2 - from.top;
  // `forwards` holds the copy at the target until it is removed on landing.
  const flight = ghost.animate(
    [
      { transform: 'none' },
      { transform: `translate(${dx}px, ${dy}px) scale(${factor})` },
    ],
    { duration: FLY_MS, easing: 'ease-in-out', fill: 'forwards' },
  );
  // Landing removes the copy and shows the real card beneath it. A cancelled
  // flight lands too, so no copy is left on the page.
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

// One flight: the three things a card does in a round (§4.1: it is played face
// down, revealed, then goes to the played pile at cleanup, §4.5).
function start(flight: CardFlight): void {
  // The seat's in-play slot is every flight's anchor; without it, nothing
  // flies.
  const slot = find(`[data-in-play-card="${flight.side}"]`);
  if (slot === undefined) {
    return;
  }

  // A card is played from the hand onto the seat's slot.
  if (flight.kind === 'play') {
    const origin = handOrigin(flight.side, flight.cardId);
    if (origin !== undefined) {
      fly(origin, slot, slot);
    }
    return;
  }

  // At cleanup the card in play goes to the played pile.
  if (flight.kind === 'retire') {
    // The card lands on the pile's top card, not its caption.
    const pile = find(`[data-pile="played-${flight.side}"] [data-card-face]`);
    if (pile !== undefined && slot.childElementCount > 0) {
      fly(slot, pile, undefined);
    }
    return;
  }
  // Any other flight is the reveal: both cards turn over (§4.1).
  // The face is drawn when the event is folded in, just after this returns.
  queueMicrotask(() => {
    flip(slot);
  });
}

/**
 * Plays the card flights the table is sent: hand to in-play, the turn-over of
 * a reveal, and in-play to the played pile. Each flight reads where cards sit
 * now, so the flights must be sent before the event is folded into the view.
 * It finds the places by their data attributes, so it works for any page that
 * draws the hands, slots, and piles. With motion cut it does nothing.
 */
function useCardFlights(flights: Accessor<CardFlight[]>): void {
  // A computed runs inside the update that set the flights, before the table redraws.
  // `defer` skips the first run, so a page that mounts with flights already
  // set does not replay them.
  createComputed(
    on(
      flights,
      (next) => {
        // With motion cut, the table simply shows the result.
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
