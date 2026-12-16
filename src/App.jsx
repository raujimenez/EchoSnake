import React, { useState } from "react";
import HeaderBar from "./components/HeaderBar.jsx";
import GameBoard from "./components/GameBoard.jsx";
import GameOptions from "./components/GameOptions.jsx";
import GameInfoContext from "./context/GameInfoContext.jsx";

import { ThemeProvider, createTheme } from "@mui/material/styles";

import "./App.css";

// keep the Material-UI v4 palette the app was designed with
const muiTheme = createTheme({
  palette: {
    primary: { main: "#3f51b5" },
    secondary: { main: "#f50057" }
  }
});

function App() {
  const timeHook = useState(0.3);
  const heightHook = useState(20);
  const widthHook = useState(25);
  const drawerHook = useState(false);
  const themeHook = useState("dark");

  const values = {
    timeHook,
    heightHook,
    widthHook,
    drawerHook,
    themeHook
  };

  const bgColor = themeHook[0] === "light" ? "white" : "#1c1c1c";

  return (
    <div className="App" style={{ background: bgColor }}>
      <ThemeProvider theme={muiTheme}>
      <GameInfoContext.Provider value={values}>
        <HeaderBar />
        <GameOptions />
        <GameBoard
          key={`${heightHook[0]}x${widthHook[0]}`}
        />
      </GameInfoContext.Provider>
      </ThemeProvider>
    </div>
  );
}

export default App;
