import { renderToStaticMarkup } from 'react-dom/server';
import { CodeBlock } from './index.js';
import type { PrismLanguage } from './languages-available.js';
import { dracula } from './themes.js';

const renderLines = (code: string, language: PrismLanguage) => {
  const container = document.createElement('div');
  container.innerHTML = renderToStaticMarkup(
    <CodeBlock code={code} language={language} theme={dracula} />,
  );

  return container
    .querySelector('code')!
    .innerHTML.split(/<br\s*\/?>/)
    .slice(0, -1)
    .map((line) => {
      const lineContainer = document.createElement('div');
      lineContainer.innerHTML = line;
      return Array.from(lineContainer.querySelectorAll('span'), (span) => [
        span.textContent.replaceAll('\xA0\u200D\u200B', ' '),
        span.style.color,
      ]);
    });
};

describe('<CodeBlock>', () => {
  it('colors every line of a block comment as a comment', () => {
    const { color } = dracula.comment!;

    expect(
      renderLines(
        '/**\n * Returns the new user if there is one.\n */\nconst a = 1;',
        'javascript',
      ).slice(0, 3),
    ).toEqual([
      [['/**', color]],
      [[' * Returns the new user if there is one.', color]],
      [[' */', color]],
    ]);
  });

  it('highlights an HTML tag that spans several lines', () => {
    const lines = renderLines(
      '<a\n  href="https://react.email"\n>\n  Open\n</a>',
      'html',
    );

    expect(lines[0]).toEqual([
      ['<', dracula.punctuation!.color],
      ['a', dracula.tag!.color],
    ]);
    expect(lines[1]).toContainEqual(['href', dracula['attr-name']!.color]);
    expect(lines[2]).toEqual([['>', dracula.punctuation!.color]]);
  });

  it('keeps empty lines, indentation and every kind of line break', () => {
    const lines = renderLines('a\r\n\r\n  b\rc\n', 'javascript');

    expect(lines.map((line) => line.map(([text]) => text).join(''))).toEqual([
      'a',
      '',
      '  b',
      'c',
      '',
    ]);
  });
});
