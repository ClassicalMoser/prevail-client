import type { PlayerChoiceEvent } from '@classicalmoser/prevail-rules/domain';
import { createSeatSubmission } from './createSeatSubmission';

/** A choice the seat could send. Its contents do not matter to the submission. */
const choice: PlayerChoiceEvent = {
  eventType: 'playerChoice',
  choiceType: 'issueCommands',
  player: 'white',
  allocation: { allocationType: 'units', units: [] },
};

/** Which parts of the choice in flight each transition changes, and which it keeps. */
describe('createSeatSubmission function', () => {
  it('waits on a sent choice and keeps it for a retry', () => {
    expect.hasAssertions();
    const submission = createSeatSubmission();
    submission.sent(choice);

    expect([submission.pending(), submission.lastAttempt()]).toStrictEqual([
      true,
      choice,
    ]);
  }, 1000);

  it('stops waiting on a refused choice, says why, and keeps it for a retry', () => {
    expect.hasAssertions();
    const submission = createSeatSubmission();
    submission.sent(choice);
    submission.refused(choice, 'Socket not open');

    expect([
      submission.pending(),
      submission.rejection(),
      submission.lastAttempt(),
    ]).toStrictEqual([
      false,
      { result: false, errorReason: 'Socket not open' },
      choice,
    ]);
  }, 1000);

  it('keeps the attempt when the player dismisses a rejection', () => {
    expect.hasAssertions();
    const submission = createSeatSubmission();
    submission.refused(choice, 'Not connected');
    submission.dismiss();

    expect([
      submission.pending(),
      submission.rejection(),
      submission.lastAttempt(),
    ]).toStrictEqual([false, undefined, choice]);
  }, 1000);

  it('forgets the attempt on reset', () => {
    expect.hasAssertions();
    const submission = createSeatSubmission();
    submission.refused(choice, 'Not connected');
    submission.reset();

    expect(submission.lastAttempt()).toBeUndefined();
  }, 1000);
});
