/** FNV-1a hash used for deterministic, SSR-safe shuffles and card ids. */
export function hashString(value: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** Deterministic Fisher–Yates shuffle. The same seed always returns the same order. */
export function seededShuffle<T>(items: readonly T[], seed: string): T[] {
  const result = [...items];
  let state = hashString(seed) || 1;
  const random = () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    const temp = result[index];
    result[index] = result[swapIndex];
    result[swapIndex] = temp;
  }
  return result;
}

/** Shuffles tiles, then makes sure the answer is not already in the correct order. */
export function shuffleTiles<T>(items: readonly T[], seed: string): T[] {
  const shuffled = seededShuffle(items, seed);
  if (shuffled.length < 2) return shuffled;
  const unchanged = shuffled.every((item, index) => item === items[index]);
  if (unchanged) {
    return [...shuffled.slice(1), shuffled[0]];
  }
  return shuffled;
}
