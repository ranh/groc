import { describe, it, expect, beforeEach } from 'vitest';
import { loadList, saveList } from '../src/storage.js';

beforeEach(() => localStorage.clear());

describe('loadList', () => {
  it('returns empty array when nothing stored', () => {
    expect(loadList()).toEqual([]);
  });

  it('returns stored items', () => {
    const items = [{ id: '1', text: 'milk', checked: false, createdAt: 1 }];
    localStorage.setItem('shopping_list', JSON.stringify(items));
    expect(loadList()).toEqual(items);
  });

  it('returns empty array when stored value is corrupted JSON', () => {
    localStorage.setItem('shopping_list', 'not-json{{');
    expect(loadList()).toEqual([]);
  });
});

describe('saveList', () => {
  it('persists items to localStorage', () => {
    const items = [{ id: '2', text: 'eggs', checked: true, createdAt: 2 }];
    saveList(items);
    expect(JSON.parse(localStorage.getItem('shopping_list'))).toEqual(items);
  });

  it('overwrites previous value', () => {
    saveList([{ id: '1', text: 'milk', checked: false, createdAt: 1 }]);
    saveList([]);
    expect(JSON.parse(localStorage.getItem('shopping_list'))).toEqual([]);
  });
});
