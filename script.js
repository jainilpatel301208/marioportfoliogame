// ============================================================
//   SUPER DEV WORLD - script.js
//   Beginner Friendly Version
//
//   JavaScript makes things WORK and MOVE.
//   Each section below controls one part of the game.
// ============================================================


// ============================================================
// STEP 1 - GET ALL THE HTML ELEMENTS WE NEED
// document.getElementById() finds an element by its id
// ============================================================

var startScreen   = document.getElementById('startScreen');
var gameWorld     = document.getElementById('gameWorld');
var player        = document.getElementById('player');
var uiBar         = document.getElementById('uiBar');
var coinCount     = document.getElementById('coinCount');
var gameOverScreen = document.getElementById('gameOverScreen');
var missionPopup  = document.getElementById('missionPopup');
var contactForm   = document.getElementById('contactForm');
var retryButton   = document.getElementById('retryButton');
var finishLine    = document.getElementById('finishLine');
var winScreen     = document.getElementById('winScreen');
var finalScore    = document.getElementById('finalScore');
var playAgainBtn  = document.getElementById('playAgainButton');
var closePopupBtn = document.getElementById('closePopup');
var startButton   = document.getElementById('startButton');

// Get all coins (returns a list)
var allCoins = document.querySelectorAll('.coin');

// Get all enemies (returns a list)
var allEnemies = document.querySelectorAll('.enemy');


// ============================================================
// STEP 2 - GAME VARIABLES
// These store information about the current game state
// ============================================================

var playerX = 120;       // player's horizontal position (left/right)
var playerY = 0;         // player's vertical position (0 = on ground)
var speedY  = 0;         // how fast the player is moving up or down
var onGround = true;     // is the player standing on the ground?

var cameraX = 0;         // how far the camera has scrolled
var coinsGot = 0;        // how many coins collected so far
var totalCoins = 5;      // total coins in the game

var gameRunning = false; // is the game currently running?
var gameOver    = false; // has the player died?

// Physics numbers
var GRAVITY    = 0.55;   // how strong gravity pulls the player down
var JUMP_POWER = 14;     // how high the player jumps
var MOVE_SPEED = 5;      // how fast the player moves left/right

// World size
var WORLD_WIDTH  = 9000; // total width of the game world
var SCREEN_WIDTH = window.innerWidth; // width of the browser window


// ============================================================
// STEP 3 - KEYBOARD INPUT
// We track which keys are being held down
// ============================================================

// This object stores true/false for each key
var keysDown = {};

// When a key is pressed, set it to true
document.addEventListener('keydown', function(event) {
  keysDown[event.code] = true;
});

// When a key is released, set it to false
document.addEventListener('keyup', function(event) {
  keysDown[event.code] = false;
});


// ============================================================
// STEP 4 - START THE GAME
// Called when the START GAME button is clicked
// ============================================================

function startGame() {

  // Hide the start screen
  startScreen.style.display = 'none';

  // Show the game world
  gameWorld.style.display = 'block';

  // Show the UI bar
  uiBar.classList.add('visible');

  // Mark the game as running
  gameRunning = true;
  gameOver    = false;

  // Reset everything
  playerX  = 120;
  playerY  = 0;
  speedY   = 0;
  onGround = true;
  coinsGot = 0;
  cameraX  = 0;

  coinCount.textContent = 'COINS: 0';

  // Start the game loop
  requestAnimationFrame(gameLoop);
}

// Connect the button to the function
startButton.addEventListener('click', startGame);


// ============================================================
// STEP 5 - THE GAME LOOP
// This runs ~60 times per second and updates everything
// ============================================================

