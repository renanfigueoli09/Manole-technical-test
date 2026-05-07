export function processNumbers(list: unknown[]): {
  somaPares: number;
  mediaImpares: number;
} {
  const validNumbers = list.filter(
    (item): item is number =>
      typeof item === 'number' &&
      !isNaN(item) &&
      isFinite(item),
  );

  const pares = validNumbers.filter((n) => n % 2 === 0);
  const impares = validNumbers.filter((n) => n % 2 !== 0);

  const somaPares = pares.reduce((acc, n) => acc + n, 0);
  const mediaImpares =
    impares.length > 0
      ? impares.reduce((acc, n) => acc + n, 0) / impares.length
      : 0;

  return { somaPares, mediaImpares };
}
