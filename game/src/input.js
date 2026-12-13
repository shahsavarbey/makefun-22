export function createInput(canvas) {
  let mouseX = 0;
  let mouseY = 0;
  let mouseDown = false;
  const clickQueue = [];
  const keydownQueue = [];
  const heldKeys = new Set();

  function scaleCoordinates(clientX, clientY) {
    try {
      if (canvas && typeof canvas.getBoundingClientRect === 'function') {
        const rect = canvas.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const scaleX = 1280 / rect.width;
          const scaleY = 720 / rect.height;
          return {
            x: (clientX - rect.left) * scaleX,
            y: (clientY - rect.top) * scaleY
          };
        }
      }
    } catch (e) {
      // Fallback
    }
    return { x: clientX, y: clientY };
  }

  try {
    if (canvas && typeof canvas.addEventListener === 'function') {
      canvas.addEventListener('mousemove', e => {
        const pos = scaleCoordinates(e.clientX, e.clientY);
        mouseX = pos.x;
        mouseY = pos.y;
      });

      canvas.addEventListener('mousedown', e => {
        const pos = scaleCoordinates(e.clientX, e.clientY);
        mouseX = pos.x;
        mouseY = pos.y;
        mouseDown = true;
        clickQueue.push({ x: mouseX, y: mouseY, up: false });
      });

      canvas.addEventListener('mouseup', e => {
        const pos = scaleCoordinates(e.clientX, e.clientY);
        mouseX = pos.x;
        mouseY = pos.y;
        mouseDown = false;
        clickQueue.push({ x: mouseX, y: mouseY, up: true });
      });
    }

    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('keydown', e => {
        if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          if (e.target === document.body || e.target === document.documentElement || e.target === canvas) {
            e.preventDefault();
          }
        }
        if (!heldKeys.has(e.key)) {
          keydownQueue.push(e.key);
        }
        heldKeys.add(e.key);
      });

      window.addEventListener('keyup', e => {
        heldKeys.delete(e.key);
      });
    }
  } catch (e) {
    // Guard against headless/no-window stubs
  }

  return {
    poll() {
      const clicks = [...clickQueue];
      const keys = [...keydownQueue];
      clickQueue.length = 0;
      keydownQueue.length = 0;

      return {
        clicks,
        keys,
        mouse: { x: mouseX, y: mouseY, down: mouseDown },
        heldKeys
      };
    }
  };
}
