import { playerSideLabel } from '@application';
import type { PlayHandCardView } from '@ports';
import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';
import { FaceDownCardThumb, PublishedCardThumb } from '@interface/components';
import { For, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import {
  handCard,
  handHit,
  handHitStatic,
  handLift,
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
  onHandCardActivate: (cardId: string) => void;
  onRefuseCommit: () => void;
}): JSX.Element {
  const hand = (): PlayHandCardView[] => props.handCards();
  const showRefuse = (): boolean => props.canRefuseCommit();
  const total = (): number => hand().length + (showRefuse() ? 1 : 0);

  return (
    <Show when={total() > 0}>
      <section
        class={handSection}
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
          <For each={hand()}>
            {(card) => {
              const selected = (): boolean => card.highlight === 'selected';
              const legal = (): boolean => card.highlight === 'legal';
              const canActivate = (): boolean =>
                props.selectable() &&
                card.highlight !== 'none' &&
                !props.choicePending();
              return (
                <div
                  class={handCard}
                  data-lit={selected() || legal() ? '' : undefined}
                >
                  <div class={handLift} aria-hidden="true">
                    <PublishedCardThumb
                      kind="command"
                      id={card.card.id}
                      version={card.card.version}
                      name={card.card.name}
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
                      aria-label={card.card.name}
                      aria-pressed={selected() || legal()}
                      disabled={!canActivate()}
                      onClick={() => props.onHandCardActivate(card.card.id)}
                    />
                  </Show>
                </div>
              );
            }}
          </For>
        </div>
      </section>
    </Show>
  );
}
