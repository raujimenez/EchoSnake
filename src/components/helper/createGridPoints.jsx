import React from "react";
import GridPoint from "../GridPoint.jsx";

function createGridPoints(board, direction, warpPulse) {
  const gridPoints = [];
  for (let i = 0; i < board.length; i++) {
    for (let j = 0; j < board[i].length; j++) {
      const cell = board[i][j];
      gridPoints.push(
        <GridPoint
          key={`${i}-${j}`}
          body={cell.isBody}
          isHead={cell.isHead}
          bodyRatio={cell.bodyRatio}
          fruit={cell.isFruit}
          portalDestination={cell.isPortal}
          direction={cell.isHead ? direction : undefined}
          warpPulse={cell.isHead ? warpPulse : 0}
        />
      );
    }
  }
  return gridPoints;
}

export default createGridPoints;