function gameLoop() {

  // If the game is not running, stop here
  if (!gameRunning) return;

  // --- MOVE LEFT ---
  if (keysDown['ArrowLeft'] || keysDown['KeyA']) {
    playerX = playerX - MOVE_SPEED;    // move left
    player.style.transform = 'scaleX(-1)'; // flip player to face left

    // Don't go past the left edge
    if (playerX < 10) {
      playerX = 10;
    }

    // Add walking animation to legs
    if (onGround) {
      document.getElementById('leftLeg').style.animation  = 'legSwingLeft  0.25s steps(2) infinite';
      document.getElementById('rightLeg').style.animation = 'legSwingRight 0.25s steps(2) infinite';
    }
  }

  // --- MOVE RIGHT ---
  else if (keysDown['ArrowRight'] || keysDown['KeyD']) {
    playerX = playerX + MOVE_SPEED;    // move right
    player.style.transform = 'scaleX(1)'; // face right

    // Don't go past the right edge
    if (playerX > WORLD_WIDTH - 60) {
      playerX = WORLD_WIDTH - 60;
    }

    // Add walking animation to legs
    if (onGround) {
      document.getElementById('leftLeg').style.animation  = 'legSwingLeft  0.25s steps(2) infinite';
      document.getElementById('rightLeg').style.animation = 'legSwingRight 0.25s steps(2) infinite';
    }
  }

  // --- NOT MOVING ---
  else {
    // Stop leg animation when standing still
    document.getElementById('leftLeg').style.animation  = 'none';
    document.getElementById('rightLeg').style.animation = 'none';
  }

  // --- JUMP ---
  // Space bar or Up arrow jumps
  if ((keysDown['Space'] || keysDown['ArrowUp'] || keysDown['KeyW']) && onGround) {
    speedY   = JUMP_POWER; // shoot up fast
    onGround = false;      // player is now in the air
  }

  // --- GRAVITY ---
  // Always pull the player down (unless on ground)
  if (!onGround) {
    speedY  = speedY - GRAVITY; // slow down going up, speed up going down
    playerY = playerY + speedY; // move player vertically
  }

  // --- GROUND CHECK ---
  // If player falls to ground level, stop them
  if (playerY <= 0) {
    playerY  = 0;
    speedY   = 0;
    onGround = true;
  }

  // --- UPDATE PLAYER POSITION ON SCREEN ---
  player.style.left   = playerX + 'px';
  player.style.bottom = (120 + playerY) + 'px';

  // --- MOVE CAMERA ---
  // Camera follows the player, keeping them 30% from the left
  var targetCamera = playerX - (SCREEN_WIDTH * 0.30);

  // Keep camera within the world
  if (targetCamera < 0)                         targetCamera = 0;
  if (targetCamera > WORLD_WIDTH - SCREEN_WIDTH) targetCamera = WORLD_WIDTH - SCREEN_WIDTH;

  cameraX = targetCamera;
  gameWorld.style.transform = 'translateX(-' + cameraX + 'px)';

  // --- CHECK COIN COLLECTION ---
  checkCoins();

  // --- CHECK ENEMY COLLISION ---
  checkEnemies();

  // --- CHECK FINISH LINE ---
  checkFinishLine();

  // --- REPEAT NEXT FRAME ---
  requestAnimationFrame(gameLoop);
}


// ============================================================
// STEP 6 - COIN COLLECTION
// Check if player is touching any coin
// ============================================================

function checkCoins() {

  // Loop through every coin
  allCoins.forEach(function(coin) {

    // Skip coins that are already collected
    if (coin.dataset.collected === 'true') return;

    // Check if player is touching this coin
    if (isTouching(player, coin)) {

      // Mark as collected
      coin.dataset.collected = 'true';

      // Hide the coin
      coin.style.display = 'none';

      // Add 1 to score
      coinsGot = coinsGot + 1;
      coinCount.textContent = 'COINS: ' + coinsGot;

      // Coins just update the score now

    }
  });
}


// ============================================================
// STEP 7 - ENEMY COLLISION
// Check if player touches an enemy
// ============================================================

function checkEnemies() {

  // Loop through every enemy
  allEnemies.forEach(function(enemy) {

    // Check if player is touching this enemy
    if (isTouching(player, enemy)) {
      triggerGameOver();
    }
  });
}


// ============================================================
// STEP 8 - COLLISION DETECTION HELPER
// Returns true if two elements are overlapping
// ============================================================

function isTouching(elementA, elementB) {

  // getBoundingClientRect() gives us the position and size
  var a = elementA.getBoundingClientRect();
  var b = elementB.getBoundingClientRect();

  // Check if they overlap in both X and Y directions
  var touchingX = a.right > b.left && a.left < b.right;
  var touchingY = a.bottom > b.top && a.top < b.bottom;

  return touchingX && touchingY;
}


// ============================================================
// STEP 9 - GAME OVER
// Called when player hits an enemy
// ============================================================

function triggerGameOver() {

  // Only trigger once
  if (gameOver) return;

  gameOver    = true;
  gameRunning = false;

  // Show the game over screen
  gameOverScreen.classList.add('visible');
}

// Retry button reloads the page to restart
retryButton.addEventListener('click', function() {
  location.reload();
});


// ============================================================
// STEP 10 - MISSION COMPLETE
// Called when all coins are collected
// ============================================================

