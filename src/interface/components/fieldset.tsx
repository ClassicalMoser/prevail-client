import { Show } from 'solid-js';
import type { JSX } from 'solid-js';
import { cx } from '@interface/lib';
import { cardSurfaceClass } from './card';

/*
 * A legend floated to the full width sits in the fieldset's flow like any
 * block, instead of on its border where browsers draw it by default.
 */
const legendClass = 'float-left mb-2 w-full p-0';

/**
 * A group of inputs, named by its legend (UI.md Elements). Its controls go in
 * `children`, laid out by `class`. A hint under the legend describes the
 * group, outside its name.
 */
const Fieldset = (props: {
  legend: string;
  /** Used for the hint's id. Required with a description. */
  id?: string;
  description?: string;
  class?: string;
  children: JSX.Element;
}): JSX.Element => {
  const descriptionId = (): string | undefined =>
    props.description === undefined || props.id === undefined
      ? undefined
      : `${props.id}-description`;

  return (
    <fieldset
      id={props.id}
      aria-describedby={descriptionId()}
      class="@container m-0 min-w-0 border-0 p-0"
    >
      <legend class={cx(legendClass, 'text-sm font-medium')}>
        {props.legend}
      </legend>
      <Show when={props.description !== undefined}>
        <p
          id={descriptionId()}
          class="clear-both -mt-1 mb-2 text-xs text-muted-foreground"
        >
          {props.description}
        </p>
      </Show>
      <div class={cx('clear-both', props.class)}>{props.children}</div>
    </fieldset>
  );
};

/**
 * A section of a card form: a fieldset on pale hide, the `leather` card's
 * material. Its legend holds the section's h2, so the group is named by its
 * title and the page's heading list still finds it.
 */
const FormSection = (props: {
  title: string;
  id: string;
  description?: string;
  class?: string;
  children: JSX.Element;
}): JSX.Element => {
  const descriptionId = (): string | undefined =>
    props.description === undefined ? undefined : `${props.id}-description`;

  return (
    <fieldset
      id={props.id}
      aria-describedby={descriptionId()}
      class={cx(
        'raised @container m-0 min-w-0 rounded-xl border-0 p-4 text-sm',
        cardSurfaceClass('leather'),
      )}
    >
      <legend class={legendClass}>
        <h2 class="caps text-base leading-normal font-medium">{props.title}</h2>
      </legend>
      <Show when={props.description !== undefined}>
        <p
          id={descriptionId()}
          class="clear-both -mt-1.5 mb-3 text-xs text-muted-foreground"
        >
          {props.description}
        </p>
      </Show>
      <div class={cx('clear-both', props.class)}>{props.children}</div>
    </fieldset>
  );
};

export { Fieldset, FormSection };
