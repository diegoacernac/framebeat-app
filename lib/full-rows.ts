// Reparte `count` elementos en filas que quedan todas llenas: 7 de a 4 son
// 3 + 4. Las filas cortas van primero, así lo primero sale más grande.
// Devuelve, por elemento, cuántos hay en su fila.
export function getRowSizes(count: number, maxPerRow: number): number[] {
  if (count === 0) return [];
  const rowCount = Math.ceil(count / maxPerRow);
  const shortRowSize = Math.floor(count / rowCount);
  const longRowCount = count % rowCount;

  return Array.from({ length: rowCount }, (_, row) => {
    const rowSize = row < rowCount - longRowCount ? shortRowSize : shortRowSize + 1;
    return Array<number>(rowSize).fill(rowSize);
  }).flat();
}
