import { movePreviewCoordinates } from './movePreviewCoordinates';

describe('movePreviewCoordinates function', () => {
  it('washes the hovered unit destinations when nothing is selected', () => {
    expect.hasAssertions();
    const coordinates = movePreviewCoordinates({
      hoveredCoordinate: 'C4',
      selectedCoordinate: undefined,
      destinations: ['C5', 'D4'],
    });

    expect(coordinates).toStrictEqual(['C5', 'D4']);
  }, 1000);

  it('skips the preview when that unit is already the move', () => {
    expect.hasAssertions();
    const coordinates = movePreviewCoordinates({
      hoveredCoordinate: 'C4',
      selectedCoordinate: 'C4',
      destinations: ['C5'],
    });

    expect(coordinates).toStrictEqual([]);
  }, 1000);

  it('clears when the pointer leaves', () => {
    expect.hasAssertions();
    const coordinates = movePreviewCoordinates({
      hoveredCoordinate: undefined,
      selectedCoordinate: undefined,
      destinations: ['C5'],
    });

    expect(coordinates).toStrictEqual([]);
  }, 1000);
});
