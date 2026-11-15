import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { Notice, NoticeList } from '../notice';

const DRAFT_ERRORS_ID = 'draft-errors';

/**
 * Why a draft can't be published or previewed, as a notice above the form.
 * It can take focus, so a Publish or Preview that fails moves focus here
 * (`focusDraftErrors`) and a screen reader reads the list, rather than the
 * press seeming to do nothing.
 */
const DraftErrorSummary = (props: {
  /**
   * The messages, in the order to be read; empty hides the summary. Mounted by
   * `CardEditorPage`.
   */
  errors: Accessor<readonly string[]>;
}): JSX.Element => (
  <Show when={props.errors().length > 0}>
    <Notice tone="destructive">
      {/* `tabindex="-1"`: focusable by script only, so it can take focus */}
      {/* after a failed Publish without joining the tab order. */}
      {/* TODO(wrong): `outline-none` with `focus-visible:focus-ring` shows nothing when focus is moved by script after a mouse press, because `:focus-visible` usually does not match then, so a pointer user sees no focus. UI.md: focus is always visible. Settle by checking in Chrome and Safari and, if so, showing the ring on `:focus`. */}
      <div
        id={DRAFT_ERRORS_ID}
        tabindex="-1"
        aria-labelledby={`${DRAFT_ERRORS_ID}-title`}
        class="outline-none focus-visible:focus-ring"
      >
        <p id={`${DRAFT_ERRORS_ID}-title`} class="font-body font-medium">
          Fix these issues before publishing or previewing:
        </p>
        <NoticeList class="mt-2" messages={props.errors()} />
      </div>
    </Notice>
  </Show>
);

/**
 * Run a draft action, and if it left errors, take focus to them once they are
 * drawn. The editors validate synchronously, so the errors are known on return.
 */
const withDraftErrorFocus =
  (action: () => void, errors: Accessor<readonly string[]>) => (): void => {
    action();
    if (errors().length > 0) {
      queueMicrotask(() => {
        document.querySelector<HTMLElement>(`#${DRAFT_ERRORS_ID}`)?.focus();
      });
    }
  };

export { DraftErrorSummary, withDraftErrorFocus };
