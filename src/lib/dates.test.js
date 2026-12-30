/* Unit tests for the local date helpers, especially the Monday-Sunday week. */

import { describe, expect, it } from 'vitest';
import {
  getLocalDateStringFromTimestamp,
  getTodayString,
  getWeekRange,
} from './dates.js';

describe('getWeekRange', () => {
  it('returns the same Monday-Sunday week for a Monday', () => {
    expect(getWeekRange('2026-12-21')).toEqual({ start: '2026-12-21', end: '2026-12-27' });
  });

  it('puts Sunday in the week that began on the previous Monday', () => {
    expect(getWeekRange('2026-12-27')).toEqual({ start: '2026-12-21', end: '2026-12-27' });
  });

  it('starts a new week on the next Monday', () => {
    expect(getWeekRange('2026-12-28')).toEqual({ start: '2026-12-28', end: '2027-01-03' });
  });

  it('works for a mid-week day', () => {
    expect(getWeekRange('2026-12-24')).toEqual({ start: '2026-12-21', end: '2026-12-27' });
  });

  it('handles a month boundary', () => {
    // Tuesday 1 September 2026 belongs to the week starting Monday 31 August 2026.
    expect(getWeekRange('2026-09-01')).toEqual({ start: '2026-08-31', end: '2026-09-06' });
  });

  it('handles a year boundary', () => {
    // Friday 1 January 2027 belongs to the week starting Monday 28 December 2026.
    expect(getWeekRange('2027-01-01')).toEqual({ start: '2026-12-28', end: '2027-01-03' });
  });

  it('handles a Sunday at the start of a month', () => {
    expect(getWeekRange('2026-03-01')).toEqual({ start: '2026-02-23', end: '2026-03-01' });
  });
});

describe('getTodayString', () => {
  it('formats a local date as YYYY-MM-DD', () => {
    expect(getTodayString(new Date(2026, 11, 24, 23, 59))).toBe('2026-12-24');
    expect(getTodayString(new Date(2026, 0, 5, 0, 1))).toBe('2026-01-05');
  });
});

describe('getLocalDateStringFromTimestamp', () => {
  it('converts an ISO timestamp to its local calendar date', () => {
    expect(getLocalDateStringFromTimestamp(new Date(2026, 11, 24, 23, 59).toISOString())).toBe(
      '2026-12-24'
    );
    expect(getLocalDateStringFromTimestamp(new Date(2027, 0, 1, 0, 1).toISOString())).toBe(
      '2027-01-01'
    );
  });

  it('returns null for an invalid timestamp', () => {
    expect(getLocalDateStringFromTimestamp('not a date')).toBeNull();
  });
});
