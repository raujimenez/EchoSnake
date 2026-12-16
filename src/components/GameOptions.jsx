import React, { useState, useContext } from "react";
import GameInfoContext from "../context/GameInfoContext.jsx";

import {
  Drawer,
  IconButton,
  Typography,
  Divider,
  Slider,
  Button,
  Box,
  Chip,
  Stack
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

const SPEED_PRESETS = [
  { label: "Chill", value: 0.35 },
  { label: "Default", value: 0.3 },
  { label: "Fast", value: 0.15 },
  { label: "Turbo", value: 0.1 }
];

function GameOptions() {
  const { timeHook, heightHook, widthHook, drawerHook, themeHook } =
    useContext(GameInfoContext);
  const setTimeHook = timeHook[1];
  const setHeightHook = heightHook[1];
  const setWidthHook = widthHook[1];
  const setDrawerHook = drawerHook[1];
  const theme = themeHook[0];

  function clamp(min, max, val) {
    return val < min ? min : val > max ? max : val;
  }

  const [time, setTime] = useState(timeHook[0]);
  const [height, setHeight] = useState(heightHook[0]);
  const [width, setWidth] = useState(widthHook[0]);
  const [bugReport, setBugReport] = useState(false);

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

  return (
    <div>
      <Drawer
        PaperProps={{
          sx: {
            width: { xs: 290, sm: 320 },
            backgroundImage: "none"
          }
        }}
        open={drawerHook[0]}
        onClose={closeHandler}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            px: 2,
            py: 1.2
          }}
        >
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            Game Settings
          </Typography>
          <IconButton aria-label="Close settings" onClick={() => setDrawerHook(false)}>
            <ChevronLeft />
          </IconButton>
        </Box>
        <Divider />

        <div className="GameOptions">
          <Box sx={{ mb: 2.5 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 0.5 }}>
              <Typography variant="subtitle2" color="text.secondary">
                Tick Speed
              </Typography>
              <Chip
                label={`${Math.round(time * 1000)} ms`}
                size="small"
                variant="outlined"
                sx={{ fontFamily: '"JetBrains Mono", monospace', fontSize: "0.75rem" }}
              />
            </Box>
            <Slider
              value={time}
              onChange={(e, val) => setTime(clamp(0.05, 0.55, val))}
              aria-label="Tick speed in seconds"
              valueLabelDisplay="auto"
              step={0.05}
              min={0.05}
              max={0.55}
            />
            <Stack direction="row" spacing={0.75} sx={{ mt: 0.5, flexWrap: "wrap", gap: 0.5 }}>
              {SPEED_PRESETS.map(preset => (
                <Chip
                  key={preset.label}
                  label={preset.label}
                  size="small"
                  clickable
                  color={Math.abs(time - preset.value) < 0.001 ? "primary" : "default"}
                  variant={Math.abs(time - preset.value) < 0.001 ? "filled" : "outlined"}
                  onClick={() => setTime(preset.value)}
                />
              ))}
            </Stack>
          </Box>

          <Box sx={{ mb: 2 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Typography variant="subtitle2" color="text.secondary">
                Board Height
              </Typography>
              <Chip
                label={`${height} rows`}
                size="small"
                variant="outlined"
                sx={{ fontFamily: '"JetBrains Mono", monospace', fontSize: "0.75rem" }}
              />
            </Box>
            <Slider
              value={height}
              onChange={(e, val) => setHeight(clamp(10, 30, val))}
              aria-label="Board height"
              valueLabelDisplay="auto"
              step={1}
              min={10}
              max={30}
            />
          </Box>

          <Box sx={{ mb: 2.5 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Typography variant="subtitle2" color="text.secondary">
                Board Width
              </Typography>
              <Chip
                label={`${width} cols`}
                size="small"
                variant="outlined"
                sx={{ fontFamily: '"JetBrains Mono", monospace', fontSize: "0.75rem" }}
              />
            </Box>
            <Slider
              value={width}
              onChange={(e, val) => setWidth(clamp(10, 40, val))}
              aria-label="Board width"
              valueLabelDisplay="auto"
              step={1}
              min={10}
              max={40}
            />
          </Box>

          <Stack direction="row" spacing={1.25} sx={{ mb: 3 }}>
            <Button
              fullWidth
              variant="outlined"
              color="secondary"
              onClick={resetSettings}
            >
              Reset Values
            </Button>
            <Button
              fullWidth
              id="updateButton"
              variant="contained"
              color="primary"
              onClick={updateGameSettingContext}
            >
              Update Game
            </Button>
          </Stack>

          <Divider sx={{ my: 2 }} />

          <Box sx={{ textAlign: "center", my: 1.5 }}>
            <Button
              startIcon={<BugReport />}
              onClick={() => setBugReport(true)}
              color="inherit"
            >
              Report a bug
            </Button>
          </Box>

          <Divider sx={{ my: 2 }} />

          <Box sx={{ textAlign: "center" }}>
            <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 1 }}>
              Get in Touch
            </Typography>
            <Stack direction="row" justifyContent="center" spacing={1} sx={{ mb: 2 }}>
              <IconButton
                aria-label="GitHub profile"
                href="https://github.com/raujimenez"
                target="_blank"
                rel="noopener noreferrer"
              >
                <GitHub fontSize="small" />
              </IconButton>
              <IconButton
                aria-label="Twitter profile"
                href="https://twitter.com/raulrusty"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Twitter fontSize="small" />
              </IconButton>
              <IconButton
                aria-label="Instagram profile"
                href="https://www.instagram.com/raulrusty"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Instagram fontSize="small" />
              </IconButton>
            </Stack>
            <Typography variant="caption" color="text.secondary">
              Raul Jimenez ©
            </Typography>
          </Box>
        </div>
      </Drawer>
      <BugReportDialog open={bugReport} onClose={setBugReport} theme={theme} />
    </div>
  );
}

export default GameOptions;
