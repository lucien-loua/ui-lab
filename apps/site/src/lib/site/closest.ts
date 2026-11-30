const distance = (from: string, to: string): number => {
  let previous = Array.from({ length: to.length + 1 }, (_, index) => index);
  for (let row = 0; row < from.length; row += 1) {
    const current = [row + 1];
    for (let column = 0; column < to.length; column += 1) {
      current.push(
        Math.min(
          current[column] + 1,
          previous[column + 1] + 1,
          previous[column] + (from[row] === to[column] ? 0 : 1),
        ),
      );
    }
    previous = current;
  }
  return previous[to.length];
};

const closest = (typed: string, ids: string[], limit = 3): string[] => {
  const needle = typed.toLowerCase();
  return ids
    .map((id) => ({
      id,
      away: needle.length > 2 && id.includes(needle) ? 0 : distance(needle, id),
    }))
    .filter(({ away, id }) => away <= Math.floor(Math.max(needle.length, id.length) / 3))
    .toSorted((a, b) => a.away - b.away)
    .slice(0, limit)
    .map(({ id }) => id);
};

export { closest };
