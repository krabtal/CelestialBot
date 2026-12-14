let queue = [];
let timerId = null;
let pendingTimers = new Set();
let isPressed = false;
let isRunning = false;
const modes = ['idle', 'cb', 'cof', 'BH', 'bee'];
let modeIdx = 0;
let activeMode = modes[modeIdx];
let petAct = true;
let srCofIndex = 11;
let beeIdx = 3;
window.buyCof = false;


function scheduleTask(task) {
  if (!isRunning || !task.delay || task.delay <= 0) return;
  const id = setTimeout(() => {
    pendingTimers.delete(id);
    if (isRunning) queue.push(task);
  }, task.delay * 1000);
  pendingTimers.add(id);
}

function stopAll() {
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }
  pendingTimers.forEach(clearTimeout);
  pendingTimers.clear();
  if (isPressed) {
    sendKey('keyup', 'd', 'KeyD', 68);
    isPressed = false;
  }
  isRunning = false;
  queue = [];
  if (activeMode === '') activeMode = modes[modeIdx];
  if (window.updateUI) window.updateUI();
}

function startEngine() {
  stopAll();
  isRunning = true;
  queue = [];

  if (activeMode === 'BH') {
    const chars = Object.values(player?.bh?.characters || {});
    chars.forEach((c, idx) => {
      if (c && c.id !== 'none') {
        for (let s = 0; s <= 3; s++) {
          const skillId = `clickable-bh-C${idx}-Skill-${s}`;
          queue.push({ fn: () => document.getElementById(skillId)?.click(), delay: 0.01 });
        }
      }
    });

    timerId = setInterval(() => {
      document.querySelectorAll('.goldenCookie').forEach(c => c.click());
      if (document.getElementById('clickable-bh-Give-Up')) {
        if (player.bh.respawnTimer <= 0 && queue.length > 0) {
          const t = queue.shift();
          t.fn();
          scheduleTask(t);
        }
      } else {
        document.getElementById('clickable-stagnantSynestia-enter')?.click();
      }
    }, 50);

    if (window.updateUI) window.updateUI();
    return;
  }

  if (petAct) queue.push(...PetActions);

  if (activeMode === 'cb') {
    queue.push(...loopActions);
  } else if (activeMode === 'cof') {
    srCofIndex = 11;
    queue.push({
      fn: () => {
        const c = srCofIndex;
        srCofIndex = (srCofIndex >= 17) ? 11 : srCofIndex + 1;
        clickClickable('co', 1000);
        if (window.buyCof) {
          queue.push(
            { fn: () => clickClickable('cof', c), delay: 0 },
            { fn: () => clickAt(760, 750), delay: 0 },
            { fn: () => clickAt(1020, 750), delay: 0 },
            { fn: () => clickAt(1265, 750), delay: 0 }
          );
        }
      },
      delay: 1
    });
  } else if (activeMode === 'bee') {
    beeIdx = 3;
    queue.push({
      fn: () => {
        const el = document.getElementById(`clickable-bpl-1${beeIdx}`);
        if (el && !el.classList.contains('locked')) {
          el.click();
          beeIdx = (beeIdx === 1) ? 3 : beeIdx - 1;
        }
      },
      delay: 0.01
    });
  }

  timerId = setInterval(() => {
    document.querySelectorAll('.goldenCookie').forEach(c => c.click());
    if (queue.length > 0) {
      const t = queue.shift();
      t.fn();
      scheduleTask(t);
    }
  }, 100);

  if (window.updateUI) window.updateUI();
}

document.addEventListener('keydown', e => {
  if (e.key === 'F3') {
    e.preventDefault();
    const wasD = (activeMode === '');
    stopAll();
    if (!wasD) {
      activeMode = '';
      isRunning = true;
      timerId = setInterval(() => {
        sendKey(isPressed ? 'keyup' : 'keydown', 'd', 'KeyD', 68);
        isPressed = !isPressed;
      }, 100);
      if (window.updateUI) window.updateUI();
    }
  } else if (e.key === 'F2') {
    e.preventDefault();
    isRunning ? stopAll() : startEngine();
  }
});