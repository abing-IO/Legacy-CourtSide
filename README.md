# Legacy HTML Scoreboard 🏀

This is the original, V1 version of the Ballin Pro scoreboard application. It was built using pure HTML, Vanilla JavaScript, and raw CSS arrays before the project was migrated to the Next.js/React framework.

This repository serves as an archive of the original proof-of-concept.

## 🚀 Features

- **Pure HTML/JS**: No frontend frameworks used. All logic is handled via Vanilla JavaScript.
- **Zero-Dependency Server**: A lightweight Node.js server (`server.js`) handles routing and state synchronization using only built-in HTTP modules (no Express).
- **HTTP Polling**: State synchronization between the control panel and display screens is handled via standard JSON API endpoints and polling.
- **Multiple Views**: Includes separate HTML files for `/index.html` (Scoreboard), `/control.html`, `/countdown.html`, `/halftime.html`, and `/fulltime.html`.

## ⚙️ How to Run Locally

Since this is a raw Node application with zero external dependencies, running it is extremely simple:

### 1. Start the Server
```bash
node server.js
```

### 3. Open in Browser
Once the server is running on port 3000, you can view the pages at:
- **Main Scoreboard**: `http://localhost:3000/`
- **Control Panel**: `http://localhost:3000/control`
- **Countdown Ring**: `http://localhost:3000/countdown`
- **Halftime Screen**: `http://localhost:3000/halftime`

## ⚖️ License

Basketball Scoreboard - Copyright (c) 2025 Abin

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
