// ========================================
// EASY MODIFICATION SECTION - TEAMS
// To update team logos: Replace the URLs below
// To change team names: Edit the 'name' property
// ========================================
const teams = [
  {
    name: "TFC MASTERS",
    logo: null, // Logo is missing, will use placeholder
  },
  {
    name: "INVITATION XI",
    logo: null, // Logo is missing, will use placeholder
  },
  {
    name: "SOSHA MASTERS",
    logo: null, // Logo is missing, will use placeholder
  },
  {
    name: "SELE SELE.MAS",
    logo: null, // Logo is missing, will use placeholder
  },
  {
    name: "KGOSITLILE FC",
    logo: "assets/img/kgositlile_fc.png",
  },
  {
    name: "JUNIOR KINGS",
    logo: "assets/img/junior_kings.png",
  },
  {
    name: "WINCHESTER",
    logo: "assets/img/winchester.png",
  },
  {
    name: "T.BRIGHTON",
    logo: "assets/img/t_brighton.png",
  },
];

// ========================================
// EASY MODIFICATION SECTION - MATCHES & ODDS
// To change odds: Edit the numbers in 'odds' object
// Format: { home: 2.50, draw: 3.20, away: 2.10 }
// ========================================
const matches = [
  {
    home: teams[0],
    away: teams[1],
    odds: { home: 2.5, draw: 3.2, away: 2.1 },
  },
  {
    home: teams[2],
    away: teams[3],
    odds: { home: 1.5, draw: 4.0, away: 6.5 },
  },
  {
    home: teams[4],
    away: teams[5],
    odds: { home: 2.8, draw: 3.1, away: 2.4 },
  },
  {
    home: teams[6],
    away: teams[7],
    odds: { home: 3.0, draw: 3.0, away: 2.3 },
  },
];

// ========================================
// STATE MANAGEMENT
// ========================================
let betSlip = [];
let selectedButtons = new Set();

// ========================================
// HELPER FUNCTIONS
// ========================================

/**
 * Simple hash function to generate a unique HSL color based on a string.
 * @param {string} str - The input string (team name).
 * @returns {string} - A CSS HSL color string.
 */
function stringToHslColor(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }

    // Use a fixed saturation and lightness for a premium look
    const h = hash % 360;
    const s = 60; // 60% saturation
    const l = 40; // 40% lightness
    return `hsl(${h}, ${s}%, ${l}%)`;
}

/**
 * Generates the HTML for the team logo or a premium placeholder.
 * @param {object} team - The team object.
 * @returns {string} - The HTML string for the logo or placeholder.
 */
function getTeamLogoHtml(team) {
    if (team.logo) {
        return `<img src="${team.logo}" alt="${team.name}" class="team-logo">`;
    }

    // Generate initials
    const initials = team.name
        .split(/\s|\./) // Split by space or dot
        .filter(word => word.length > 0)
        .map(word => word[0])
        .join('')
        .toUpperCase()
        .slice(0, 2); // Take max 2 initials

    // Generate dynamic gradient color
    const color = stringToHslColor(team.name);

    return `
        <div class="team-logo team-placeholder" style="--placeholder-color: ${color};">
            ${initials}
        </div>
    `;
}

// ========================================
// RENDER MATCHES
// ========================================
function renderMatches() {
  const container = document.getElementById("matches-container");
  container.innerHTML = "";

  matches.forEach((match, matchIndex) => {
    const matchCard = document.createElement("div");
    matchCard.className = "match-card";
    matchCard.innerHTML = `
                    <div class="match-teams">
                        <div class="team">
                            ${getTeamLogoHtml(match.home)}
                            <div class="team-name">${match.home.name}</div>
                        </div>
                        <div class="vs">VS</div>
                        <div class="team">
                            ${getTeamLogoHtml(match.away)}
                            <div class="team-name">${match.away.name}</div>
                        </div>
                    </div>
                    <div class="odds-container">
                        <div class="odds-button" data-match="${matchIndex}" data-selection="home" data-odds="${
      match.odds.home
    }">
                            <div class="odds-label">Home</div>
                            <div class="odds-value">${match.odds.home.toFixed(
                              2
                            )}</div>
                        </div>
                        <div class="odds-button" data-match="${matchIndex}" data-selection="draw" data-odds="${
      match.odds.draw
    }">
                            <div class="odds-label">Draw</div>
                            <div class="odds-value">${match.odds.draw.toFixed(
                              2
                            )}</div>
                        </div>
                        <div class="odds-button" data-match="${matchIndex}" data-selection="away" data-odds="${
      match.odds.away
    }">
                            <div class="odds-label">Away</div>
                            <div class="odds-value">${match.odds.away.toFixed(
                              2
                            )}</div>
                        </div>
                    </div>
                `;
    container.appendChild(matchCard);
  });

  // Add click listeners to odds buttons
  document.querySelectorAll(".odds-button").forEach((button) => {
    button.addEventListener("click", function () {
      const matchIndex = parseInt(this.dataset.match);
      const selection = this.dataset.selection;
      const odds = parseFloat(this.dataset.odds);
      addToBetSlip(matchIndex, selection, odds, this);
    });
  });
}

