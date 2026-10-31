import type { PlaySetupUnitGroup } from '@ports';
import { PublishedCardThumb } from '@interface/components';
import { For, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import {
  handCard,
  handCount,
  handHit,
  handLift,
  handLiftUp,
  handRow,
  handSection,
} from './handDock';

/**
 * Setup units — one face per type; dock enlarge follows peek hit targets.
 */
export function PlaySetupUnitStrip(props: {
  groups: Accessor<PlaySetupUnitGroup[]>;
  choicePending: Accessor<boolean>;
  onSelectSetupUnitType: (typeId: string) => void;
}): JSX.Element {
  const typeCount = (): string => {
    const count = String(props.groups().length);
    return count;
  };

  return (
    <Show when={props.groups().length > 0}>
      <section
        class={`${handSection} ${handLiftUp}`}
        style={{ '--hand-count': typeCount() }}
        aria-label="Units to place"
      >
        <div class={handRow}>
          <For each={props.groups()}>
            {(group) => (
              <div
                class={handCard}
                classList={{ 'opacity-[0.42]': group.remaining === 0 }}
                data-lit={group.selected ? '' : undefined}
              >
                <div class={handLift} aria-hidden="true">
                  <PublishedCardThumb
                    kind="unit"
                    id={group.unitType.id}
                    version={group.unitType.version}
                    name={group.unitType.name}
                    size="hand"
                    hideCaption
                    frame="bare"
                    disableHoverPreview
                  />
                  <Show when={group.total > 1}>
                    <span class={handCount}>{group.remaining}</span>
                  </Show>
                </div>
                <button
                  type="button"
                  class={handHit}
                  aria-label={group.selectLabel}
                  aria-pressed={group.selected}
                  disabled={props.choicePending()}
                  onClick={() => props.onSelectSetupUnitType(group.unitType.id)}
                />
              </div>
            )}
          </For>
        </div>
      </section>
    </Show>
  );
}
