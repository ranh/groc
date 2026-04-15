import { describe, it, expect } from 'vitest';
import { splitIntoItems } from '../src/splitter.js';

describe('splitIntoItems', () => {
  it('returns single item for plain text', () => {
    expect(splitIntoItems('milk')).toEqual(['milk']);
  });

  it('splits on "and"', () => {
    expect(splitIntoItems('milk and eggs')).toEqual(['milk', 'eggs']);
  });

  it('splits on comma', () => {
    expect(splitIntoItems('milk, eggs, bread')).toEqual(['milk', 'eggs', 'bread']);
  });

  it('splits on "also"', () => {
    expect(splitIntoItems('milk also eggs')).toEqual(['milk', 'eggs']);
  });

  it('splits on "plus"', () => {
    expect(splitIntoItems('milk plus eggs')).toEqual(['milk', 'eggs']);
  });

  it('splits on "with"', () => {
    expect(splitIntoItems('pasta with sauce')).toEqual(['pasta', 'sauce']);
  });

  it('strips leading filler words', () => {
    expect(splitIntoItems('some milk and a dozen eggs')).toEqual(['milk', 'dozen eggs']);
  });

  it('strips "the" and "an"', () => {
    expect(splitIntoItems('the bread and an apple')).toEqual(['bread', 'apple']);
  });

  it('handles mixed separators', () => {
    expect(splitIntoItems('milk and a dozen eggs, also some bread'))
      .toEqual(['milk', 'dozen eggs', 'bread']);
  });

  it('returns empty array for empty string', () => {
    expect(splitIntoItems('')).toEqual([]);
  });

  it('discards tokens that are only whitespace', () => {
    expect(splitIntoItems('  and  ')).toEqual([]);
  });

  it('is case-insensitive for separators', () => {
    expect(splitIntoItems('milk AND eggs')).toEqual(['milk', 'eggs']);
  });
});
