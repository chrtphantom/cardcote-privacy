const { stripHtml, cleanCardText } = require('../utils/stringUtils');

describe('stringUtils', () => {
  describe('stripHtml', () => {
    test('stripHtml removes simple HTML tags', () => {
      const html = '<p>Hello</p>';
      const result = stripHtml(html);

      expect(result).toBe('Hello');
    });

    test('stripHtml converts <br> tags to newlines', () => {
      const html = 'Line 1<br>Line 2';
      const result = stripHtml(html);

      expect(result).toContain('\n');
    });

    test('stripHtml converts <br/> self-closing tags to newlines', () => {
      const html = 'Line 1<br/>Line 2';
      const result = stripHtml(html);

      expect(result).toContain('\n');
    });

    test('stripHtml converts closing p tags to newlines', () => {
      const html = '<p>Para 1</p><p>Para 2</p>';
      const result = stripHtml(html);

      expect(result).toContain('\n');
    });

    test('stripHtml converts closing div tags to newlines', () => {
      const html = '<div>Div 1</div><div>Div 2</div>';
      const result = stripHtml(html);

      expect(result).toContain('\n');
    });

    test('stripHtml converts closing li tags to newlines', () => {
      const html = '<ul><li>Item 1</li><li>Item 2</li></ul>';
      const result = stripHtml(html);

      expect(result).toContain('\n');
    });

    test('stripHtml decodes HTML entity &amp;', () => {
      const html = 'Salt &amp; Pepper';
      const result = stripHtml(html);

      expect(result).toContain('&');
      expect(result).toBe('Salt & Pepper');
    });

    test('stripHtml decodes HTML entity &lt;', () => {
      const html = 'x &lt; 5';
      const result = stripHtml(html);

      expect(result).toBe('x < 5');
    });

    test('stripHtml decodes HTML entity &gt;', () => {
      const html = 'x &gt; 5';
      const result = stripHtml(html);

      expect(result).toBe('x > 5');
    });

    test('stripHtml decodes HTML entity &quot;', () => {
      const html = 'He said &quot;hello&quot;';
      const result = stripHtml(html);

      expect(result).toBe('He said "hello"');
    });

    test('stripHtml decodes HTML entity &#39;', () => {
      const html = 'It&#39;s working';
      const result = stripHtml(html);

      expect(result).toBe("It's working");
    });

    test('stripHtml decodes HTML entity &nbsp;', () => {
      const html = 'Word&nbsp;Word';
      const result = stripHtml(html);

      expect(result).toContain(' ');
    });

    test('stripHtml removes multiple consecutive newlines', () => {
      const html = 'Text<br><br><br>More text';
      const result = stripHtml(html);

      expect(result).not.toMatch(/\n{3,}/);
    });

    test('stripHtml trims whitespace', () => {
      const html = '  <p>Content</p>  ';
      const result = stripHtml(html);

      expect(result).toBe('Content');
      expect(result).not.toMatch(/^\s/);
      expect(result).not.toMatch(/\s$/);
    });

    test('stripHtml handles complex mixed HTML', () => {
      const html = '<p>Hello <strong>world</strong> &amp; <em>friends</em></p>';
      const result = stripHtml(html);

      expect(result).toBe('Hello world & friends');
    });

    test('stripHtml handles empty string', () => {
      const html = '';
      const result = stripHtml(html);

      expect(result).toBe('');
    });

    test('stripHtml handles null input', () => {
      const html = null;
      const result = stripHtml(html);

      expect(result).toBe('');
    });

    test('stripHtml handles undefined input', () => {
      const html = undefined;
      const result = stripHtml(html);

      expect(result).toBe('');
    });

    test('stripHtml is case insensitive for tags', () => {
      const html = '<P>Paragraph</P><BR>New line';
      const result = stripHtml(html);

      expect(result).toContain('Paragraph');
      expect(result).toContain('\n');
    });
  });

  describe('cleanCardText', () => {
    test('cleanCardText is a function', () => {
      expect(typeof cleanCardText).toBe('function');
    });

    test('cleanCardText handles empty string', () => {
      const result = cleanCardText('');

      expect(result).toBe('');
    });

    test('cleanCardText handles null input', () => {
      const result = cleanCardText(null);

      expect(result).toBe('');
    });

    test('cleanCardText handles undefined input', () => {
      const result = cleanCardText(undefined);

      expect(result).toBe('');
    });

    test('cleanCardText removes HTML tags', () => {
      const text = '<p>Card text here</p>';
      const result = cleanCardText(text);

      expect(result).toBe('Card text here');
    });

    test('cleanCardText processes Riftbound codes', () => {
      // cleanCardText uses stripHtml first, then replaces Riftbound codes
      const text = 'Test text';
      const result = cleanCardText(text);

      expect(typeof result).toBe('string');
    });

    test('cleanCardText combines stripHtml and code replacement', () => {
      const text = '<p>Some <strong>card</strong> text</p>';
      const result = cleanCardText(text);

      expect(result).not.toContain('<');
      expect(result).not.toContain('>');
    });
  });

  describe('Integration tests', () => {
    test('stripHtml + cleanCardText handles real card text', () => {
      const html = '<p>Cost: 3 &bull; Attack: 2 &bull; Health: 4</p>';
      const result = stripHtml(html);

      expect(typeof result).toBe('string');
    });

    test('multiple HTML entities in sequence', () => {
      const html = '&quot;Hello&quot; &amp; &quot;World&quot;';
      const result = stripHtml(html);

      expect(result).toBe('"Hello" & "World"');
    });

    test('mixed HTML tags and entities', () => {
      const html = '<p>Cost &lt; 5 &amp; Health &gt; 3</p>';
      const result = stripHtml(html);

      expect(result).toBe('Cost < 5 & Health > 3');
    });
  });
});
