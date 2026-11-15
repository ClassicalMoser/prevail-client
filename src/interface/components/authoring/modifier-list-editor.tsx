import {
  maxCardModifiers,
  modifierName,
  statModifierChoices,
} from '@application';
import type { Modifier } from '@classicalmoser/prevail-rules/domain';
import { Index, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { Button } from '../button';
import { NumberField } from '../number-field';
import { Select } from '../select';

/**
 * A card's modifiers, one line each: the stat, the change, and Remove. Each
 * line is a fieldset named for its modifier ("Attack +1"), so its controls are
 * read in context without repeating their labels on every line.
 *
 * Lines are kept by position (`Index`), not by object: an edit replaces the
 * modifier object, and keying by object would rebuild the line under the
 * focus being typed into. Remove is bronze: taking a modifier out of a draft
 * is undone by adding it back, so it is not destructive.
 *
 * A part of a card holds at most two modifiers (`maxCardModifiers`, the
 * rules' limit), and a round effect at least one (`min`). At either bound,
 * Add or Remove is aria-disabled rather than disabled or gone: it keeps the
 * focus that just pressed it, and the hint says why.
 */
export const ModifierListEditor = (props: {
  /**
   * Keeps the ids of this editor's controls apart from another editor's on the
   * same page.
   */
  idPrefix: string;
  /** The fewest the part may hold: 1 for a round effect, which must change something. Default 0. */
  min?: number;
  /** The modifiers as they stand in the draft. */
  modifiers: Accessor<Modifier[]>;
  /**
   * Hands back the whole new list; the editor hook replaces the draft with it.
   */
  onChange: (modifiers: Modifier[]) => void;
}): JSX.Element => {
  // One line changes; the others are copied as they were.
  const updateModifier = (index: number, patch: Partial<Modifier>): void => {
    props.onChange(
      props.modifiers().map((modifier, modifierIndex) => {
        if (modifierIndex !== index) {
          return modifier;
        }
        return {
          type: patch.type === undefined ? modifier.type : patch.type,
          value: patch.value === undefined ? modifier.value : patch.value,
        };
      }),
    );
  };

  // The bounds the rules set on a card part; the Add and Remove buttons stay
  // focusable at them (see the header) and the guards here refuse the press.
  const full = (): boolean => props.modifiers().length >= maxCardModifiers;
  const atMin = (): boolean => props.modifiers().length <= (props.min ?? 0);
  const hint = (): string =>
    (props.min ?? 0) > 0 ? 'One or two.' : 'Up to two.';

  const addModifier = (): void => {
    if (full()) {
      return;
    }
    props.onChange([...props.modifiers(), { type: 'attack', value: 1 }]);
  };

  const removeId = (index: number): string =>
    `${props.idPrefix}-modifier-remove-${index}`;
  const addId = (): string => `${props.idPrefix}-modifier-add`;

  // Remove takes its own row, and the button with it. Focus goes to the row
  // that moves up into its place, or to Add when it was the last, rather
  // than falling to the page.
  const removeModifier = (index: number): void => {
    if (atMin()) {
      return;
    }
    props.onChange(
      props.modifiers().filter((_, modifierIndex) => modifierIndex !== index),
    );
    const nextRemove = `#${CSS.escape(removeId(index))}`;
    const add = `#${CSS.escape(addId())}`;
    queueMicrotask(() => {
      const next =
        document.querySelector<HTMLElement>(nextRemove) ??
        document.querySelector<HTMLElement>(add);
      next?.focus();
    });
  };

  return (
    <div class="flex flex-col gap-2">
      <Show
        when={props.modifiers().length > 0}
        fallback={<p class="text-muted-foreground text-xs">No modifiers.</p>}
      >
        <ul class="flex flex-col gap-2">
          <Index each={props.modifiers()}>
            {(modifier, index) => (
              <li>
                <fieldset class="m-0 flex min-w-0 items-center gap-2 border-0 p-0">
                  {/* The legend names the line for a screen reader ("Attack */}
                  {/* +1"), so the Stat, Value and Remove controls need not */}
                  {/* repeat it; it is hidden from the eye because the */}
                  {/* controls already show it. */}
                  <legend class="sr-only">{modifierName(modifier())}</legend>
                  <Select
                    aria-label="Stat"
                    id={`${props.idPrefix}-modifier-type-${index}`}
                    class="min-w-0 flex-1"
                    size="sm"
                    choices={statModifierChoices}
                    value={modifier().type}
                    onChange={(type) => {
                      updateModifier(index, { type });
                    }}
                  />
                  {/* The value's label is hidden from the eye (the stat */}
                  {/* beside it says what it is) and kept for assistive tech. */}
                  {/* -2 to +2 is the range a card may carry. */}
                  <NumberField
                    hideLabel
                    id={`${props.idPrefix}-modifier-value-${index}`}
                    label="Value"
                    min={-2}
                    max={2}
                    value={modifier().value}
                    onChange={(value) => {
                      updateModifier(index, { value });
                    }}
                  />
                  <Button
                    id={removeId(index)}
                    type="button"
                    variant="bronze"
                    size="sm"
                    aria-disabled={atMin()}
                    aria-describedby={`${addId()}-hint`}
                    onClick={() => {
                      removeModifier(index);
                    }}
                  >
                    Remove
                  </Button>
                </fieldset>
              </li>
            )}
          </Index>
        </ul>
      </Show>
      <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Button
          id={addId()}
          type="button"
          variant="silver"
          size="sm"
          aria-disabled={full()}
          aria-describedby={`${addId()}-hint`}
          onClick={addModifier}
        >
          Add modifier
        </Button>
        <p id={`${addId()}-hint`} class="text-muted-foreground text-xs">
          {hint()}
        </p>
      </div>
    </div>
  );
};
