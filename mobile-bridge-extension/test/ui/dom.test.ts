import { describe, expect, it } from 'vitest';
import { clear, el } from '../../src/ui/webview/dom';

describe('el', () => {
  it('creates an element of the given tag', () => {
    expect(el('div').tagName).toBe('DIV');
  });

  it('assigns provided properties', () => {
    const node = el('button', { className: 'primary', textContent: 'Go' });
    expect(node.className).toBe('primary');
    expect(node.textContent).toBe('Go');
  });

  it('appends string and node children in order', () => {
    const child = el('span', { textContent: 'inner' });
    const node = el('div', {}, ['text-', child]);
    expect(node.childNodes).toHaveLength(2);
    expect(node.textContent).toBe('text-inner');
    expect(node.lastChild).toBe(child);
  });
});

describe('clear', () => {
  it('removes every child of a node', () => {
    const node = el('ul', {}, [el('li'), el('li'), el('li')]);
    expect(node.childNodes).toHaveLength(3);
    clear(node);
    expect(node.childNodes).toHaveLength(0);
  });
});
