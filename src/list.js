/**
 * Renders items into #item-list.
 * Checked items sort to the bottom.
 * Calls onToggle(id) on tap, onDelete(id) on swipe-left or long-press.
 * Pass newId to apply the slide-in animation to the newly added item.
 */
export function renderList(items, onToggle, onDelete, newId = null) {
  const ul = document.getElementById('item-list');

  // Clear existing children without using innerHTML
  while (ul.firstChild) ul.removeChild(ul.firstChild);

  const sorted = [
    ...items.filter(i => !i.checked),
    ...items.filter(i => i.checked),
  ];

  for (const item of sorted) {
    ul.appendChild(createItemEl(item, onToggle, onDelete, item.id === newId));
  }
}

function createItemEl(item, onToggle, onDelete, isNew) {
  const li = document.createElement('li');
  li.className = 'item' + (item.checked ? ' checked' : '') + (isNew ? ' new' : '');
  li.dataset.id = item.id;
  li.textContent = item.text; // textContent — never innerHTML

  // Tap → toggle
  li.addEventListener('click', () => onToggle(item.id));

  // Long-press → delete (600 ms)
  let pressTimer = null;
  li.addEventListener('pointerdown', () => {
    pressTimer = setTimeout(() => {
      pressTimer = null;
      onDelete(item.id);
    }, 600);
  });
  const cancelPress = () => { clearTimeout(pressTimer); pressTimer = null; };
  li.addEventListener('pointerup', cancelPress);
  li.addEventListener('pointercancel', cancelPress);

  // Swipe-left → delete (>80 px horizontal, <40 px vertical drift)
  let touchStartX = null;
  let touchStartY = null;
  li.addEventListener('touchstart', e => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });
  li.addEventListener('touchend', e => {
    if (touchStartX === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = Math.abs(e.changedTouches[0].clientY - touchStartY);
    touchStartX = null;
    touchStartY = null;
    if (dx < -80 && dy < 40) {
      cancelPress();
      onDelete(item.id);
    }
  });

  return li;
}
