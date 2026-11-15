import { endSentence } from './endSentence';

/**
 * What the player reads and hears when the server refuses their choice:
 * "Choice rejected. That unit already moved." The server's own reason follows,
 * so the player knows what to fix.
 * Read by `createSeatStatusMemo`, shown by `PlayActionBar` and spoken by the
 * page's live region.
 */
function rejectionNotice(reason: string): string {
  // The reason is the server's words; it is made a sentence so it reads well.
  const notice = `Choice rejected. ${endSentence(reason)}`;

  // The caller gets the finished notice.
  return notice;
}

export { rejectionNotice };
