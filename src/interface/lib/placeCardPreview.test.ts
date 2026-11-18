import { placeCardPreview } from './placeCardPreview';

const card = { width: 192, height: 270 };
const viewport = { width: 1280, height: 800 };

describe('placeCardPreview function', () => {
  it('keeps a left-edge card inside the viewport', () => {
    expect.hasAssertions();
    const placement = placeCardPreview(
      { left: 4, top: 400, width: 64, height: 90 },
      card,
      viewport,
    );

    expect(placement.left).toBe(8);
    expect(placement.left + card.width).toBeLessThanOrEqual(viewport.width);
  }, 1000);

  it('keeps a right-edge card inside the viewport', () => {
    expect.hasAssertions();
    const placement = placeCardPreview(
      { left: 1200, top: 400, width: 64, height: 90 },
      card,
      viewport,
    );

    expect(placement.left + card.width).toBe(viewport.width - 8);
  }, 1000);

  it('opens above a card sitting on the bottom edge', () => {
    expect.hasAssertions();
    const anchorTop = 700;
    const placement = placeCardPreview(
      { left: 500, top: anchorTop, width: 64, height: 90 },
      card,
      viewport,
    );

    expect(placement.top + card.height).toBeLessThanOrEqual(anchorTop);
    expect(placement.top).toBeGreaterThanOrEqual(8);
  }, 1000);

  it('opens below a card sitting on the top edge', () => {
    expect.hasAssertions();
    const anchor = { left: 500, top: 8, width: 64, height: 90 };
    const placement = placeCardPreview(anchor, card, viewport);

    expect(placement.top).toBeGreaterThanOrEqual(anchor.top + anchor.height);
    expect(placement.top + card.height).toBeLessThanOrEqual(viewport.height);
  }, 1000);

  it('opens beside a list name when the row has room on the right', () => {
    expect.hasAssertions();
    const anchor = { left: 40, top: 280, width: 120, height: 36 };
    const placement = placeCardPreview(anchor, card, viewport, 'beside');

    expect(placement.left).toBe(anchor.left + anchor.width + 6);
    expect(placement.top).toBeGreaterThanOrEqual(8);
    expect(placement.top + card.height).toBeLessThanOrEqual(viewport.height);
  }, 1000);

  it('opens to the left when the right side cannot hold the face', () => {
    expect.hasAssertions();
    const anchor = { left: 1100, top: 280, width: 150, height: 36 };
    const placement = placeCardPreview(anchor, card, viewport, 'beside');

    expect(placement.left + card.width).toBeLessThanOrEqual(anchor.left);
    expect(placement.left).toBeGreaterThanOrEqual(8);
  }, 1000);

  it('grows over the anchor, centred on it, when asked for over', () => {
    expect.hasAssertions();
    const placement = placeCardPreview(
      { left: 600, top: 400, width: 60, height: 80 },
      card,
      viewport,
      'over',
    );

    expect(placement).toStrictEqual({ left: 534, top: 305 });
  }, 1000);

  it('slides a card grown over an edge anchor back inside', () => {
    expect.hasAssertions();
    const placement = placeCardPreview(
      { left: 0, top: 760, width: 40, height: 40 },
      card,
      viewport,
      'over',
    );

    expect(placement).toStrictEqual({ left: 8, top: 522 });
  }, 1000);
});
