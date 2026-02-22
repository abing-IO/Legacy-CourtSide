// =============================================================================
// LED Scoreboard — Display Script
// Reads state from the server API and renders to the DOM.
// =============================================================================

// Cached previous values for change detection
let prevHomeScore = null;
let prevAwayScore = null;


// ── Default state ──
function defaultState() {
  return {
    tournamentName: '',
    tournamentLogo: '',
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

    countdownTarget: '',
    countdownHomeName: '',
    countdownAwayName: '',
    countdownHomeColor: '',
    countdownAwayColor: '',
    nextMatchHome: '',
    nextMatchAway: '',
    schedule: [],
  };
}

async function loadState() {
  try {
    const res = await fetch('/state');
    if (res.ok) {
      const parsed = await res.json();
      return { ...defaultState(), ...parsed };
    }
  } catch (e) {
    // Server not reachable — fall back to defaults
  }
  return defaultState();
}

// ── Render ──
async function render() {
  const s = await loadState();

  // Display theme
  document.documentElement.classList.toggle('light', s.displayTheme === 'light');

  // Tournament header
  const tournamentRow = document.getElementById('tournamentRow');
  const tournamentNameEl = document.getElementById('tournamentName');
  const tournamentLogoEl = document.getElementById('tournamentLogo');
  if (tournamentRow) {
    if (s.tournamentName || s.tournamentLogo) {
      tournamentRow.style.display = 'flex';
      tournamentNameEl.textContent = s.tournamentName || '';
      if (s.tournamentLogo) {
        tournamentLogoEl.src = s.tournamentLogo;
        tournamentLogoEl.style.display = 'block';
      } else {
        tournamentLogoEl.style.display = 'none';
      }
    } else {
      tournamentRow.style.display = 'none';
    }
  }

  // Team names
  document.getElementById('homeName').textContent = s.homeName;
  document.getElementById('awayName').textContent = s.awayName;

  // Team colors
  const homeBar = document.getElementById('homeBar');
  const awayBar = document.getElementById('awayBar');
  homeBar.style.background = s.homeColor;
  homeBar.style.boxShadow = `0 0 2vmin ${s.homeColor}66`;
  awayBar.style.background = s.awayColor;
  awayBar.style.boxShadow = `0 0 2vmin ${s.awayColor}66`;

  document.documentElement.style.setProperty('--accent-home', s.homeColor);
  document.documentElement.style.setProperty('--accent-away', s.awayColor);
  document.documentElement.style.setProperty('--glow-home', s.homeColor + '66');
  document.documentElement.style.setProperty('--glow-away', s.awayColor + '66');

  // Quarter
  document.getElementById('quarter').textContent = s.quarter;

  // Possession
  const possHome = document.getElementById('possHome');
  const possAway = document.getElementById('possAway');
  possHome.classList.toggle('active', s.possession === 'home');
  possAway.classList.toggle('active', s.possession === 'away');

  // Scores
  const homeScoreEl = document.getElementById('homeScore');
  const awayScoreEl = document.getElementById('awayScore');

  if (prevHomeScore !== null && prevHomeScore !== s.homeScore) {
    const homeDiff = s.homeScore - prevHomeScore;
    if (homeDiff === 3) {
      showThreePointer(homeScoreEl, homeDiff);
    } else {
      homeScoreEl.classList.remove('score-pop');
      void homeScoreEl.offsetWidth;
      homeScoreEl.classList.add('score-pop');
      if (homeDiff > 0) showScoreDelta(homeScoreEl, homeDiff);
    }
  }
  if (prevAwayScore !== null && prevAwayScore !== s.awayScore) {
    const awayDiff = s.awayScore - prevAwayScore;
    if (awayDiff === 3) {
      showThreePointer(awayScoreEl, awayDiff);
    } else {
      awayScoreEl.classList.remove('score-pop');
      void awayScoreEl.offsetWidth;
      awayScoreEl.classList.add('score-pop');
      if (awayDiff > 0) showScoreDelta(awayScoreEl, awayDiff);
    }
  }

  homeScoreEl.textContent = s.homeScore;
  awayScoreEl.textContent = s.awayScore;
  prevHomeScore = s.homeScore;
  prevAwayScore = s.awayScore;

  // Timeouts
  renderTimeouts('homeTimeouts', s.maxTimeouts, s.homeTimeoutsUsed, 'used-home');
  renderTimeouts('awayTimeouts', s.maxTimeouts, s.awayTimeoutsUsed, 'used-away');


}

// ── Full-screen 3-pointer animation ──
function showThreePointer(scoreEl, delta) {
  const overlay = document.getElementById('threeOverlay');
  if (!overlay) {
    // Fallback: just do normal animation
    scoreEl.classList.remove('score-pop');
    void scoreEl.offsetWidth;
    scoreEl.classList.add('score-pop');
    showScoreDelta(scoreEl, delta);
    return;
  }

  // Trigger full-screen overlay
  overlay.classList.remove('active');
  void overlay.offsetWidth;
  overlay.classList.add('active');

  // After the full-screen animation, trigger the normal score pop + delta
  setTimeout(() => {
    scoreEl.classList.remove('score-pop');
    void scoreEl.offsetWidth;
    scoreEl.classList.add('score-pop');
    showScoreDelta(scoreEl, delta);
  }, 1200);

  // Clean up overlay after animation
  overlay.addEventListener('animationend', () => {
    overlay.classList.remove('active');
  }, { once: true });
}

// ── Score delta floating animation ──
function showScoreDelta(scoreEl, delta) {
  const floater = document.createElement('div');
  floater.className = 'sb-score-delta';
  floater.textContent = '+' + delta;
  // Append to score-row parent so textContent updates don't destroy it
  const row = scoreEl.closest('.sb-score-row');
  if (!row) return;
  // Position the floater centered above the score element
  const rowRect = row.getBoundingClientRect();
  const scoreRect = scoreEl.getBoundingClientRect();
  floater.style.left = (scoreRect.left - rowRect.left + scoreRect.width / 2) + 'px';
  row.appendChild(floater);
  // Remove after animation completes
  floater.addEventListener('animationend', () => floater.remove());
}

function renderTimeouts(containerId, max, used, usedClass) {
  const container = document.getElementById(containerId);
  const currentDots = container.children.length;
  if (currentDots !== max) {
    container.innerHTML = '';
    for (let i = 0; i < max; i++) {
      const dot = document.createElement('div');
      dot.className = 'sb-timeout-dot';
      container.appendChild(dot);
    }
  }
  const dots = container.children;
  for (let i = 0; i < dots.length; i++) {
    dots[i].classList.toggle(usedClass, i < used);
  }
}

// ── Poll for changes ──
setInterval(render, 500);
render();
