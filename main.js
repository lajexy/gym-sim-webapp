
const tg = window.Telegram?.WebApp;
tg?.expand();

const START_ENERGY = 10;
const RECOVER_MS = 60_000; // 1 минута на 1 энергию (демо)
const elStrength = document.getElementById('strength');
const elEnergy = document.getElementById('energy');
const btnTrain = document.getElementById('trainBtn');
const btnRest  = document.getElementById('restBtn');

// простейшее локальное «хранилище»
function loadState() {
  const raw = localStorage.getItem('gym_state');
  if (!raw) return { strength: 0, energy: START_ENERGY, last: Date.now() };
  try { return JSON.parse(raw); } catch { return { strength: 0, energy: START_ENERGY, last: Date.now() }; }
}
function saveState(s) {
  localStorage.setItem('gym_state', JSON.stringify(s));
}
let state = loadState();

function recover() {
  const now = Date.now();
  const elapsed = now - state.last;
  const recovered = Math.floor(elapsed / RECOVER_MS);
  if (recovered > 0) {
    state.energy = Math.min(START_ENERGY, state.energy + recovered);
    state.last += recovered * RECOVER_MS;
    saveState(state);
  }
}

function render() {
  recover();
  elStrength.textContent = state.strength;
  elEnergy.textContent   = state.energy;
}

btnTrain.addEventListener('click', () => {
  recover();
  if (state.energy <= 0) {
    tg?.showPopup?.({ title: 'Энергия на нуле', message: 'Подожди немного или нажми «Восстановиться»' });
    return;
  }
  state.energy -= 1;
  state.strength += 1;
  saveState(state);
  render();
});

btnRest.addEventListener('click', () => {
  // просто смещаем таймер на минуту вперёд (демо-читерство)
  state.last -= RECOVER_MS;
  saveState(state);
  render();
});

render();
