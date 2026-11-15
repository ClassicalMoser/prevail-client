import { rejectionNotice } from './rejectionNotice';

describe('rejectionNotice function', () => {
  it('says the choice was rejected and gives the server’s reason', () => {
    expect.hasAssertions();
    const notice = rejectionNotice('That unit already moved');

    expect(notice).toBe('Choice rejected. That unit already moved.');
  }, 1000);
});
