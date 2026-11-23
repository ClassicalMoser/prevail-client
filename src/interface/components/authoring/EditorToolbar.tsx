import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { Button } from '../button';

/**
 * A card editor's two actions, Preview and Publish, at the head of its table
 * top. While an action runs, its button is
 * aria-disabled rather than disabled: it stays focusable, so the focus that
 * pressed it is not dropped to the page (UI.md ARIA), and a press while it
 * runs does nothing.
 */
export const EditorActions = (props: {
  /** A publish is in flight. */
  isSaving: Accessor<boolean>;
  /** A preview is being made. */
  isPreviewing: Accessor<boolean>;
  /**
   * Publish the version; mounted by `CardEditorPage`, which wraps it to move
   * focus to any errors.
   */
  onSave: () => void;
  /** Make a preview; wrapped the same way. */
  onPreview: () => void;
}): JSX.Element => (
  <>
    {/* Bronze: Preview is an ordinary action, and Publish after it is */}
    {/* the main one (silver). */}
    <Button
      type="button"
      variant="bronze"
      aria-disabled={props.isPreviewing()}
      onClick={() => {
        if (!props.isPreviewing()) {
          props.onPreview();
        }
      }}
    >
      <Show when={props.isPreviewing()} fallback="Preview">
        Previewing…
      </Show>
    </Button>
    <Button
      type="button"
      variant="silver"
      aria-disabled={props.isSaving()}
      onClick={() => {
        if (!props.isSaving()) {
          props.onSave();
        }
      }}
    >
      <Show when={props.isSaving()} fallback="Publish version">
        Publishing…
      </Show>
    </Button>
  </>
);
