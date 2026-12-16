// Pure: builds a fresh board for the given dimensions and marks body, fruit
// and portal cells. Never mutates its inputs.
function boardGenerator(height, width, bodyPoints = [], fruitPoint = [null, null], portalPoint = [null, null]) {
  const board = [];
  for (let i = 0; i < height; i++) {
    board[i] = [];
    for (let j = 0; j < width; j++) {
      board[i][j] = {
        row: i,
        column: j,
        isBody: false,
        isFruit: false,
        isPortal: false
      };
    }
  }

  const cell = (x, y) => (board[y] ? board[y][x] : undefined);

  for (const [x, y] of bodyPoints) {
    const c = cell(x, y);
    if (c) c.isBody = true;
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
