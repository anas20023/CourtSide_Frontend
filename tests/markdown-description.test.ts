import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MarkdownDescription } from '../src/components/markdown-description';

function render(source: string) {
  return renderToStaticMarkup(createElement(MarkdownDescription, { source }));
}

test('descriptions preserve headings, lists, emphasis and GitHub Markdown', () => {
  const html = render('## Court\n\n- **Indoor**\n- ~~Outdoor~~');
  assert.match(html, /<h2>Court<\/h2>/);
  assert.match(html, /<li><strong>Indoor<\/strong><\/li>/);
  assert.match(html, /<del>Outdoor<\/del>/);
});

test('descriptions exclude raw HTML and unsafe link protocols', () => {
  const html = render('<script>alert(1)</script>\n\n[click](javascript:alert) [map](https://example.com)');
  assert.doesNotMatch(html, /<script|javascript:/i);
  assert.match(html, /href="https:\/\/example.com"/);
});
