import { inspectAttributes, inspectableCardFromData } from './cardInspect';

const card = {
  kind: 'unit',
  id: 'u1',
  version: '2',
  name: 'Spearmen',
} as const;

describe('card inspect attributes', () => {
  it('read back as the card they were written from', () => {
    expect.hasAssertions();
    // The dataset names a `data-inspect-kind` attribute `inspectKind`.
    const attributes = inspectAttributes(card);
    const data = {
      inspectKind: attributes['data-inspect-kind'],
      inspectId: attributes['data-inspect-id'],
      inspectVersion: attributes['data-inspect-version'],
      inspectName: attributes['data-inspect-name'],
    };

    expect(inspectableCardFromData(data)).toStrictEqual(card);
  }, 1000);

  it('name nothing when the kind is not a kind of card', () => {
    expect.hasAssertions();

    expect(
      inspectableCardFromData({
        inspectKind: 'army',
        inspectId: 'a',
        inspectVersion: '1',
        inspectName: 'A',
      }),
    ).toBeUndefined();
  }, 1000);

  it('name nothing when an attribute is missing', () => {
    expect.hasAssertions();

    expect(
      inspectableCardFromData({ inspectKind: 'unit', inspectId: 'u1' }),
    ).toBeUndefined();
  }, 1000);
});
