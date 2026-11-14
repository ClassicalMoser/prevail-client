import { Show } from 'solid-js';
import type { JSX } from 'solid-js';

/** The id of a field's hint, for its control's aria-describedby. */
const fieldDescriptionId = (controlId: string): string =>
  `${controlId}-description`;

/**
 * Field chrome: the field's name as a <label> tied to its control by id,
 * the control, and an optional hint under it. The hint stays outside the
 * label, so it describes the field instead of joining its name; a control
 * with a hint points at it with aria-describedby, by `fieldDescriptionId`.
 */
const FormField = (props: {
  label: string;
  /** The control's id. The label names it, and the hint's id is built from it. */
  for: string;
  description?: string;
  children: JSX.Element;
}): JSX.Element => (
  <div class="flex flex-col gap-2">
    <label for={props.for} class="text-sm leading-none font-medium select-none">
      {props.label}
    </label>
    {props.children}
    <Show when={props.description !== undefined}>
      <p
        id={fieldDescriptionId(props.for)}
        class="text-muted-foreground text-xs"
      >
        {props.description}
      </p>
    </Show>
  </div>
);

export { FormField, fieldDescriptionId };
