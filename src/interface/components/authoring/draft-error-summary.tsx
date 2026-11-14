import { For, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { Card, CardContent } from '../card';

const DRAFT_ERRORS_ID = 'draft-errors';

/**
 * Why a draft can't be published or previewed, as a notice above the form.
 * It can take focus, so a Publish or Preview that fails moves focus here
 * (`focusDraftErrors`) and a screen reader reads the list, rather than the
 * press seeming to do nothing.
 */
const DraftErrorSummary = (props: {
  errors: Accessor<readonly string[]>;
}): JSX.Element => (
  <Show when={props.errors().length > 0}>
    <Card surface="notice">
      <CardContent class="py-6">
        <div
          id={DRAFT_ERRORS_ID}
          tabindex="-1"
          aria-labelledby={`${DRAFT_ERRORS_ID}-title`}
          class="outline-none focus-visible:focus-ring"
        >
          <p
            id={`${DRAFT_ERRORS_ID}-title`}
            class="text-destructive text-sm font-medium"
          >
            Fix these issues before publishing or previewing:
          </p>
          <ul class="text-destructive mt-2 list-disc space-y-1 pl-5 text-sm">
            <For each={props.errors()}>{(message) => <li>{message}</li>}</For>
          </ul>
        </div>
      </CardContent>
    </Card>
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
