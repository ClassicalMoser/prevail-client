import { movePreviewCoordinates } from './movePreviewCoordinates';

describe('movePreviewCoordinates function', () => {
  it('washes the hovered unit destinations when nothing is selected', () => {
    expect.hasAssertions();
    const coordinates = movePreviewCoordinates({
      hoveredCoordinate: 'C-4',
      selectedCoordinate: undefined,
      destinations: ['C-5', 'D-4'],
    });

    expect(coordinates).toStrictEqual(['C-5', 'D-4']);
  }, 1000);

  it('skips the preview when that unit is already the move', () => {
    expect.hasAssertions();
    const coordinates = movePreviewCoordinates({
      hoveredCoordinate: 'C-4',
      selectedCoordinate: 'C-4',
      destinations: ['C-5'],
    });

    expect(coordinates).toStrictEqual([]);
  }, 1000);

  it('clears when the pointer leaves', () => {
    expect.hasAssertions();
    const coordinates = movePreviewCoordinates({
      hoveredCoordinate: undefined,
      selectedCoordinate: undefined,
      destinations: ['C-5'],
    });

    expect(coordinates).toStrictEqual([]);
  }, 1000);
});
