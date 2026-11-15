import { endSentence } from './endSentence';

describe('endSentence function', () => {
  it('adds a full stop to words that lack one', () => {
    expect.hasAssertions();
    const sentence = endSentence('That unit already moved');

    expect(sentence).toBe('That unit already moved.');
  }, 1000);

  it('leaves a sentence that already ends alone', () => {
    expect.hasAssertions();
    const sentences = [
      endSentence('Waiting for Black…'),
      endSentence('Ready?'),
    ];

    expect(sentences).toStrictEqual(['Waiting for Black…', 'Ready?']);
  }, 1000);
});
