let queue = [];
let timerId = null;
let pendingTimers = new Set();
let isPressed = false;
let isRunning = false;
const modes = ['idle', 'cof', 'BH'];
let modeIdx = 0;
let activeMode = modes[modeIdx];
let petAct = true;
let cfAct = false;
let cbAct = false;
let beeAct = false;
let anTimerId = null;
let srCofIndex = 11;
window.buyCof = false;
let customClickables = [];
let customBuyables = [];
const SETTINGS_KEY = 'celestial_bot_settings';

function saveSettings() {
  try {
    const modeToSave = modes.includes(activeMode) ? activeMode : modes[modeIdx];
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({
      isRunning: isRunning && activeMode !== '',
      activeMode: modeToSave,
      petAct,
      cfAct,
      cbAct,
      beeAct,
      anActive: anTimerId !== null,
      customClickables,
      customBuyables
    }));
  } catch (e) {}
}

function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (!saved || typeof saved !== 'object') return;

    if (typeof saved.activeMode === 'string' && modes.includes(saved.activeMode)) {
      activeMode = saved.activeMode;
      modeIdx = modes.indexOf(activeMode);
    }
    if (typeof saved.petAct === 'boolean') petAct = saved.petAct;
    if (typeof saved.cfAct === 'boolean') cfAct = saved.cfAct;
    if (typeof saved.cbAct === 'boolean') cbAct = saved.cbAct;
    if (typeof saved.beeAct === 'boolean') beeAct = saved.beeAct;
    if (Array.isArray(saved.customClickables)) customClickables = saved.customClickables;
    if (Array.isArray(saved.customBuyables)) customBuyables = saved.customBuyables;

    if (saved.anActive === true && anTimerId === null) toggleAn();
    if (saved.isRunning === true && !isRunning) startEngine();
  } catch (e) {}
}


function scheduleTask(task) {
  if (!isRunning || !task.delay || task.delay <= 0) return;
  const id = setTimeout(() => {
    pendingTimers.delete(id);
    if (isRunning) queue.push(task);
  }, task.delay * 1000);
  pendingTimers.add(id);
}

function toggleAn() {
  if (anTimerId === null) {
    anTimerId = setInterval(() => {
      clickClickable('fu', 32);
    }, 60000);
  } else {
    clearInterval(anTimerId);
    anTimerId = null;
  }
  if (window.updateUI) window.updateUI();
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
  if (cfAct) queue.push(...CFActions);
  if (cbAct) queue.push(...loopActions);
  if (beeAct) {
    plIdx = 3;
    queue.push(...BeeActions);
  }
  customClickables.forEach(item => {
    if (item.enabled) {
      queue.push({ fn: () => clickClickable(item.tab, item.id), delay: (Number(item.delay) || 0) / 1000 });
    }
  });
  customBuyables.forEach(item => {
    if (item.enabled) {
      queue.push({ fn: () => buyBuyable(item.tab, item.id), delay: (Number(item.delay) || 0) / 1000 });
    }
  });

  if (activeMode === 'cof') {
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

loadSettings();