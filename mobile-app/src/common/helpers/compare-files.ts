const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

export function compareFileNames(a: string, b: string): number {
  const result = collator.compare(a, b);
  if (result === 0 && a !== b) {
    return a < b ? -1 : 1;
  }
  return result;
}
