// =============================================================================
// Scoreboard Server — Serves static files + JSON state API
// No dependencies — uses only Node.js built-ins
// Usage: node server.js
// =============================================================================

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 8080;
const STATIC_DIR = __dirname;

// ── In-memory state ──
let state = {
    tournamentName: '',    // Tournament/league name shown on displays
    tournamentLogo: '',    // Base64 data URL for tournament logo
    homeName: 'HOME',
    awayName: 'AWAY',
    homeColor: '#3b82f6',
    awayColor: '#ef4444',
    homeScore: 0,
    awayScore: 0,
    quarter: 'Q1',
    possession: 'none',
    displayTheme: 'dark',
    maxTimeouts: 5,
    homeTimeoutsUsed: 0,
    awayTimeoutsUsed: 0,
    homeFouls: 0,
    awayFouls: 0,
    countdownTarget: '',  // ISO string or HH:MM for target time
    countdownHomeName: '',  // Team names for countdown display (independent of scoreboard)
    countdownAwayName: '',
    countdownHomeColor: '',
    countdownAwayColor: '',
    nextMatchHome: '',    // Next match home team (shown on fulltime screen)
    nextMatchAway: '',    // Next match away team (shown on fulltime screen)
    schedule: [],         // Array of { homeName, awayName, homeColor, awayColor, time }
};

// ── MIME types for static files ──
const MIME = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
};

const server = http.createServer((req, res) => {
    // ── CORS headers (allows any origin — fine for local use) ──
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.setHeader('Pragma', 'no-cache');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        return res.end();
    }

    // ── GET /state ──
    if (req.method === 'GET' && req.url === '/state') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify(state));
    }

    // ── POST /state ──
    if (req.method === 'POST' && req.url === '/state') {
        let body = '';
        req.on('data', chunk => (body += chunk));
        req.on('end', () => {
            try {
                state = JSON.parse(body);
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ ok: true }));
            } catch (e) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Invalid JSON' }));
            }
        });
        return;
    }

    // ── Static file serving ──
    let filePath = req.url === '/' ? '/index.html' : req.url.split('?')[0];
    filePath = path.join(STATIC_DIR, filePath);

    // Security: prevent directory traversal
    if (!filePath.startsWith(STATIC_DIR)) {
        res.writeHead(403);
        return res.end('Forbidden');
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME[ext] || 'application/octet-stream';

    fs.readFile(filePath, (err, data) => {
        if (err) {
            res.writeHead(404, { 'Content-Type': 'text/plain' });
            return res.end('Not Found');
        }
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(data);
    });
});

server.listen(PORT, () => {
    console.log(`\n🏀 Scoreboard Server running!\n`);
    console.log(`   Control Panel : http://localhost:${PORT}/control.html`);
    console.log(`   LED Display   : http://localhost:${PORT}/index.html`);
    console.log(`   Countdown     : http://localhost:${PORT}/countdown.html`);
    console.log(`   Halftime      : http://localhost:${PORT}/halftime.html`);
    console.log(`   Fulltime      : http://localhost:${PORT}/fulltime.html`);
    console.log(`   State API     : http://localhost:${PORT}/state\n`);
    console.log(`   Use display URLs in OBS → Browser Source\n`);
});
