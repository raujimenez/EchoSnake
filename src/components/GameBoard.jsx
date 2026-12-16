import React, {
  useState,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useCallback
} from "react";
import { Button, IconButton, Tooltip } from "@mui/material";
import PauseIcon from "@mui/icons-material/Pause";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import ReplayIcon from "@mui/icons-material/Replay";
import GameInfoContext from "../context/GameInfoContext.jsx";

import boardGenerator from "./helper/boardGenerator.js";
import createGridPoints from "./helper/createGridPoints.jsx";
import {
  DIR,
  KEY_TO_DIR,
  createInitialGame,
  enqueueDirection,
  stepGame,
  triggerPortal
} from "./helper/gameLogic.js";

import "./styles/GameBoard.css";

const BEST_SCORE_KEY = "echosnake_best_score";

function readBestScore() {
  try {
    const raw = window.localStorage.getItem(BEST_SCORE_KEY);
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function writeBestScore(score) {
  try {
    window.localStorage.setItem(BEST_SCORE_KEY, String(score));
  } catch {
    // ignore storage failures in private browsing
  }
}

function isEditableElement(el) {
  if (!el) return false;
  const tag = el.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    el.isContentEditable
  );
}

// GameBoard is keyed on its dimensions in App, so it remounts cleanly when
// height/width change.
function GameBoard() {
  const { timeHook, heightHook, widthHook, drawerHook } =
    useContext(GameInfoContext);
  const width = widthHook[0];
  const height = heightHook[0];
  const tickSeconds = timeHook[0];
  const drawerOpen = drawerHook[0];

  const [game, setGame] = useState(() => createInitialGame(width, height));
  const [userPaused, setUserPaused] = useState(false);
  const [bestScore, setBestScore] = useState(readBestScore);
  // Incremented after instant warp or restart so the next tick gets a full interval.
  const [clockNonce, setClockNonce] = useState(0);

  const gameRef = useRef(game);
  const turnQueueRef = useRef([]);
  const paused = drawerOpen || userPaused;

  const commit = useCallback(next => {
    gameRef.current = next;
    setGame(next);
    if (next.score > 0) {
      setBestScore(prev => {
        if (next.score > prev) {
          writeBestScore(next.score);
          return next.score;
        }
        return prev;
      });
    }
  }, []);

  const restart = useCallback(() => {
    turnQueueRef.current = [];
    setUserPaused(false);
    commit(createInitialGame(width, height));
    setClockNonce(n => n + 1);
  }, [width, height, commit]);

  const queueTurn = useCallback(nextDir => {
    const state = gameRef.current;
    if (state.status !== "playing") return;
    turnQueueRef.current = enqueueDirection(
      turnQueueRef.current,
      state.direction,
      nextDir,
      state.body.length
    );
  }, []);

  const handlePortal = useCallback(() => {
    const state = gameRef.current;
    if (state.status !== "playing") return;
    const { nextState, warped } = triggerPortal(state, width, height);
    if (warped) {
      // Clear stale pre-warp turns and give a full fresh tick after teleporting
      // so the player can steer immediately without a surprise tick.
      turnQueueRef.current = [];
      setClockNonce(n => n + 1);
    }
    commit(nextState);
  }, [width, height, commit]);

  // Global keyboard handler:
  // - Queues directional turns (applied 1 per tick) instead of moving immediately,
  //   eliminating double-moves and dropped corner turns.
  // - Calls preventDefault() on game keys so focused header buttons or page scroll
  //   never hijack Space or Arrow keys.
  useEffect(() => {
    const handleKeyDown = event => {
      if (drawerOpen) return;
      if (isEditableElement(document.activeElement)) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const { key, code } = event;
      const state = gameRef.current;

      // Restart shortcuts when game over / won
      if (state.status !== "playing") {
        if (
          code === "Space" ||
          key === " " ||
          key === "Enter" ||
          key === "r" ||
          key === "R"
        ) {
          event.preventDefault();
          restart();
        }
        return;
      }

      if (key === "p" || key === "P" || key === "Escape") {
        event.preventDefault();
        if (!event.repeat) setUserPaused(p => !p);
        return;
      }

      if (key === "r" || key === "R") {
        event.preventDefault();
        if (!event.repeat) restart();
        return;
      }

      if (userPaused) return;

      const mappedDir = KEY_TO_DIR[key];
      if (mappedDir) {
        event.preventDefault();
        if (!event.repeat) {
          queueTurn(mappedDir);
        }
        return;
      }

      if (code === "Space" || key === " ") {
        event.preventDefault();
        if (!event.repeat) {
          handlePortal();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown, { capture: true });
    return () =>
      window.removeEventListener("keydown", handleKeyDown, { capture: true });
  }, [drawerOpen, userPaused, queueTurn, handlePortal, restart]);

  // Steady single game clock: pops at most one queued turn per tick.
  useEffect(() => {
    if (paused || game.status !== "playing") return undefined;

    const interval = setInterval(() => {
      const state = gameRef.current;
      if (state.status !== "playing") return;
      const nextDir =
        turnQueueRef.current.length > 0
          ? turnQueueRef.current.shift()
          : state.direction;
      const nextState = stepGame(state, nextDir, width, height);
      commit(nextState);
    }, tickSeconds * 1000);

    return () => clearInterval(interval);
  }, [paused, game.status, tickSeconds, width, height, commit, clockNonce]);

  const { body, fruit, portal, direction, score, status, deathReason, warpPulse } =
    game;
  const portalArmed = portal[0] !== null;

  const boardGridPoints = useMemo(
    () =>
      createGridPoints(
        boardGenerator(height, width, body, fruit, portal),
        direction,
        warpPulse
      ),
    [height, width, body, fruit, portal, direction, warpPulse]
  );

  const boardCssVars = {
    "--cols": width,
    "--rows": height
  };

  return (
    <main className="game-stage">
      <section className="hud-bar" aria-label="Game status">
        <div className="hud-stats">
          <div className="hud-stat">
            <span className="hud-label">Score</span>
            <span className="hud-value" data-testid="score-value">
              {score}
            </span>
          </div>
          <div className="hud-stat">
            <span className="hud-label">Best</span>
            <span className="hud-value hud-value--best" data-testid="best-value">
              {bestScore}
            </span>
          </div>
          <div className="hud-stat">
            <span className="hud-label">Speed</span>
            <span className="hud-value">{Math.round(tickSeconds * 1000)}ms</span>
          </div>
        </div>

        <div className="hud-right">
          <div
            className={`echo-pill${portalArmed ? " echo-pill--armed" : ""}`}
            data-testid="echo-status"
          >
            <span className="echo-dot" />
            {portalArmed ? "Echo Armed · Space to Warp" : "Echo Ready · Space"}
          </div>

          <Tooltip title={userPaused ? "Resume (P)" : "Pause (P)"}>
            <IconButton
              size="small"
              aria-label={userPaused ? "Resume game" : "Pause game"}
              onClick={e => {
                e.currentTarget.blur();
                setUserPaused(p => !p);
              }}
              disabled={status !== "playing"}
            >
              {userPaused ? <PlayArrowIcon /> : <PauseIcon />}
            </IconButton>
          </Tooltip>

          <Tooltip title="Restart (R)">
            <IconButton
              size="small"
              aria-label="Restart game"
              onClick={e => {
                e.currentTarget.blur();
                restart();
              }}
            >
              <ReplayIcon />
            </IconButton>
          </Tooltip>
        </div>
      </section>

      <div className={`board-frame${portalArmed ? " board-frame--armed" : ""}`}>
        <div
          className="GameBoard"
          style={boardCssVars}
          role="grid"
          aria-label={`EchoSnake ${width} by ${height} board`}
        >
          {boardGridPoints}
        </div>

        {status === "playing" && userPaused && !drawerOpen && (
          <div className="board-overlay" data-testid="pause-overlay">
            <h2 className="overlay-title">Paused</h2>
            <p className="overlay-sub">Catch your breath — chrono clock halted.</p>
            <Button
              variant="contained"
              color="primary"
              onClick={e => {
                e.currentTarget.blur();
                setUserPaused(false);
              }}
            >
              Resume
            </Button>
            <p className="overlay-hint">Press P or Escape to continue</p>
          </div>
        )}

        {status !== "playing" && (
          <div className="board-overlay" data-testid="gameover-overlay">
            <h2 className="overlay-title">
              {status === "won" ? "Board Cleared!" : "Game Over"}
            </h2>
            <p className="overlay-sub">
              {status === "won"
                ? "Perfect run — you filled every cell!"
                : deathReason === "self"
                ? "You collided with your own tail."
                : "You hit the arena boundary."}
            </p>
            <div className="overlay-scores">
              <span>Score: {score}</span>
              <span>Best: {bestScore}</span>
            </div>
            <Button
              variant="contained"
              color="primary"
              onClick={e => {
                e.currentTarget.blur();
                restart();
              }}
            >
              Play Again
            </Button>
            <p className="overlay-hint">Press Space, Enter, or R</p>
          </div>
        )}
      </div>

      <div className="touch-controls" aria-label="Touch controls">
        <div className="dpad">
          <button
            type="button"
            className="dpad-btn dpad-up"
            aria-label="Move up"
            onClick={() => queueTurn(DIR.UP)}
          >
            ▲
          </button>
          <button
            type="button"
            className="dpad-btn dpad-left"
            aria-label="Move left"
            onClick={() => queueTurn(DIR.LEFT)}
          >
            ◀
          </button>
          <button
            type="button"
            className="dpad-btn dpad-right"
            aria-label="Move right"
            onClick={() => queueTurn(DIR.RIGHT)}
          >
            ▶
          </button>
          <button
            type="button"
            className="dpad-btn dpad-down"
            aria-label="Move down"
            onClick={() => queueTurn(DIR.DOWN)}
          >
            ▼
          </button>
        </div>
        <button
          type="button"
          className="echo-touch-btn"
          onClick={handlePortal}
        >
          {portalArmed ? "WARP" : "ECHO"}
        </button>
      </div>

      <footer className="controls-legend">
        <span>
          <kbd>↑↓←→</kbd> / <kbd>WASD</kbd> Steer
        </span>
        <span>
          <kbd>Space</kbd> Drop / Warp Echo
        </span>
        <span>
          <kbd>P</kbd> Pause
        </span>
        <span>
          <kbd>R</kbd> Restart
        </span>
      </footer>
    </main>
  );
}

export default GameBoard;