// ========================================
// ADD SELECTION TO BET SLIP
// ========================================
function addToBetSlip(matchIndex, selection, odds, buttonElement) {
  const match = matches[matchIndex];

  // Check if this match already has a selection
  const existingIndex = betSlip.findIndex(
    (bet) => bet.matchIndex === matchIndex
  );

  if (existingIndex !== -1) {
    // Remove old selection styling
    const oldButtonId = `${matchIndex}-${betSlip[existingIndex].selection}`;
    selectedButtons.delete(oldButtonId);

    // Remove existing selection
    betSlip.splice(existingIndex, 1);
  }

  // Get selection text
  let selectionText = "";
  if (selection === "home") {
    selectionText = `${match.home.name} to win`;
  } else if (selection === "draw") {
    selectionText = "Draw";
  } else {
    selectionText = `${match.away.name} to win`;
  }

  // Add new selection
  betSlip.push({
    matchIndex,
    selection,
    odds,
    homeTeam: match.home.name,
    awayTeam: match.away.name,
    selectionText,
  });

  // Track selected button
  const buttonId = `${matchIndex}-${selection}`;
  selectedButtons.add(buttonId);

  // Update button styling
  updateButtonStyling();

  // Update bet slip UI
  updateBetSlip();
}

// ========================================
// UPDATE BUTTON STYLING
// ========================================
function updateButtonStyling() {
  document.querySelectorAll(".odds-button").forEach((button) => {
    const matchIndex = button.dataset.match;
    const selection = button.dataset.selection;
    const buttonId = `${matchIndex}-${selection}`;

    if (selectedButtons.has(buttonId)) {
      button.classList.add("selected");
    } else {
      button.classList.remove("selected");
    }
  });
}

// ========================================
// UPDATE BET SLIP DISPLAY
// ========================================
function updateBetSlip() {
  const selectionsContainer = document.getElementById("betslip-selections");
  const controlsContainer = document.getElementById("betslip-controls");

  if (betSlip.length === 0) {
    selectionsContainer.innerHTML =
      '<div class="betslip-empty">Select odds to add bets</div>';
    controlsContainer.style.display = "none";
    return;
  }

  // Show selections
  selectionsContainer.innerHTML = "";
  betSlip.forEach((bet, index) => {
    const selectionDiv = document.createElement("div");
    selectionDiv.className = "selection-item";
    selectionDiv.innerHTML = `
                    <div class="selection-info">
                        ${bet.selectionText}<br>
                        <small>${bet.homeTeam} vs ${bet.awayTeam}</small>
                    </div>
                    <div class="selection-odds">${bet.odds.toFixed(2)}</div>
                    <button class="remove-btn" data-index="${index}">×</button>
                `;
    selectionsContainer.appendChild(selectionDiv);
  });

  // Show controls
  controlsContainer.style.display = "block";

  // Calculate return
  calculateReturn();
}

// ========================================
// REMOVE SELECTION
// ========================================
function removeSelection(index) {
  const bet = betSlip[index];
  const buttonId = `${bet.matchIndex}-${bet.selection}`;
  selectedButtons.delete(buttonId);

  betSlip.splice(index, 1);
  updateButtonStyling();
  updateBetSlip();
}

// ========================================
// CALCULATE POTENTIAL RETURN
// ========================================
function calculateReturn() {
  const stakeInput = document.getElementById("stake-input");
  const stake = parseFloat(stakeInput.value) || 0;

  if (betSlip.length === 0 || stake === 0) {
    document.getElementById("potential-return").textContent = "R0.00";
    return;
  }

  // Calculate total odds (multiply all odds together)
  let totalOdds = 1;
  betSlip.forEach((bet) => {
    totalOdds *= bet.odds;
  });

  // Calculate potential return
  const potentialReturn = stake * totalOdds;
  document.getElementById("potential-return").textContent =
    "R" + potentialReturn.toFixed(2);
}

// ========================================
// PLACE BET
// ========================================
function placeBet() {
  const stakeInput = document.getElementById("stake-input");
  const stake = parseFloat(stakeInput.value);

  // Validation
  if (!stake || stake < 5) {
    alert("Minimum stake is R5");
    return;
  }

  if (betSlip.length === 0) {
    alert("Please add at least one selection");
    return;
  }

  // Calculate details
  let totalOdds = 1;
  betSlip.forEach((bet) => {
    totalOdds *= bet.odds;
  });
  const potentialReturn = stake * totalOdds;

  // Show success message
  const successDetails = document.getElementById("success-details");
  successDetails.innerHTML = `
                ${betSlip.length} selection${betSlip.length > 1 ? "s" : ""} • 
                Stake: R${stake.toFixed(2)} • 
                Potential Return: R${potentialReturn.toFixed(2)}
            `;

  document.getElementById("overlay").classList.add("show");
  document.getElementById("success-message").classList.add("show");

  // Clear bet slip after 2 seconds
  setTimeout(() => {
    document.getElementById("overlay").classList.remove("show");
    document.getElementById("success-message").classList.remove("show");

    // Clear everything
    betSlip = [];
    selectedButtons.clear();
    stakeInput.value = "";
    updateButtonStyling();
    updateBetSlip();
  }, 2000);
}

// ========================================
// EVENT LISTENERS
// ========================================
document
  .getElementById("stake-input")
  .addEventListener("input", calculateReturn);
document.getElementById("place-bet-btn").addEventListener("click", placeBet);

// Close success message on overlay click
document.getElementById("overlay").addEventListener("click", function () {
  this.classList.remove("show");
  document.getElementById("success-message").classList.remove("show");
});

// ========================================
// BET SLIP TOGGLE (MOBILE)
// ========================================
document
  .querySelector(".betslip-toggle")
  .addEventListener("click", function () {
    document.querySelector(".betslip-panel").classList.toggle("expanded");
  });

// ========================================
// EVENT DELEGATION FOR REMOVE BUTTONS
// ========================================
document.getElementById("betslip-selections").addEventListener("click", function (e) {
  if (e.target.classList.contains("remove-btn")) {
    const index = parseInt(e.target.dataset.index);
    removeSelection(index);
  }
});

// ========================================
// INITIALIZE APP
// ========================================
renderMatches();
