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
  /** The group's name, read before any control in it. */
  legend: string;
  /** Used for the hint's id. Required with a description. */
  id?: string;
  /** A hint that describes the group. */
  description?: string;
  /** Layout classes for the controls' container. */
  class?: string;
  /** The controls in the group. */
  children: JSX.Element;
}): JSX.Element => {
  // The hint is tied to the group only when it has an id to point at.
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
      <legend class={cx(legendClass, 'field-label')}>{props.legend}</legend>
      <Show when={props.description !== undefined}>
        {/* TODO(misleading): `-mt-1` is meant to tuck the hint under the */}
        {/* legend, but the legend floats with `mb-2` and `clear-both` */}
        {/* absorbs the pull, so it does nothing. What would settle it: drop */}
        {/* it, or restructure. */}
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
  /** The section's heading, which is also its legend. */
  title: string;
  /** The fieldset's id; the hint's id is built from it. */
  id: string;
  /** A hint that describes the section. */
  description?: string;
  /** Layout classes for the controls' container. */
  class?: string;
  /** The section's fields. */
  children: JSX.Element;
}): JSX.Element => {
  // The hint is tied to the section by an id built from the section's own.
  const descriptionId = (): string | undefined =>
    props.description === undefined ? undefined : `${props.id}-description`;

  return (
    <fieldset
      id={props.id}
      aria-describedby={descriptionId()}
      // The section is pale hide because a form is read (MATERIALS). The
      // `@container` lets its fields rearrange by the section's own width.
      class={cx(
        'raised @container m-0 min-w-0 rounded-xl border-0 p-4 text-sm',
        cardSurfaceClass('leather'),
      )}
    >
      <legend class={legendClass}>
        <h2 class="heading text-base leading-normal font-medium">
          {props.title}
        </h2>
      </legend>
      <Show when={props.description !== undefined}>
        {/* TODO(misleading): as in `Fieldset`, `-mt-1.5` after the floated */}
        {/* legend is absorbed by `clear-both` and does nothing. */}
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
