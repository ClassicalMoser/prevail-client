import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';
import { describe, expect, it } from 'vite-plus/test';
import { playerSideLabel } from './playerSideLabel';
import { commandersClusterLabel } from './commandersClusterLabel';

describe('player side labels', () => {
  it('names white without the raw enum alone', () => {
    expect.hasAssertions();
    const side: PlayerSide = 'white';
    const label = playerSideLabel(side);

    expect(label).toBe('White');
  }, 1000);
});

describe('commanders cluster labels', () => {
  it('names one commander by side word', () => {
    expect.hasAssertions();
    const label = commandersClusterLabel(['white']);

    expect(label).toBe('White commander');
  }, 1000);

  it('names two commanders with and', () => {
    expect.hasAssertions();
    const label = commandersClusterLabel(['white', 'black']);

    expect(label).toBe('White and Black commanders');
  }, 1000);
});
