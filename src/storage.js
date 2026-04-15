const KEY = 'shopping_list';

export function loadList() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

export function saveList(items) {
  localStorage.setItem(KEY, JSON.stringify(items));
}
