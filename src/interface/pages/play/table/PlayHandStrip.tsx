import { playerSideLabel } from '@application';
import type { PlayHandCardView } from '@ports';
import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';
import { FaceDownCardThumb, PublishedCardThumb } from '@interface/components';
import { createMemo, For, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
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
export function PlayHandStrip(props: {
  side: Accessor<PlayerSide>;
  handCards: Accessor<PlayHandCardView[]>;
  /** True when this choice is resolved by activating a card. */
  selectable: Accessor<boolean>;
  choicePending: Accessor<boolean>;
  canRefuseCommit: Accessor<boolean>;
  /** Far belt opens down onto the board. Near belt opens up. */
  open?: Accessor<'up' | 'down'>;
  onHandCardActivate: (cardId: string) => void;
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
  const showRefuse = (): boolean => props.canRefuseCommit();
  const total = (): number => hand().length + (showRefuse() ? 1 : 0);
  const sectionClass = (): string => {
    const open = props.open?.() ?? 'up';
    if (open === 'down') {
      return `${handSection} ${handLiftDown}`;
    }
    return `${handSection} ${handLiftUp}`;
  };
  const handCount = (): string => {
    const count = String(total());
    return count;
  };

  return (
    <Show when={total() > 0}>
      <section
        class={sectionClass()}
        style={{ '--hand-count': handCount() }}
        data-hand={props.side()}
        aria-label={`${playerSideLabel(props.side())} hand`}
      >
        <div class={handRow}>
          <Show when={showRefuse()}>
            <div class={handCard}>
              <div class={handLift} aria-hidden="true">
                <FaceDownCardThumb stamp="Skip" selected />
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
              const selected = (): boolean => card()?.highlight === 'selected';
              const legal = (): boolean => card()?.highlight === 'legal';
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
              return (
                <Show when={card()}>
                  {(view) => (
                    <div
                      class={handCard}
                      data-hand-card={id}
                      data-lit={selected() || legal() ? '' : undefined}
                    >
                      <div class={handLift} aria-hidden="true">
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
                      <Show
                        when={props.selectable()}
                        fallback={<span class={handHitStatic} />}
                      >
                        <button
                          type="button"
                          class={handHit}
                          aria-label={view().card.name}
                          aria-pressed={selected() || legal()}
                          disabled={!canActivate()}
                          onClick={() =>
                            props.onHandCardActivate(view().card.id)
                          }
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
