import generateFruit from "./generateFruit.js";
import pointInBoard from "./pointInBoard.js";
import pointOn from "./pointOnBody.js";

export const DIR = {
  UP: "UP",
  DOWN: "DOWN",
  LEFT: "LEFT",
  RIGHT: "RIGHT"
};

export const NO_POINT = [null, null];

export const OPPOSITE = {
  [DIR.UP]: DIR.DOWN,
  [DIR.DOWN]: DIR.UP,
  [DIR.LEFT]: DIR.RIGHT,
  [DIR.RIGHT]: DIR.LEFT
};

export const DELTA = {
  [DIR.UP]: [0, -1],
  [DIR.DOWN]: [0, 1],
  [DIR.LEFT]: [-1, 0],
  [DIR.RIGHT]: [1, 0]
};

export const KEY_TO_DIR = {
  ArrowUp: DIR.UP,
  ArrowDown: DIR.DOWN,
  ArrowLeft: DIR.LEFT,
  ArrowRight: DIR.RIGHT,
  w: DIR.UP,
  W: DIR.UP,
  s: DIR.DOWN,
  S: DIR.DOWN,
  a: DIR.LEFT,
  A: DIR.LEFT,
  d: DIR.RIGHT,
  D: DIR.RIGHT
};

export function createInitialGame(width, height) {
  const body = [[Math.floor(width / 2), Math.floor(height / 2)]];
  return {
    body,
    direction: DIR.UP,
    fruit: generateFruit(width, height, body),
    portal: NO_POINT,
    score: 0,
    status: "playing", // "playing" | "gameover" | "won"
    deathReason: null,
    warpPulse: 0
  };
}

/**
 * Pure turn queue helper.
 * Validates the requested turn against the *last planned* direction so fast
 * corner combos (e.g. moving UP -> press RIGHT then DOWN within one tick)
 * queue cleanly without reversing into the snake's own neck or dropping input.
 */
export function enqueueDirection(
  queue,
  currentDirection,
  nextDirection,
  bodyLength,
  maxQueue = 2
) {
  if (!nextDirection || !DELTA[nextDirection]) return queue;
  const lastPlanned = queue.length > 0 ? queue[queue.length - 1] : currentDirection;
  if (nextDirection === lastPlanned) return queue;
  if (bodyLength > 1 && OPPOSITE[lastPlanned] === nextDirection) return queue;
  if (queue.length >= maxQueue) return queue;
  return [...queue, nextDirection];
}

/**
 * Advances the snake one tick in `direction`.
 */
export function stepGame(state, direction, width, height, fruitFn = generateFruit) {
  if (state.status !== "playing") return state;

  const { body, fruit } = state;
  const effectiveDir =
    body.length > 1 && OPPOSITE[state.direction] === direction
      ? state.direction
      : direction;

  const [headX, headY] = body[body.length - 1];
  const [dx, dy] = DELTA[effectiveDir];
  const newX = headX + dx;
  const newY = headY + dy;

  if (!pointInBoard(newX, newY, width - 1, height - 1)) {
    return {
      ...state,
      direction: effectiveDir,
      status: "gameover",
      deathReason: "wall"
    };
  }

  const eating = fruit[0] !== null && newX === fruit[0] && newY === fruit[1];
  // When not eating, the tail cell vacates on this tick, so chasing the tail is legal.
  const collisionBody = eating ? body : body.slice(1);
  if (body.length > 1 && pointOn(collisionBody, newX, newY)) {
    return {
      ...state,
      direction: effectiveDir,
      status: "gameover",
      deathReason: "self"
    };
  }

  const newPoint = [newX, newY];
  if (eating) {
    const newBody = [...body, newPoint];
    const nextScore = state.score + 1;
    if (newBody.length >= width * height) {
      return {
        ...state,
        direction: effectiveDir,
        body: newBody,
        fruit: NO_POINT,
        score: nextScore,
        status: "won",
        deathReason: null
      };
    }
    return {
      ...state,
      direction: effectiveDir,
      body: newBody,
      fruit: fruitFn(width, height, newBody),
      score: nextScore
    };
  }

  return {
    ...state,
    direction: effectiveDir,
    body: [...body.slice(1), newPoint]
  };
}

/**
 * Spacebar Echo Portal mechanic:
 * - If no portal is placed, drops an Echo anchor at the snake's current head.
 * - If a portal is active, teleports the snake's head back to the portal anchor
 *   and clears the portal.
 */
export function triggerPortal(state, width, height, fruitFn = generateFruit) {
  if (state.status !== "playing") return { nextState: state, warped: false };

  const { body, fruit, portal } = state;
  const [headX, headY] = body[body.length - 1];

  if (portal[0] === null) {
    return {
      nextState: {
        ...state,
        portal: [headX, headY]
      },
      warped: false
    };
  }

  const [portalX, portalY] = portal;
  const clearedBase = { ...state, portal: NO_POINT };

  // Pressing Space twice without moving simply disarms the anchor safely.
  if (portalX === headX && portalY === headY) {
    return { nextState: clearedBase, warped: false };
  }

  if (!pointInBoard(portalX, portalY, width - 1, height - 1)) {
    return {
      nextState: { ...clearedBase, status: "gameover", deathReason: "wall" },
      warped: true
    };
  }

  const eating = fruit[0] !== null && portalX === fruit[0] && portalY === fruit[1];
  const collisionBody = eating ? body : body.slice(1);
  if (body.length > 1 && pointOn(collisionBody, portalX, portalY)) {
    return {
      nextState: { ...clearedBase, status: "gameover", deathReason: "self" },
      warped: true
    };
  }

  const newPoint = [portalX, portalY];
  const warpPulse = state.warpPulse + 1;

  if (eating) {
    const newBody = [...body, newPoint];
    const nextScore = state.score + 1;
    if (newBody.length >= width * height) {
      return {
        nextState: {
          ...clearedBase,
          body: newBody,
          fruit: NO_POINT,
          score: nextScore,
          status: "won",
          deathReason: null,
          warpPulse
        },
        warped: true
      };
    }
    return {
      nextState: {
        ...clearedBase,
        body: newBody,
        fruit: fruitFn(width, height, newBody),
        score: nextScore,
        warpPulse
      },
      warped: true
    };
  }

  return {
    nextState: {
      ...clearedBase,
      body: [...body.slice(1), newPoint],
      warpPulse
    },
    warped: true
  };
}
