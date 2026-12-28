import { refusedTableFault } from './refusedTableFault';

describe('refusedTableFault function', () => {
  it('carries the reason the server gave for refusing the table', () => {
    expect.hasAssertions();
    expect(refusedTableFault('Game not found')).toStrictEqual({
      type: 'streamFault',
      payload: { reason: 'The server refused this table: Game not found.' },
    });
  }, 1000);
});
