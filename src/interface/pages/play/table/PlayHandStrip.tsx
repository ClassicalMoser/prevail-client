import { playerSideLabel } from '@application';
import type { PlayHandCardView } from '@ports';
import type {
  CommandCard,
  PlayerSide,
} from '@classicalmoser/prevail-rules/domain';
import { FaceDownCardThumb, PublishedCardThumb } from '@interface/components';
import { inspectGroup } from '@interface/lib';
import { createMemo, createUniqueId, For, onCleanup, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { focusIfLost } from '../focusIfLost';
import {
  handCard,
  handHit,
  handHitStatic,
  handLift,
  handLiftDown,
  handLiftUp,
  handRow,
  handSection,
} from './handDock';

/**
 * One side's hand — title-band peek; dock enlarge follows the small hit targets
 * (expanded art does not steal hover from neighbors).
 * `side` names the belt. It is not "your" hand.
 */
// The player sees a row of cards peeking along their belt; pointing at or
// focusing one lifts and enlarges it, and when a choice is answered by a card,
// clicking it plays it. Mounted by `PlayPage` (near) and `BotVsBotPage` (both).
// TODO(wrong): `aria-pressed` marks a card as legal or selected, but a legal card is not a toggle that is on; `aria-pressed` is for on/off only (UI.md ARIA; listed under Known violations).
// TODO(composition): the `handCard`/`handLift`/`handHit` trio is applied here twice (the skip card and each hand card) and again in `PlaySetupUnitStrip`.
export function PlayHandStrip(props: {
  /** The belt this strip is on; not a claim that it is the viewer's hand. */
  side: Accessor<PlayerSide>;
  /** The cards held, each with a highlight for the open choice. */
  handCards: Accessor<PlayHandCardView[]>;
  /** A command card's text in words, for a reader who cannot see its face. */
  describe: (card: CommandCard) => string;
  /** True when this choice is resolved by activating a card. */
  selectable: Accessor<boolean>;
  /** A choice is with the server; cards cannot be played meanwhile. */
  choicePending: Accessor<boolean>;
  /** The rules allow declining to commit; a skip card is added. */
  canRefuseCommit: Accessor<boolean>;
  /** Far belt opens down onto the board. Near belt opens up. */
  open?: Accessor<'up' | 'down'>;
  /** The player chose this card for the open choice. */
  onHandCardActivate: (cardId: string) => void;
  /** The player chose not to commit. */
  onRefuseCommit: () => void;
}): JSX.Element {
  const hand = (): PlayHandCardView[] => props.handCards();
  // `<For>` keeps a row when the item is `===` to the previous one.
  // A view wrapper is new every snapshot, so the id string is the key.
  const handIds = createMemo((): string[] => {
    const cards = hand();
    const ids = cards.map((item) => item.card.id);
    return ids;
  });
  // Skipping a commit is shown as one more card, so the row is its true length.
  const showRefuse = (): boolean => props.canRefuseCommit();
  const total = (): number => hand().length + (showRefuse() ? 1 : 0);

  // The near belt opens up over the board; the far one opens down onto it.
  const sectionClass = (): string => {
    const open = props.open?.() ?? 'up';
    if (open === 'down') {
      // The caller gets the far belt's classes.
      return `${handSection} ${handLiftDown}`;
    }

    // The caller gets the near belt's classes.
    return `${handSection} ${handLiftUp}`;
  };
  // The row sizes its overlap from the card count, set as a CSS variable.
  const handCount = (): string => {
    const count = String(total());

    // The caller gets the count as the variable's value.
    return count;
  };

  // The hand's container, where focus rests when the card the player was on
  // is played and no card is left to take it.
  let section: HTMLElement | undefined;

  // The player's place: the next card that can be chosen, else the hand.
  const nextCardOrHand = (): HTMLElement | undefined => {
    const next = section?.querySelector<HTMLElement>(
      'button:not(:disabled):not([aria-disabled="true"])',
    );

    // The caller gets the next live card, or the hand itself.
    return next ?? section;
  };

  return (
    // An empty hand draws nothing, so no band holds the place of cards.
    <Show when={total() > 0}>
      <section
        ref={(element) => {
          section = element;
        }}
        // Focusable by script only, as the place focus returns to.
        tabindex="-1"
        class={sectionClass()}
        style={{ '--hand-count': handCount() }}
        data-hand={props.side()}
        aria-label={`${playerSideLabel(props.side())} hand`}
      >
        <div class={handRow}>
          {/* Skip is a face-down card, so the choice reads as a card. */}
          <Show when={showRefuse()}>
            <div class={handCard}>
              {/* The picture is hidden; the button's label names it. */}
              <div class={handLift} aria-hidden="true" data-card-face>
                <FaceDownCardThumb stamp="Skip" />
              </div>
              <button
                type="button"
                class={handHit}
                aria-label="Skip commit"
                disabled={props.choicePending()}
                onClick={() => props.onRefuseCommit()}
              />
            </div>
          </Show>
          <For each={handIds()}>
            {(id) => {
              const card = createMemo((): PlayHandCardView | undefined => {
                const cards = hand();
                const found = cards.find((item) => item.card.id === id);
                return found;
              });
              // The row is keyed by id, so find this card's latest view in it.
              const selected = (): boolean => card()?.highlight === 'selected';
              const legal = (): boolean => card()?.highlight === 'legal';
              // A card is live only when the open choice is answered by a card,
              // the card is among the options, and no choice is in flight.
              const canActivate = (): boolean => {
                const current = card();
                if (current === undefined) {
                  return false;
                }
                const allowed =
                  props.selectable() &&
                  current.highlight !== 'none' &&
                  !props.choicePending();
                return allowed;
              };
              // The card the player is on may be the one just played. It leaves
              // the row, and focus would fall to the page, so the cleanup
              // sends it to the next card, or the hand, once the card is
              // gone. It runs before the DOM is cleared, so focus is still
              // readable here.
              let cardElement: HTMLDivElement | undefined;
              // The card's text in words, which the card's control names as
              // its description; the face itself is hidden.
              const descriptionId = createUniqueId();
              onCleanup(() => {
                const held = cardElement?.contains(document.activeElement);
                if (held === true) {
                  focusIfLost(nextCardOrHand);
                }
              });
              return (
                <Show when={card()}>
                  {(view) => (
                    <div
                      ref={(element) => {
                        cardElement = element;
                      }}
                      class={handCard}
                      // The control lies beside the face, not around it, so
                      // the card is a group for the inspect layer.
                      {...inspectGroup}
                      data-hand-card={id}
                      data-lit={selected() || legal() ? '' : undefined}
                      data-chosen={selected() ? '' : undefined}
                    >
                      {/* The thumb is picture only; hover preview off. */}
                      <div class={handLift} aria-hidden="true" data-card-face>
                        <PublishedCardThumb
                          kind="command"
                          id={view().card.id}
                          version={view().card.version}
                          name={view().card.name}
                          size="hand"
                          hideCaption
                          frame="bare"
                          disableHoverPreview
                        />
                      </div>
                      <span id={descriptionId} class="sr-only">
                        {props.describe(view().card)}
                      </span>
                      {/* A button only when a card can be chosen. Otherwise */}
                      {/* the card is still a stop for the keyboard, named */}
                      {/* and described, so it can be read and held up */}
                      {/* (hold Alt) as the pointer can. */}
                      <Show
                        when={props.selectable()}
                        fallback={
                          <figure
                            class={handHitStatic}
                            // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- focused only to be read and inspected (hold Alt); it does nothing on its own
                            tabIndex={0}
                            aria-describedby={descriptionId}
                          >
                            <figcaption class="sr-only">
                              {view().card.name}
                            </figcaption>
                          </figure>
                        }
                      >
                        <button
                          type="button"
                          class={handHit}
                          aria-label={view().card.name}
                          aria-describedby={descriptionId}
                          aria-pressed={selected() || legal()}
                          // Disabled, not hidden: a card that cannot be played
                          // stays on the belt, since the hand is the army
                          // (§3.1.2).
                          // `aria-disabled`, not `disabled`, so it keeps focus
                          // and can still be read and inspected.
                          aria-disabled={!canActivate()}
                          onClick={() => {
                            if (canActivate()) {
                              props.onHandCardActivate(view().card.id);
                            }
                          }}
                        />
                      </Show>
                    </div>
                  )}
                </Show>
              );
            }}
          </For>
        </div>
      </section>
    </Show>
  );
}
