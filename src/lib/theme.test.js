/* Unit tests for theme resolution and applying the resolved theme. */

import { describe, expect, it } from 'vitest';
import { applyTheme, resolveTheme } from './theme.js';

describe('resolveTheme', () => {
  it('resolves System using the device preference', () => {
    expect(resolveTheme('system', true)).toBe('dark');
    expect(resolveTheme('system', false)).toBe('light');
  });

  it('lets manual Light or Dark override the device preference', () => {
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('light', false)).toBe('light');
    expect(resolveTheme('dark', true)).toBe('dark');
    expect(resolveTheme('dark', false)).toBe('dark');
  });

  it('falls back to System for an unknown preference', () => {
    expect(resolveTheme('unknown', true)).toBe('dark');
    expect(resolveTheme('unknown', false)).toBe('light');
  });
});

describe('applyTheme', () => {
  it('sets data-theme and color-scheme on the root element', () => {
    const attributes = {};
    const fakeRoot = {
      style: {},
      setAttribute(name, value) {
        attributes[name] = value;
      },
    };

    applyTheme('dark', fakeRoot);

    expect(attributes['data-theme']).toBe('dark');
    expect(fakeRoot.style.colorScheme).toBe('dark');
  });
});
