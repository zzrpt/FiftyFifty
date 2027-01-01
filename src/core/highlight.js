const DIAMOND = Object.freeze({ up: 0, left: 1, right: 2, down: 3 });
const ENTRY = Object.freeze({ up: [-1, 1], down: [0, 0], left: [0, 1], right: [0, 0] });
const COLUMNS = 2;

/**
 * The answer a direction key highlights. Four answers form a diamond in the order top, left, right, bottom
 * (INP-010); five or six form a two-column grid that wraps (INP-012, INP-013).
 * @param {number} count answers shown
 * @param {number|null} current highlighted position
 * @param {'up'|'down'|'left'|'right'} direction
 * @returns {number} position to highlight
 */
export function moveHighlight(count, current, direction) {
  if (count === 4) return DIAMOND[direction];
  const rows = Math.ceil(count / COLUMNS);
  // A missing last cell resolves to its neighbour in the same row.
  const at = (row, column) => Math.min(row * COLUMNS + column, count - 1);

  if (current === null) {
    const [row, column] = ENTRY[direction];
    return at((row + rows) % rows, column);
  }
  const row = Math.floor(current / COLUMNS);
  const column = current % COLUMNS;
  const sideways = direction === 'left' || direction === 'right';
  // Alone in its row, the last answer leads to the row above instead of to nothing.
  if (sideways && current === count - 1 && column === 0) return at(row - 1, direction === 'left' ? 0 : 1);
  if (sideways) return at(row, 1 - column);

  const step = direction === 'up' ? rows - 1 : 1;
  return at((row + step) % rows, column);
}
