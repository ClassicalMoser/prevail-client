import { placeCardPreview } from './placeCardPreview';

const card = { width: 192, height: 270 };
const viewport = { width: 1280, height: 800 };

describe('placeCardPreview function', () => {
  it('grows over the anchor, centred on it', () => {
    expect.hasAssertions();
    const placement = placeCardPreview(
      { left: 600, top: 400, width: 60, height: 80 },
      card,
      viewport,
    );

    expect(placement).toStrictEqual({ left: 534, top: 305 });
  }, 1000);

  it('slides a card over a bottom-left anchor back inside', () => {
    expect.hasAssertions();
    const placement = placeCardPreview(
      { left: 0, top: 760, width: 40, height: 40 },
      card,
      viewport,
    );

    expect(placement).toStrictEqual({ left: 8, top: 522 });
  }, 1000);

  it('slides a card over a top-right anchor back inside', () => {
    expect.hasAssertions();
    const placement = placeCardPreview(
      { left: 1250, top: 0, width: 30, height: 30 },
      card,
      viewport,
    );

    expect(placement).toStrictEqual({ left: 1080, top: 8 });
  }, 1000);
});
