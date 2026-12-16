import React, { useContext, useState } from "react";
import GameInfoContext from "../context/GameInfoContext.jsx";

import {
  IconButton,
  Typography,
  Toolbar,
  AppBar,
  Snackbar,
  Box,
  Chip,
  Tooltip,
  Alert as MuiAlert
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import LightModeIcon from "@mui/icons-material/LightMode";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import GitHubIcon from "@mui/icons-material/GitHub";
import ShareIcon from "@mui/icons-material/Share";

function Alert(props) {
  return <MuiAlert elevation={12} variant="filled" {...props} />;
}

function EchoMark() {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      style={{ marginRight: 10, flexShrink: 0 }}
    >
      <circle
        cx="14"
        cy="14"
        r="11.5"
        stroke="#f59e0b"
        strokeWidth="2"
        strokeDasharray="5 3"
        opacity="0.85"
      />
      <path
        d="M9 17.5C9 14.5 11.2 13 14 13C16.8 13 19 11.5 19 8.8"
        stroke="#10b981"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <circle cx="19" cy="8.5" r="2.7" fill="#34d399" />
    </svg>
  );
}

export default function HeaderBar() {
  const githubLink = "https://github.com/raujimenez/EchoSnake";
  const { drawerHook, themeHook } = useContext(GameInfoContext);
  const theme = themeHook[0];
  const [open, setOpen] = useState(false);

  function handleThemeSwitch(event) {
    event.currentTarget.blur();
    themeHook[1](theme === "light" ? "dark" : "light");
  }

  function handleShareClick(event) {
    event.currentTarget.blur();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    setOpen(true);
  }

  const handleClose = (event, reason) => {
    if (reason === "clickaway") return;
    setOpen(false);
  };

  const handleOpen = event => {
    event.currentTarget.blur();
    drawerHook[1](true);
  };

  return (
    <Box sx={{ width: "100%" }}>
      <AppBar
        position="static"
        elevation={0}
        color="transparent"
        sx={{
          bgcolor:
            theme === "dark"
              ? "rgba(17, 24, 39, 0.85)"
              : "rgba(255, 255, 255, 0.9)",
          backdropFilter: "blur(10px)",
          borderBottom: 1,
          borderColor: "divider"
        }}
      >
        <Toolbar sx={{ minHeight: { xs: 56, sm: 60 }, px: { xs: 1.5, sm: 2.5 } }}>
          <Tooltip title="Game Settings">
            <IconButton
              edge="start"
              sx={{ mr: 1.5 }}
              color="inherit"
              aria-label="menu"
              onClick={handleOpen}
            >
              <MenuIcon />
            </IconButton>
          </Tooltip>

          <EchoMark />

          <Box sx={{ display: "flex", alignItems: "center", gap: 1.2, flexGrow: 1 }}>
            <Typography
              variant="h6"
              component="h1"
              sx={{ fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1 }}
            >
              EchoSnake
            </Typography>
            <Chip
              label="CHRONO"
              size="small"
              color="secondary"
              variant="outlined"
              sx={{
                height: 20,
                fontSize: "0.65rem",
                fontWeight: 700,
                letterSpacing: "0.08em",
                display: { xs: "none", sm: "inline-flex" }
              }}
            />
          </Box>

          <Tooltip title="Copy link">
            <IconButton
              color="inherit"
              aria-label="share"
              onClick={handleShareClick}
            >
              <ShareIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          <Tooltip title={theme === "light" ? "Switch to dark theme" : "Switch to light theme"}>
            <IconButton
              color="inherit"
              aria-label="ThemeSwitch"
              onClick={handleThemeSwitch}
            >
              {theme === "light" ? (
                <DarkModeIcon fontSize="small" />
              ) : (
                <LightModeIcon fontSize="small" />
              )}
            </IconButton>
          </Tooltip>

          <Tooltip title="View on GitHub">
            <IconButton
              edge="end"
              color="inherit"
              aria-label="GitHub"
              href={githubLink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={e => e.currentTarget.blur()}
            >
              <GitHubIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Toolbar>
      </AppBar>

      <Snackbar open={open} autoHideDuration={3000} onClose={handleClose}>
        <Alert onClose={handleClose} severity="success">
          URL copied to clipboard
        </Alert>
      </Snackbar>
    </Box>
  );
}
