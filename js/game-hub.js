import { stopGame } from './game.js';
import { stopCardGame } from './games/card.js';

export function initGameHub() {
  document.querySelectorAll('.game-card-btn[data-game]').forEach((btn) => {
    btn.addEventListener('click', () => launchGame(btn.dataset.game));
  });

  document.getElementById('plate-back-btn')?.addEventListener('click', goToHub);
  document.getElementById('card-back-btn')?.addEventListener('click', goToHub);
}

export function showHub() {
  document.getElementById('game-hub').hidden = false;
  document.getElementById('plate-game').hidden = true;
  document.getElementById('card-game').hidden = true;
}

function launchGame(gameType) {
  document.getElementById('game-hub').hidden = true;
  document.getElementById('plate-game').hidden = gameType !== 'plate';
  document.getElementById('card-game').hidden = gameType !== 'card';
}

function goToHub() {
  stopGame();
  stopCardGame();
  showHub();
}
