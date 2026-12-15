// Mouse and keyboard input, mapped into scene coordinates.
//
// Both panels accept clicks; the handler converts a canvas point into the
// shared 596x372 scene space of whichever panel was hit, so marking works the
// same on the left picture and the right. The keyboard cursor lives in one
// panel at a time (Tab swaps sides), arrow keys move it, Enter marks. Holding
// Shift raises the magnifier lens; the Lens button toggles it for players who
// would rather not hold a key.

import { PANEL_WIDTH, PANEL_HEIGHT } from './scenes.js';
import { PANEL_LEFT, PANEL_RIGHT, buttonAtPoint, sceneTabAtPoint } from './hud.js';

export function createInputState() {
  return {
    mouse: { x: -100, y: -100, inside: false },
    lensHeld: false,
    lensToggled: false,
    cursor: { panel: 'left', x: PANEL_WIDTH / 2, y: PANEL_HEIGHT / 2, visible: false },
  };
}

export function panelAtPoint(x, y) {
  for (const [name, origin] of [['left', PANEL_LEFT], ['right', PANEL_RIGHT]]) {
    if (x >= origin.x && x < origin.x + PANEL_WIDTH && y >= origin.y && y < origin.y + PANEL_HEIGHT) {
      return { panel: name, sceneX: x - origin.x, sceneY: y - origin.y };
    }
  }
  return null;
}

export function lensIsOn(input) {
  return input.lensHeld || input.lensToggled;
}

export function attachInput(canvas, input, actions) {
  const toCanvasPoint = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  canvas.addEventListener('pointermove', (event) => {
    const point = toCanvasPoint(event);
    input.mouse.x = point.x;
    input.mouse.y = point.y;
    input.mouse.inside = true;
  });
  canvas.addEventListener('pointerleave', () => {
    input.mouse.inside = false;
  });
  canvas.addEventListener('pointerdown', (event) => {
    canvas.focus();
    actions.unlockAudio();
    const point = toCanvasPoint(event);
    const button = buttonAtPoint(point.x, point.y);
    if (button) {
      actions.pressButton(button.id);
      return;
    }
    const tab = sceneTabAtPoint(point.x, point.y);
    if (tab >= 0) {
      actions.chooseScene(tab);
      return;
    }
    const hit = panelAtPoint(point.x, point.y);
    if (hit) {
      input.cursor.panel = hit.panel;
      input.cursor.x = hit.sceneX;
      input.cursor.y = hit.sceneY;
      actions.mark(hit.sceneX, hit.sceneY);
    } else {
      actions.tapOutsidePanels(point.x, point.y);
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Shift') input.lensHeld = true;
    const step = event.shiftKey && event.key.startsWith('Arrow') ? 26 : 14;
    switch (event.key) {
      case 'ArrowLeft': input.cursor.x = Math.max(8, input.cursor.x - step); break;
      case 'ArrowRight': input.cursor.x = Math.min(PANEL_WIDTH - 8, input.cursor.x + step); break;
      case 'ArrowUp': input.cursor.y = Math.max(8, input.cursor.y - step); break;
      case 'ArrowDown': input.cursor.y = Math.min(PANEL_HEIGHT - 8, input.cursor.y + step); break;
      case 'Tab':
        input.cursor.panel = input.cursor.panel === 'left' ? 'right' : 'left';
        event.preventDefault();
        break;
      case 'Enter':
      case ' ':
        actions.unlockAudio();
        actions.mark(input.cursor.x, input.cursor.y);
        event.preventDefault();
        break;
      case 'h': case 'H': actions.pressButton('hint'); break;
      case 'p': case 'P': actions.pressButton('pause'); break;
      case 'l': case 'L': actions.pressButton('lens'); break;
      case 'm': case 'M': actions.toggleSound(); break;
      case 'r': case 'R': actions.restartScene(); break;
      case '1': case '2': case '3': case '4': actions.chooseScene(Number(event.key) - 1); break;
      case 'Escape': actions.pressButton('pause'); break;
      default: return;
    }
    if (event.key.startsWith('Arrow')) {
      input.cursor.visible = true;
      event.preventDefault();
    }
  });
  window.addEventListener('keyup', (event) => {
    if (event.key === 'Shift') input.lensHeld = false;
  });
}
