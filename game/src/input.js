// Keyboard + mouse input, one job: turn raw DOM events into a single
// intent object the turkey reads each frame. No game logic lives here.

export function createInput(canvas) {
  const keys = new Set();
  const state = {
    up: false,
    down: false,
    left: false,
    right: false,
    dash: false,
    hide: false,
    // Mouse: click-to-move target in canvas coordinates, or null.
    target: null,
    targetActive: false,
    // Edge-triggered actions, consumed by the game loop each frame.
    pressedStart: false,
    pressedRestart: false,
    pressedMute: false,
    pressedPause: false,
  };

  // Lowercase everything: 'Enter', 'ArrowUp', 'Shift' and 'w' must all
  // compare equal to the lowercase names the game checks for.
  function key(e) {
    return e.key.toLowerCase();
  }

  function refresh() {
    state.up = keys.has('w') || keys.has('arrowup');
    state.down = keys.has('s') || keys.has('arrowdown');
    state.left = keys.has('a') || keys.has('arrowleft');
    state.right = keys.has('d') || keys.has('arrowright');
    state.dash = keys.has('shift') || keys.has(' ');
    state.hide = keys.has('h');
  }

  window.addEventListener('keydown', (e) => {
    const k = key(e);
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
      e.preventDefault();
    }
    if (e.repeat) return;
    keys.add(k);
    if (k === 'enter' || k === ' ') state.pressedStart = true;
    if (k === 'r') state.pressedRestart = true;
    if (k === 'm') state.pressedMute = true;
    if (k === 'p' || k === 'escape') state.pressedPause = true;
    refresh();
  });

  window.addEventListener('keyup', (e) => {
    keys.delete(key(e));
    refresh();
  });

  window.addEventListener('blur', () => {
    keys.clear();
    refresh();
  });

  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    state.target = { x, y };
    state.targetActive = true;
    state.pressedStart = true; // a click also starts / restarts
  });

  canvas.addEventListener('pointerup', () => {
    state.targetActive = false;
  });

  // Called once per frame after the game has read the edge triggers.
  state.consumeEdges = () => {
    const edges = {
      start: state.pressedStart,
      restart: state.pressedRestart,
      mute: state.pressedMute,
      pause: state.pressedPause,
    };
    state.pressedStart = false;
    state.pressedRestart = false;
    state.pressedMute = false;
    state.pressedPause = false;
    return edges;
  };

  return state;
}
