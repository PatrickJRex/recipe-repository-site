export function moveItem<Item>(list: Item[], index: number, by: -1 | 1) {
  const next = [...list];
  [next[index], next[index + by]] = [next[index + by], next[index]];
  return next;
}
