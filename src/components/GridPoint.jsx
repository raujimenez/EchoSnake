import React from "react";

const GridPoint = React.memo(function GridPoint({
  body,
  isHead,
  bodyRatio,
  fruit,
  portalDestination,
  direction,
  warpPulse
}) {
  let cellClass = "grid-cell";
  let inlineStyle;

  if (isHead) {
    cellClass += ` grid-cell--head grid-cell--dir-${(direction || "UP").toLowerCase()}`;
    if (portalDestination) cellClass += " grid-cell--portal-under";
  } else if (body) {
    cellClass += " grid-cell--body";
    if (portalDestination) cellClass += " grid-cell--portal-under";
    // Subtle opacity taper from tail (0.58) toward head (0.96)
    const opacity = (0.58 + bodyRatio * 0.38).toFixed(2);
    inlineStyle = { "--seg-opacity": opacity };
  } else if (fruit) {
    cellClass += " grid-cell--fruit";
  } else if (portalDestination) {
    cellClass += " grid-cell--portal";
  }

  return (
    <div className={cellClass} style={inlineStyle}>
      {isHead && (
        <span
          key={warpPulse > 0 ? `warp-${warpPulse}` : "head"}
          className={`snake-head-inner${warpPulse > 0 ? " snake-head-warped" : ""}`}
        >
          <span className="snake-eye snake-eye--a" />
          <span className="snake-eye snake-eye--b" />
        </span>
      )}
      {!isHead && !body && fruit && <span className="fruit-orb" />}
      {portalDestination && <span className="portal-ring" />}
    </div>
  );
});

export default GridPoint;
