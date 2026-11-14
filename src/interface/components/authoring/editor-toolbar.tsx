import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { Button } from '../button';

/**
 * A card editor's title and its two actions, Preview and Publish. While an
 * action runs, its button is aria-disabled rather than disabled: it stays
 * focusable, so the focus that pressed it is not dropped to the page
 * (UI.md ARIA), and a press while it runs does nothing.
 */
export const EditorToolbar = (props: {
  title: Accessor<string>;
  subtitle?: Accessor<string | undefined>;
  isSaving?: Accessor<boolean>;
  isPreviewing?: Accessor<boolean>;
  saveLabel?: Accessor<string>;
  savingLabel?: Accessor<string>;
  onSave: () => void;
  onPreview?: () => void;
}): JSX.Element => (
  <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <h1 class="font-display text-3xl tracking-wide text-minium">
        {props.title()}
      </h1>
      <Show when={props.subtitle !== undefined}>
        <p class="text-muted-foreground text-sm">{props.subtitle?.()}</p>
      </Show>
    </div>
    <div class="flex flex-wrap gap-2">
      <Show when={props.onPreview !== undefined}>
        <Button
          type="button"
          variant="bronze"
          aria-disabled={props.isPreviewing?.() === true}
          onClick={() => {
            if (props.isPreviewing?.() !== true) {
              props.onPreview?.();
            }
          }}
        >
          {props.isPreviewing?.() ? 'Previewing…' : 'Preview'}
        </Button>
      </Show>
      <Button
        type="button"
        variant="silver"
        aria-disabled={props.isSaving?.() === true}
        onClick={() => {
          if (props.isSaving?.() !== true) {
            props.onSave();
          }
        }}
      >
        {props.isSaving?.()
          ? (props.savingLabel?.() ?? 'Publishing…')
          : (props.saveLabel?.() ?? 'Publish Version')}
      </Button>
    </div>
  </div>
);
