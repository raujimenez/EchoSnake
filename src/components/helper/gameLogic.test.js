import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  DIR,
  enqueueDirection,
  stepGame,
  triggerPortal,
  createInitialGame
} from "./gameLogic.js";

describe("EchoSnake input queue and game logic", () => {
  it("queues rapid two-step corner turns without dropping input", () => {
    let q = [];
    q = enqueueDirection(q, DIR.UP, DIR.RIGHT, 4);
    assert.deepEqual(q, [DIR.RIGHT]);
    q = enqueueDirection(q, DIR.UP, DIR.DOWN, 4);
    assert.deepEqual(q, [DIR.RIGHT, DIR.DOWN]);
  });

  it("ignores duplicates and caps queue length to prevent sluggish lag", () => {
    let q = [DIR.RIGHT, DIR.DOWN];
    assert.deepEqual(enqueueDirection(q, DIR.UP, DIR.DOWN, 4), [DIR.RIGHT, DIR.DOWN]);
    assert.deepEqual(enqueueDirection(q, DIR.UP, DIR.LEFT, 4), [DIR.RIGHT, DIR.DOWN]);
  });

  it("blocks 180-degree reversal when snake length > 1, allows when length === 1", () => {
    assert.deepEqual(enqueueDirection([], DIR.UP, DIR.DOWN, 2), []);
    assert.deepEqual(enqueueDirection([], DIR.UP, DIR.DOWN, 1), [DIR.DOWN]);
  });

  it("moves one cell per tick cleanly and allows chasing own vacating tail", () => {
    let s = createInitialGame(10, 10);
    s.body = [[5, 5], [6, 5], [6, 4], [5, 4]];
    s.direction = DIR.LEFT;
    s.fruit = [0, 0];
    const next = stepGame(s, DIR.DOWN, 10, 10);
    assert.equal(next.status, "playing");
    assert.deepEqual(next.body[next.body.length - 1], [5, 5]);
  });

  it("handles wall collision and board-full win", () => {
    let s = createInitialGame(5, 5);
    s.body = [[2, 0]];
    s.direction = DIR.UP;
    const hit = stepGame(s, DIR.UP, 5, 5);
    assert.equal(hit.status, "gameover");
    assert.equal(hit.deathReason, "wall");

    let w = createInitialGame(2, 2);
    w.body = [[0, 0], [1, 0], [1, 1]];
    w.direction = DIR.LEFT;
    w.fruit = [0, 1];
    const won = stepGame(w, DIR.LEFT, 2, 2);
    assert.equal(won.status, "won");
    assert.equal(won.score, 1);
  });

  it("drops portal, disarms safely on same cell, and warps cleanly after moving", () => {
    let s = createInitialGame(10, 10);
    s.body = [[4, 4], [4, 3]];
    s.direction = DIR.UP;
    s.fruit = [9, 9];

    const dropped = triggerPortal(s, 10, 10);
    assert.equal(dropped.warped, false);
    assert.deepEqual(dropped.nextState.portal, [4, 3]);

    const disarmed = triggerPortal(dropped.nextState, 10, 10);
    assert.equal(disarmed.warped, false);
    assert.deepEqual(disarmed.nextState.portal, [null, null]);

    let moved = stepGame(dropped.nextState, DIR.RIGHT, 10, 10);
    moved = stepGame(moved, DIR.RIGHT, 10, 10);
    const warped = triggerPortal(moved, 10, 10);
    assert.equal(warped.warped, true);
    assert.deepEqual(warped.nextState.body[warped.nextState.body.length - 1], [4, 3]);
    assert.deepEqual(warped.nextState.portal, [null, null]);
  });
});
