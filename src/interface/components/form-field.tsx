import { Show } from 'solid-js';
import type { JSX } from 'solid-js';
import { cx } from '@interface/lib';

/** Field chrome: label text wraps the control for a11y without a separate `for` link. */
export const FormField = (props: {
  label: string;
  for: string;
  description?: string;
  children: JSX.Element;
}): JSX.Element => (
  <label class="flex flex-col gap-2">
    <span
      class={cx(
        'flex items-center gap-2 text-sm leading-none font-medium select-none peer-disabled:cursor-not-allowed peer-disabled:opacity-50 group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50',
      )}
    >
      {props.label}
    </span>
    {props.children}
    <Show when={props.description !== undefined}>
      <p class="text-muted-foreground text-xs">{props.description}</p>
    </Show>
  </label>
);
