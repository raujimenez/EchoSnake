import React, { useMemo, useState } from "react";
import HeaderBar from "./components/HeaderBar.jsx";
import GameBoard from "./components/GameBoard.jsx";
import GameOptions from "./components/GameOptions.jsx";
import GameInfoContext from "./context/GameInfoContext.jsx";

import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";

import "./App.css";

function App() {
  const timeHook = useState(0.3);
  const heightHook = useState(20);
  const widthHook = useState(25);
  const drawerHook = useState(false);
  const themeHook = useState("dark");

  const themeMode = themeHook[0];

  const muiTheme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: themeMode,
          primary: {
            main: themeMode === "dark" ? "#10b981" : "#059669"
          },
          secondary: {
            main: themeMode === "dark" ? "#f59e0b" : "#d97706"
          },
          background: {
            default: themeMode === "dark" ? "#090d16" : "#f1f5f9",
            paper: themeMode === "dark" ? "#111827" : "#ffffff"
          }
        },
        typography: {
          fontFamily:
            '"Space Grotesk", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
        },
        shape: {
          borderRadius: 10
        }
      }),
    [themeMode]
  );

  const values = useMemo(
    () => ({
      timeHook,
      heightHook,
      widthHook,
      drawerHook,
      themeHook
    }),
    [timeHook, heightHook, widthHook, drawerHook, themeHook]
  );

  return (
    <ThemeProvider theme={muiTheme}>
      <CssBaseline />
      <div className="App" data-theme={themeMode}>
        <GameInfoContext.Provider value={values}>
          <HeaderBar />
          <GameOptions />
          <GameBoard key={`${heightHook[0]}x${widthHook[0]}`} />
        </GameInfoContext.Provider>
      </div>
    </ThemeProvider>
  );
}

export default App;
