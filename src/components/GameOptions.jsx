import React, { useState, useContext } from "react";
import GameInfoContext from "../context/GameInfoContext.jsx";

import {
  Drawer,
  IconButton,
  Typography,
  Divider,
  Slider,
  Button
} from "@mui/material";

import {
  ChevronLeft,
  BugReport,
  Twitter,
  Instagram,
  GitHub
} from "@mui/icons-material";


import "./styles/GameOptions.css";
import BugReportDialog from "./BugReportDialog.jsx";

function GameOptions(props) {
  // game settings should update gameboard so we need context
  const { timeHook, heightHook, widthHook, drawerHook, themeHook } = useContext(
    GameInfoContext
  );
  const setTimeHook = timeHook[1];
  const setHeightHook = heightHook[1];
  const setWidthHook = widthHook[1];
  const setDrawerHook = drawerHook[1];

  function setBoundaries(min, max, setter) {
    return function changeVal(val) {
      setter(val < min ? min : val > max ? max : val);
    };
  }

  const [time, setTime] = useState(timeHook[0]);
  const [height, setHeight] = useState(heightHook[0]);
  const [width, setWidth] = useState(widthHook[0]);
  const [theme] = useState(themeHook[0]);
  const [bugReport, setBugReport] = useState(drawerHook[0]);

  const changeTime = setBoundaries(0.05, 0.55, setTime);
  const changeHeight = setBoundaries(10, 30, setHeight);
  const changeWidth = setBoundaries(10, 40, setWidth);

  function resetSettings() {
    setTime(0.3);
    setHeight(20);
    setWidth(25);
  }

  function updateGameSettingContext() {
    setTimeHook(time);
    setHeightHook(height);
    setWidthHook(width);
    setDrawerHook(false);
  }

  function closeHandler(event) {
    if (
      event &&
      event.type === "keydown" &&
      (event.key === "Tab" || event.key === "Shift")
    ) {
      return;
    }
    setDrawerHook(false);
  }

  function handleBugReportClick() {
    setBugReport(true);
    return;
  }

  const svgFill = theme === "light" ? "black" : "whitesmoke";
  const textColor = theme === "light" ? "black" : "whitesmoke";
  const bgColor = theme === "light" ? "white" : "#2b2b2b";

  const titleSx = { flexGrow: 1, p: "0 8px 8px 8px" };
  const dividerSx = { backgroundColor: "grey" };

  function chevronClick() {
    setDrawerHook(false);
  }

  return (
    <div>
      <Drawer
        PaperProps={{ sx: { background: bgColor, color: textColor } }}
        open={drawerHook[0]}
        onClose={closeHandler}
      >
        <div>
          <IconButton onClick={chevronClick}>
            <ChevronLeft style={{ fill: svgFill }} />
          </IconButton>
        </div>
        <Divider sx={dividerSx} />
        <br />
        <div className="GameOptions">
          <Typography
            style={{ color: textColor }}
            variant="subtitle1"
            sx={titleSx}
          >
            Time (sec)
          </Typography>
          <Slider
            value={time}
            onChange={(e, val) => changeTime(val)}
            aria-labelledby="discrete-slider"
            valueLabelDisplay="auto"
            step={0.05}
            min={0.05}
            max={0.55}
          ></Slider>

          <Typography
            style={{ color: textColor }}
            variant="subtitle1"
            sx={titleSx}
          >
            Height
          </Typography>
          <Slider
            value={height}
            onChange={(e, val) => changeHeight(val)}
            aria-labelledby="discrete-slider"
            valueLabelDisplay="auto"
            step={1}
            min={10}
            max={30}
          ></Slider>

          <Typography
            style={{ color: textColor }}
            variant="subtitle1"
            sx={titleSx}
          >
            Width
          </Typography>
          <Slider
            value={width}
            onChange={(e, val) => changeWidth(val)}
            aria-labelledby="discrete-slider"
            valueLabelDisplay="auto"
            step={1}
            min={10}
            max={40}
          ></Slider>

          <br />
          <span>
            <Button
              variant="contained"
              color="secondary"
              onClick={resetSettings}
              sx={{ margin: "10px" }}
            >
              Reset Values
            </Button>
            <Button
              id="updateButton"
              sx={{ marginLeft: "10px" }}
              variant="contained"
              color="primary"
              onClick={updateGameSettingContext}
            >
              Update Game
            </Button>
          </span>

          {
            // terrible line breaks but i just needed something quick
          }
          <br />
          <br />

          <Divider sx={dividerSx} />
          <br />
          <div style={{ textAlign: "center" }}>
            <Button onClick={handleBugReportClick}>
              <BugReport style={{ marginRight: "5px", fill: svgFill }} />
              <Typography
                style={{ color: textColor }}
                variant="subtitle1"
                sx={titleSx}
              >
                Report a bug
              </Typography>
            </Button>
          </div>
          <br />

          <Divider sx={dividerSx} />
          <br />
          <div style={{ textAlign: "center" }}>
            <Typography
              style={{ color: textColor }}
              variant="subtitle1"
              sx={titleSx}
            >
              Get in Touch
            </Typography>
            <br />
            <br />
            <span>
              <Button href="https://github.com/raujimenez" target="_blank">
                <GitHub style={{ fill: svgFill }} />
              </Button>
              <Button href="https://twitter.com/raulrusty" target="_blank">
                <Twitter style={{ fill: svgFill }} />
              </Button>
              <Button
                href="https://www.instagram.com/raulrusty"
                target="_blank"
              >
                <Instagram style={{ fill: svgFill }} />
              </Button>
            </span>
            <br />
            <br />

            <Divider sx={dividerSx} />
            <br />
            <Typography
              style={{ color: textColor }}
              variant="subtitle1"
              sx={titleSx}
            >
              Raul Jimenez ©
            </Typography>
          </div>
          <br />
        </div>
      </Drawer>
      <BugReportDialog open={bugReport} onClose={setBugReport} theme={themeHook[0]} />
    </div>
  );
}

export default GameOptions;
