/** "2016–2018", or just "2018" for a single season. */
export const yearSpan = (first: number, last: number) => (first === last ? `${first}` : `${first}–${last}`);
