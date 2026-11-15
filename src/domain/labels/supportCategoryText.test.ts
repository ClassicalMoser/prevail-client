import { supportCategoryText } from './supportCategoryText';

describe('supportCategoryText function', () => {
  it('says how many of the category’s places are filled', () => {
    expect.hasAssertions();
    const text = supportCategoryText('Formation ×4', 1, 2);

    expect(text).toBe('Formation ×4 · 1 of 2');
  }, 1000);
});
