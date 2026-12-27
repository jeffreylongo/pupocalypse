import { decodeHtmlEntities, toParagraphs, toPlainText } from './html-text';

describe('html-text helpers', () => {
  describe('decodeHtmlEntities', () => {
    it('decodes numeric and named entities', () => {
      expect(decodeHtmlEntities('can&#39;t enjoy&nbsp;parks &amp; trails')).toBe(
        "can't enjoy parks & trails",
      );
      expect(decodeHtmlEntities('&quot;Buddy&quot;')).toBe('"Buddy"');
      expect(decodeHtmlEntities('&#x27;ok&#x27;')).toBe("'ok'");
    });

    it('returns empty string for empty input', () => {
      expect(decodeHtmlEntities('')).toBe('');
    });
  });

  describe('toPlainText', () => {
    it('strips tags and converts breaks to newlines', () => {
      expect(toPlainText('Hello<br>world</p><div>Next</div>')).toBe(
        'Hello\nworld\n\nNext',
      );
    });

    it('handles nullish input', () => {
      expect(toPlainText(null)).toBe('');
      expect(toPlainText(undefined)).toBe('');
    });
  });

  describe('toParagraphs', () => {
    it('splits decoded bio into paragraphs', () => {
      const bio =
        'Whitley can&#39;t enjoy dog parks.&nbsp;\n\nVisit our website.';
      expect(toParagraphs(bio)).toEqual([
        "Whitley can't enjoy dog parks.",
        'Visit our website.',
      ]);
    });

    it('returns empty array for blank bio', () => {
      expect(toParagraphs('   ')).toEqual([]);
      expect(toParagraphs(null)).toEqual([]);
    });
  });
});
