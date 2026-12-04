export interface Categorie {
  id: number;
  nom: string;
}

export function categoryNamesMatch(left: string, right: string): boolean {
  const normalize = (name: string) =>
    name
      .trim()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase()
      .replace(/s{2,}$/, 's');
  const normalizedLeft = normalize(left);
  const normalizedRight = normalize(right);

  return (
    normalizedLeft === normalizedRight ||
    `${normalizedLeft}s` === normalizedRight ||
    `${normalizedRight}s` === normalizedLeft
  );
}