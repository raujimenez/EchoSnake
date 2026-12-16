import React, { useContext, useState } from "react";
import GameInfoContext from "../context/GameInfoContext.jsx";

import {
  IconButton,
  Typography,
  Toolbar,
  AppBar,
  Snackbar,
  Box,
  Alert as MuiAlert
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";

import Brightness3Icon from "@mui/icons-material/Brightness3";
import Brightness4Icon from "@mui/icons-material/Brightness4";
import GitHubIcon from "@mui/icons-material/GitHub";
import ShareIcon from "@mui/icons-material/Share";

const styles = {
  root: { flexGrow: 1, gridRow: 1, gridColumn: "span 3" },
  menuButton: { mr: 2 },
  rightButton: { mr: 0.1 },
  title: { flexGrow: 1 }
};

function Alert(props) {
  return <MuiAlert elevation={12} variant="filled" {...props} />;
}

export default function HeaderBar(props) {
  const githubLink = "https://github.com/raujimenez/echosnake";

  const { drawerHook, themeHook } = useContext(GameInfoContext);
  const [theme, setTheme] = useState(themeHook[0]);
  const [open, setOpen] = useState(false);

  function handleThemeSwitch() {
    if (theme === "light") {
      themeHook[1]("dark");
      setTheme("dark");
    } else if (theme === "dark") {
      themeHook[1]("light");
      setTheme("light");
    }
  }

  function handleShareClick() {
    navigator.clipboard.writeText(window.location.href);
    setOpen(true);
  }

  const handleClose = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setOpen(false);
  };

  const handleOpen = () => {
    drawerHook[1](true)
  }

  const svgFill = theme === "light" ? "black" : "whitesmoke";
  const textColor = theme === "light" ? "black" : "whitesmoke";
  const bgColor = theme === "light" ? "white" : "#2b2b2b";

  return (
    <Box sx={styles.root}>
      <AppBar
        position="static"
        color="transparent"
        style={{ backgroundColor: bgColor }}
      >
        <Toolbar>
          <IconButton
            edge="start"
            sx={styles.menuButton}
            color="inherit"
            aria-label="menu"
            onClick={handleOpen}
          >
            <MenuIcon style={{ fill: svgFill }} />
          </IconButton>
          <Typography
            variant="h6"
            sx={styles.title}
            style={{ color: textColor }}
          >
            EchoSnake
          </Typography>
          <IconButton
            edge="end"
            sx={styles.rightButton}
            color="inherit"
            aria-label="share"
            onClick={handleShareClick}
          >
            <ShareIcon style={{ fill: svgFill }} />
          </IconButton>
          <IconButton
            edge="end"
            sx={styles.rightButton}
            color="inherit"
            aria-label="ThemeSwitch"
            onClick={handleThemeSwitch}
          >
            {themeHook[0] === "light" ? (
              <Brightness4Icon />
            ) : (
              <Brightness3Icon style={{ fill: svgFill }} />
            )}
          </IconButton>
          <IconButton
            edge="end"
            sx={styles.rightButton}
            color="inherit"
            aria-label="GitHub"
            href={githubLink}
            target="_blank"
          >
            <GitHubIcon style={{ fill: svgFill }} />
          </IconButton>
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
