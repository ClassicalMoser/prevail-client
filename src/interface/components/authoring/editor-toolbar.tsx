import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { Button } from '../button';
import { PageHeader } from '../page';

/**
 * A card editor's header: its title, its version on a record, and its two
 * actions, Preview and Publish. While an action runs, its button is
 * aria-disabled rather than disabled: it stays focusable, so the focus that
 * pressed it is not dropped to the page (UI.md ARIA), and a press while it
 * runs does nothing.
 */
export const EditorToolbar = (props: {
  title: Accessor<string>;
  subtitle: Accessor<string>;
  isSaving: Accessor<boolean>;
  isPreviewing: Accessor<boolean>;
  onSave: () => void;
  onPreview: () => void;
}): JSX.Element => (
  <PageHeader
    title={props.title()}
    lede={props.subtitle()}
    actions={
      <>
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
    }
  />
);
