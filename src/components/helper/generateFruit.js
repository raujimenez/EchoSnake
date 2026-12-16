import pointOn from "./pointOnBody.js";

// Picks a random free cell. Returns [null, null] when the snake fills the board.
function generateFruit(width, height, bodyPoints) {
  const free = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!pointOn(bodyPoints, x, y)) free.push([x, y]);
    }
  }
  if (free.length === 0) return [null, null];
  return free[Math.floor(Math.random() * free.length)];
}

export default generateFruit;
