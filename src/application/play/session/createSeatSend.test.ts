import { createRoot } from 'solid-js';
import type { PlayerChoiceEvent } from '@classicalmoser/prevail-rules/domain';
import { createSeatSend } from './createSeatSend';

/** A choice the seat could send. Its contents do not matter here. */
const choice: PlayerChoiceEvent = {
  eventType: 'playerChoice',
  choiceType: 'issueCommands',
  player: 'white',
  allocation: { allocationType: 'units', units: [] },
};

/** The seat can send only between a socket opening and its loss. */
describe('createSeatSend function', () => {
  it('has nothing to send through before a socket opens', () => {
    expect.hasAssertions();
    const seatSend = createRoot(() => createSeatSend());

    expect(seatSend.send()).toBeUndefined();
  }, 1000);

  it('holds the function it is given without calling it', () => {
    expect.hasAssertions();
    const sent: PlayerChoiceEvent[] = [];
    const seatSend = createRoot(() => createSeatSend());
    seatSend.ready((next) => {
      sent.push(next);
      return true;
    });

    const beforeSending = [...sent];
    const delivered = seatSend.send()?.(choice);

    expect([beforeSending, delivered, sent]).toStrictEqual([
      [],
      true,
      [choice],
    ]);
  }, 1000);

  it('has nothing to send through once the socket is lost', () => {
    expect.hasAssertions();
    const seatSend = createRoot(() => createSeatSend());
    seatSend.ready(() => true);
    seatSend.lost();

    expect(seatSend.send()).toBeUndefined();
  }, 1000);
});
