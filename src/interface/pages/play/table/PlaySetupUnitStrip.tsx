import { unitCardDescription } from '@application';
import type { SetupUnitTypeGroup } from '@application';
import { PublishedCardThumb } from '@interface/components';
import { inspectGroup } from '@interface/lib';
import { createUniqueId, For, Show } from 'solid-js';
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
// The player sees one card per unit type still to place and clicks one to take
// the next unit of that type onto the board (§3.5). Mounted by `PlayPage` in
// place of the hand during setup.
// TODO(composition): the `handCard`/`handLift`/`handHit` trio is repeated from `PlayHandStrip`.
export function PlaySetupUnitStrip(props: {
  /** The unit types, each with how many remain and whether it is picked. */
  groups: Accessor<SetupUnitTypeGroup[]>;
  /** A choice is with the server; a pick would race it. */
  choicePending: Accessor<boolean>;
  /** The player picked this unit type to place next. */
  onSelectSetupUnitType: (typeId: string) => void;
}): JSX.Element {
  // The row sizes its overlap from the number of types.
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
            {(group) => {
              // The type's card in words, which the button names as its
              // description; the face itself is hidden.
              const descriptionId = createUniqueId();
              return (
                <div
                  class={handCard}
                  // The button lies beside the face, not around it, so the
                  // card is a group for the inspect layer.
                  {...inspectGroup}
                  // A type with none left is dimmed but kept, so the roster stays
                  // whole; this is an opacity, not a material tier (UI.md).
                  classList={{ 'opacity-[0.42]': group.remaining === 0 }}
                  // Lit while it may be picked or is picked, so the strip marks
                  // a legal choice as the board and the hand do.
                  data-lit={
                    group.selected ||
                    (group.remaining > 0 && !props.choicePending())
                      ? ''
                      : undefined
                  }
                  data-chosen={group.selected ? '' : undefined}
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
                    {/* A count only for more than one copy (§3.1.4). */}
                    <Show when={group.total > 1}>
                      <span class={handCount}>{group.remaining}</span>
                    </Show>
                  </div>
                  <span id={descriptionId} class="sr-only">
                    {unitCardDescription(group.unitType)}
                  </span>
                  <button
                    type="button"
                    class={handHit}
                    aria-label={group.selectLabel}
                    aria-describedby={descriptionId}
                    // `aria-pressed` is right here: picking a type is on or off.
                    aria-pressed={group.selected}
                    disabled={props.choicePending()}
                    onClick={() =>
                      props.onSelectSetupUnitType(group.unitType.id)
                    }
                  />
                </div>
              );
            }}
          </For>
        </div>
      </section>
    </Show>
  );
}
