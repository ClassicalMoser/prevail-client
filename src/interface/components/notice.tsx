import { For } from 'solid-js';
import type { JSX } from 'solid-js';
import { Card, CardContent } from './card';

/**
 * A notice on plaster: an error, a list of issues, an empty state. Its
 * content says what it is; `destructive` inks it as a fault.
 */
const Notice = (props: {
  /** `destructive` inks the words as a fault; otherwise ordinary ink. */
  tone?: 'default' | 'destructive';
  /** Extra classes for the card, such as its width. */
  class?: string;
  /** What the notice says. */
  children: JSX.Element;
}): JSX.Element => (
  // A notice is plaster so it reads as a posted message, and its ink follows
  // the ground; a fault is marked by ink and, in the words themselves, not by
  // hue alone.
  <Card surface="notice" class={props.class}>
    <CardContent
      class={
        props.tone === 'destructive'
          ? 'py-6 text-sm text-destructive'
          : 'py-6 text-sm'
      }
    >
      {props.children}
    </CardContent>
  </Card>
);

/** Several messages in a notice, one to a line. */
const NoticeList = (props: {
  /** The messages, in the order to be read. */
  messages: readonly string[];
  /** Extra classes for the list. */
  class?: string;
}): JSX.Element => (
  <ul class={`list-disc space-y-1 pl-5 ${props.class ?? ''}`}>
    <For each={props.messages}>{(message) => <li>{message}</li>}</For>
  </ul>
);

export { Notice, NoticeList };
