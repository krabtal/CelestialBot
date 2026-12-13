let queue = [];
let savedTab = null;
let timerId = null;
let subTimers = [];
let isPressed = false;
let isRunning = false;
const modes = ['idle', 'cb', 'cof', 'BH', 'bee'];
let modeIdx = 0;
let activeMode = modes[modeIdx];
let petAct = true;
let radAct = true;
let srCofIndex = 11;
window.buyCof = false;

function clickBee(id) {
  const el = document.getElementById(id);
  if (el && (el.classList.contains('can') || String(el.className).includes('can'))) {
    el.click();
  }
}

function addBatch(arr) {
  queue.push({ fn: () => { savedTab = player.tab; }, rep: false });
  arr.forEach(fn => queue.push({ fn, rep: false }));
  queue.push({ fn: () => showTab(savedTab), rep: false });
}

function stopAll() {
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }
  subTimers.forEach(id => clearInterval(id));
  subTimers = [];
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
    queue = [];

    chars.forEach((c, idx) => {
      if (c && c.id !== 'none') {
        for (let s = 0; s <= 3; s++) {
          const skillId = `clickable-bh-C${idx}-Skill-${s}`;
          queue.push(() => document.getElementById(skillId)?.click());
        }
      }
    });

    timerId = setInterval(() => {
      document.querySelectorAll('.goldenCookie').forEach(c => c.click());
      if (document.getElementById('clickable-bh-Give-Up')) {
        if (player.bh.respawnTimer <= 0 && queue.length > 0) {
          const act = queue.shift();
          act();
          queue.push(act);
        }
      } else {
        document.getElementById('clickable-stagnantSynestia-enter')?.click();
      }
    }, 50);

    if (window.updateUI) window.updateUI();
    return;
  }

  if (activeMode === 'BH') {
    const cnt = Object.values(player?.bh?.characters || {})
      .filter(c => c && c.id !== 'none').length;
    queue = [...(cnt === 3 ? battle3chars : cnt === 2 ? battle2chars : battle1chars)];

    timerId = setInterval(() => {
      document.querySelectorAll('.goldenCookie').forEach(c => c.click());
      if (document.getElementById('clickable-bh-Give-Up')) {
        if (player.bh.respawnTimer <= 0) {
          const act = queue.shift();
          act();
          queue.push(act);
        }
      } else {
        document.getElementById('clickable-stagnantSynestia-enter')?.click();
      }
    }, 50);

    if (window.updateUI) window.updateUI();
    return;
  }

  if (activeMode === 'cb') {
    player.universe = 'CB';
    if (petAct) {
      addBatch(MarcelActions);
      addBatch(DotKnightActions);
      addBatch(DragonActions);
    }
    startActions.forEach(fn => queue.push({ fn, rep: false }));
    loopActions.forEach(fn => queue.push({ fn, rep: true }));
  } else if (activeMode === 'cof') {
    srCofIndex = 11;
    const enqSR = () => {
      const c = srCofIndex;
      srCofIndex = (srCofIndex >= 17) ? 11 : srCofIndex + 1;
      queue.push({ fn: () => clickId('clickable-co-1000'), rep: false });
      if (window.buyCof) {
        queue.push(
          { fn: () => clickId(`clickable-cof-${c}`), rep: false },
          { fn: () => clickAt(760, 750), rep: false },
          { fn: () => clickAt(1020, 750), rep: false },
          { fn: () => clickAt(1265, 750), rep: false }
        );
      }
    };
    enqSR();
    subTimers.push(setInterval(enqSR, 1000));
  } else if (activeMode === 'bee') {
    [
      () => clickBee('clickable-bpl-13'),
      () => clickBee('clickable-bpl-12'),
      () => clickBee('clickable-bpl-11'),
    ].forEach(fn => queue.push({ fn, rep: true }));
  }

  subTimers.push(
    setInterval(() => { if (petAct) addBatch(DotKnightActions); }, 55000),
    setInterval(() => { if (petAct) addBatch(DragonActions); }, 25000),
    setInterval(() => {
      if (petAct) addBatch(SingPetActions);
      if (radAct) { addBatch(RadiationActions); addBatch(smeRadiationActions); }
    }, 300000)
  );

  timerId = setInterval(() => {
    document.querySelectorAll('.goldenCookie').forEach(c => c.click());
    if (queue.length > 0) {
      const t = queue.shift();
      t.fn();
      if (t.rep && isRunning) queue.push(t);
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