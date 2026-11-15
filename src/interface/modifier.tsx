import type { Modifier } from '@classicalmoser/prevail-rules/domain';
import { createMemo, For, Show } from 'solid-js';
import type { JSX } from 'solid-js';
// TODO(wrong): the directory is `assets/Icons` (capital I), so these three paths break on a case-sensitive file system; the file is unused, which hides it, and `statIcon.ts` already imports the same icons. What would settle it: delete this file, or import from `statIcon.ts`.
import AttackIcon from '../assets/icons/Attack Icon.svg';
import FlexibilityIcon from '../assets/icons/Flexibility Icon.svg';
import RangeIcon from '../assets/icons/Ranged Icon.svg';

/** Icon for modifier types that have one. Other stats render their type name. */
function iconSrcForModifierType(
  modifierType: Modifier['type'],
): string | undefined {
  switch (modifierType) {
    case 'attack': {
      return AttackIcon;
    }
    case 'range': {
      return RangeIcon;
    }
    case 'flexibility': {
      return FlexibilityIcon;
    }
    default: {
      return undefined;
    }
  }
}

/**
 * A card modifier as signed icons: "+" and one icon per point, or its type
 * name where it has no icon. A zero modifier draws nothing.
 */
// TODO(composition): nothing mounts `ModifierComponent` (searched src/); card rows draw modifiers through `card-list-marks`. What would settle it: remove it.
// TODO(wrong): `alt={modifierType}` shows the rules' enum key ("flexibility") to a screen reader, and the fallback `<p>` shows it to a player; UI.md: never show an internal value. What would settle it: a name from application.
export const ModifierComponent = (props: {
  /** The modifier to draw: its stat and its signed value. */
  modifier: Modifier;
}): JSX.Element => {
  // One read of the modifier, shaped for drawing, so the JSX reads plain names.
  const display = createMemo(() => {
    const modifierType = props.modifier.type;
    const modifierValue = props.modifier.value;
    const modifierPositive = modifierValue > 0;
    const displaySign = modifierPositive ? '+' : '-';
    const displayIcon = iconSrcForModifierType(modifierType);

    return {
      modifierType,
      modifierValue,
      modifierPositive,
      displaySign,
      displayIcon,
    };
  });

  // A modifier of zero changes nothing, so it is not drawn.
  return (
    <Show when={display().modifierValue !== 0}>
      <div class="flex flex-row items-center gap-0.5">
        {display().displaySign}
        <For each={Array.from({ length: Math.abs(display().modifierValue) })}>
          {() =>
            display().displayIcon !== undefined ? (
              <img
                src={display().displayIcon}
                alt={display().modifierType}
                class="inline-block max-h-5 max-w-5 object-contain"
              />
            ) : (
              <p>{display().modifierType}</p>
            )
          }
        </For>
      </div>
    </Show>
  );
};
