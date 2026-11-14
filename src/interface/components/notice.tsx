import { For } from 'solid-js';
import type { JSX } from 'solid-js';
import { Card, CardContent } from './card';

/**
 * A notice on plaster: an error, a list of issues, an empty state. Its
 * content says what it is; `destructive` inks it as a fault.
 */
const Notice = (props: {
  tone?: 'default' | 'destructive';
  class?: string;
  children: JSX.Element;
}): JSX.Element => (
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
  messages: readonly string[];
  class?: string;
}): JSX.Element => (
  <ul class={`list-disc space-y-1 pl-5 ${props.class ?? ''}`}>
    <For each={props.messages}>{(message) => <li>{message}</li>}</For>
  </ul>
);

export { Notice, NoticeList };
