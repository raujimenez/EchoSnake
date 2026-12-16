# EchoSnake

A React arcade snake game featuring an Ekko-inspired **Chrono Echo** portal mechanic: press `Space` to drop an Echo anchor at your current position, and press `Space` again to warp back to it.

## Play Online
https://raujimenez.github.io/EchoSnake/

## Controls
- **Arrow keys / WASD**: Steer (turns are queued and applied cleanly one per game tick)
- **Space**: Drop Echo portal / Warp back to Echo portal
- **P / Escape**: Pause or resume
- **R**: Restart run

## Getting Started
```bash
npm install
npm start       # Vite dev server
npm test        # Unit tests for input queue & game logic
npm run build   # Production build to build/
npm run deploy  # Publish build/ to GitHub Pages
```