function triggerMissionComplete() {
  gameRunning = false;

  // Wait a moment then show the popup
  setTimeout(function() {
    missionPopup.classList.add('visible');
  }, 600);
}

// Close button hides the popup and lets player keep going
closePopupBtn.addEventListener('click', function() {
  missionPopup.classList.remove('visible');
  gameRunning = true;
  requestAnimationFrame(gameLoop);
});


// ============================================================
// STEP 11 - CONTACT FORM
// Handle form submission
// ============================================================

contactForm.addEventListener('submit', function(event) {

  // Prevent page from reloading on submit
  event.preventDefault();

  // Change button text to show success
  var sendBtn = document.getElementById('sendButton');
  sendBtn.textContent = 'SENT!';
  sendBtn.disabled = true;

  // After 2 seconds, close popup and resume game
  setTimeout(function() {
    missionPopup.classList.remove('visible');
    sendBtn.textContent = 'SEND MESSAGE';
    sendBtn.disabled = false;
    gameRunning = true;
    requestAnimationFrame(gameLoop);
  }, 2000);
});


// ============================================================
// STEP 12 - MOBILE TOUCH CONTROLS
// Add on-screen buttons for phones and tablets
// ============================================================

// Check if it's a touch device
var isTouchDevice = 'ontouchstart' in window;

if (isTouchDevice) {

  // Create a container for the buttons
  var controls = document.createElement('div');
  controls.style.cssText = [
    'position: fixed',
    'bottom: 20px',
    'left: 0',
    'right: 0',
    'display: flex',
    'justify-content: space-between',
    'padding: 0 20px',
    'z-index: 999'
  ].join(';');

  // Button HTML
  controls.innerHTML = [
    '<div style="display:flex; gap:10px;">',
      '<button id="btnLeft"  style="' + mobileButtonStyle() + '">LEFT</button>',
      '<button id="btnRight" style="' + mobileButtonStyle() + '">RIGHT</button>',
    '</div>',
    '<button id="btnJump" style="' + mobileButtonStyle() + '">JUMP</button>'
  ].join('');

  document.body.appendChild(controls);

  // Left button - hold to move left
  document.getElementById('btnLeft').addEventListener('touchstart',  function(e) { e.preventDefault(); keysDown['ArrowLeft']  = true;  }, { passive: false });
  document.getElementById('btnLeft').addEventListener('touchend',    function(e) { e.preventDefault(); keysDown['ArrowLeft']  = false; }, { passive: false });

  // Right button - hold to move right
  document.getElementById('btnRight').addEventListener('touchstart', function(e) { e.preventDefault(); keysDown['ArrowRight'] = true;  }, { passive: false });
  document.getElementById('btnRight').addEventListener('touchend',   function(e) { e.preventDefault(); keysDown['ArrowRight'] = false; }, { passive: false });

  // Jump button - tap to jump
  document.getElementById('btnJump').addEventListener('touchstart',  function(e) { e.preventDefault(); keysDown['Space']      = true;  }, { passive: false });
  document.getElementById('btnJump').addEventListener('touchend',    function(e) { e.preventDefault(); keysDown['Space']      = false; }, { passive: false });
}

// Helper: returns the CSS style string for mobile buttons
function mobileButtonStyle() {
  return [
    'font-family: Press Start 2P, cursive',
    'font-size: 0.55rem',
    'background: rgba(0,0,0,0.7)',
    'color: #00ffe7',
    'border: 2px solid #00ffe7',
    'padding: 14px 18px',
    'cursor: pointer',
    'touch-action: none',
    'user-select: none'
  ].join(';');
}


// ============================================================
// FINISH LINE CHECK
// Called every frame - did player reach the finish pole?
// ============================================================

function checkFinishLine() {

  // Only check if finish line exists and game is running
  if (!finishLine) return;

  // Check if player is touching the finish line
  if (isTouching(player, finishLine)) {
    triggerWin();
  }
}


// ============================================================
// WIN - Player reached the finish line
// ============================================================

var alreadyWon = false; // make sure we only trigger once

function triggerWin() {

  // Only trigger once
  if (alreadyWon) return;
  alreadyWon  = true;
  gameRunning = false;

  // Show the MISSION COMPLETE popup (contact form)
  setTimeout(function() {
    missionPopup.classList.add('visible');
  }, 400);
}

// Play Again button - reload the page
playAgainBtn.addEventListener('click', function() {
  location.reload();
});
