import React, {
  useState,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useCallback
} from "react";
import GameInfoContext from "../context/GameInfoContext.jsx";

import boardGenerator from "./helper/boardGenerator.js";
import generateFruit from "./helper/generateFruit.js";
import pointOn from "./helper/pointOnBody.js";
import createGridPoints from "./helper/createGridPoints.jsx";
import pointInBoard from "./helper/pointInBoard.js";

import "./styles/GameBoard.css";

const [SPACE, LEFT, UP, RIGHT, DOWN] = [32, 37, 38, 39, 40];
const NO_POINT = [null, null];

// GameBoard is keyed on its dimensions in App, so it is remounted (and the
// game restarted) whenever height/width change; width/height are constant for
// the lifetime of one instance.
function GameBoard() {
  const { timeHook, heightHook, widthHook, drawerHook } = useContext(GameInfoContext);
  const width = widthHook[0];
  const height = heightHook[0];
  const tickSeconds = timeHook[0];
  // the game is paused while the options drawer is open
  const paused = drawerHook[0];

  const initialGame = () => {
    const body = [[Math.floor(width / 2), Math.floor(height / 2)]];
    return {
      body,
      direction: UP,
      fruit: generateFruit(width, height, body),
      portal: NO_POINT
    };
  };

  const [game, setGame] = useState(initialGame);
  // Latest game state, readable from the interval/keydown handlers without
  // re-subscribing them on every render.
  const gameRef = useRef(game);

  const commit = useCallback(next => {
    gameRef.current = next;
    setGame(next);
  }, []);

  const restart = useCallback(() => {
    const body = [[Math.floor(width / 2), Math.floor(height / 2)]];
    commit({
      body,
      direction: UP,
      fruit: generateFruit(width, height, body),
      portal: NO_POINT
    });
  }, [width, height, commit]);

  // Try to move the head to (newX, newY) heading in `direction`.
  // `oppositeDirection` is the direction that is forbidden while the snake is
  // longer than one segment.
  const directionAction = useCallback(
    (state, direction, oppositeDirection, newX, newY) => {
      if (!pointInBoard(newX, newY, width - 1, height - 1)) {
        restart();
        return;
      }
      const { body, fruit } = state;
      if (body.length > 1) {
        if (state.direction === oppositeDirection) return;
        if (pointOn(body, newX, newY)) {
          restart();
          return;
        }
      }
      const newPoint = [newX, newY];
      if (newX === fruit[0] && newY === fruit[1]) {
        const newBody = [...body, newPoint];
        if (newBody.length >= width * height) {
          // the snake fills the board: win, start over
          restart();
          return;
        }
        commit({
          ...state,
          direction,
          body: newBody,
          fruit: generateFruit(width, height, newBody)
        });
      } else {
        commit({
          ...state,
          direction,
          body: [...body.slice(1), newPoint]
        });
      }
    },
    [width, height, commit, restart]
  );

  const changeOnAction = useCallback(
    action => {
      const state = gameRef.current;
      const [headX, headY] = state.body[state.body.length - 1];
      if (action === LEFT) {
        directionAction(state, LEFT, RIGHT, headX - 1, headY);
      } else if (action === UP) {
        directionAction(state, UP, DOWN, headX, headY - 1);
      } else if (action === RIGHT) {
        directionAction(state, RIGHT, LEFT, headX + 1, headY);
      } else if (action === DOWN) {
        directionAction(state, DOWN, UP, headX, headY + 1);
      } else if (action === SPACE) {
        if (state.portal[0] === null) {
          commit({ ...state, portal: [headX, headY] });
        } else {
          const [portalX, portalY] = state.portal;
          // clear the portal, then jump the head to it
          const cleared = { ...state, portal: NO_POINT };
          gameRef.current = cleared;
          directionAction(cleared, state.direction, -1, portalX, portalY);
          if (gameRef.current === cleared) setGame(cleared);
        }
      }
    },
    [directionAction, commit]
  );

  // Single keydown listener for the lifetime of this board.
  useEffect(() => {
    if (paused) return undefined;
    const handleKey = event => changeOnAction(event.keyCode);
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [changeOnAction, paused]);

  // One interval; only recreated when the tick speed changes or the game is (un)paused.
  useEffect(() => {
    if (paused) return undefined;
    const interval = setInterval(() => {
      changeOnAction(gameRef.current.direction);
    }, tickSeconds * 1000);
    return () => clearInterval(interval);
  }, [changeOnAction, tickSeconds, paused]);

  const { body, fruit, portal } = game;
  const boardGridPoints = useMemo(
    () => createGridPoints(boardGenerator(height, width, body, fruit, portal)),
    [height, width, body, fruit, portal]
  );

  const gameBoardStyles = {
    paddingTop: "10px",
    gridTemplateRows: `repeat(${height}, minmax(20px, 1fr))`,
    gridTemplateColumns: `repeat(${width}, minmax(20px, 1fr))`
  };

  return (
    <div className="GameBoard" style={gameBoardStyles}>
      {boardGridPoints}
    </div>
  );
}

export default GameBoard;
