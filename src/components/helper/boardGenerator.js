// Pure: builds a fresh board for the given dimensions and marks body (with
// segment index for head/tail styling), fruit, and portal cells.
function boardGenerator(
  height,
  width,
  bodyPoints = [],
  fruitPoint = [null, null],
  portalPoint = [null, null]
) {
  const board = [];
  for (let i = 0; i < height; i++) {
    board[i] = [];
    for (let j = 0; j < width; j++) {
      board[i][j] = {
        row: i,
        column: j,
        isBody: false,
        isHead: false,
        bodyRatio: 0,
        isFruit: false,
        isPortal: false
      };
    }
  }

  const cell = (x, y) => (board[y] ? board[y][x] : undefined);
  const len = bodyPoints.length;

  for (let idx = 0; idx < len; idx++) {
    const [x, y] = bodyPoints[idx];
    const c = cell(x, y);
    if (c) {
      c.isBody = true;
      c.isHead = idx === len - 1;
      // 0 at tail -> 1 at head for subtle body gradient
      c.bodyRatio = len <= 1 ? 1 : idx / (len - 1);
    }
  }
  if (fruitPoint[0] !== null) {
    const c = cell(fruitPoint[0], fruitPoint[1]);
    if (c) c.isFruit = true;
  }
  if (portalPoint[0] !== null) {
    const c = cell(portalPoint[0], portalPoint[1]);
    if (c) c.isPortal = true;
  }
  return board;
}

export default boardGenerator;
