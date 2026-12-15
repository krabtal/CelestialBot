(function initUI() {
  document.getElementById('bot-control-panel')?.remove();
  const p = Object.assign(document.createElement('div'), { id: 'bot-control-panel' });
  Object.assign(p.style, { position: 'fixed', bottom: '0', right: '0', zIndex: '999999', display: 'flex' });

  const mk = (t, fn) => {
    const b = Object.assign(document.createElement('button'), { textContent: t });
    Object.assign(b.style, { height: '20px', padding: '0 6px', border: '1px solid #444', background: '#222', color: '#fff', fontSize: '11px', cursor: 'pointer' });
    b.onclick = e => { e.stopPropagation(); fn(); };
    return b;
  };

  const bRun = mk('OFF', () => isRunning ? stopAll() : startEngine());

  const modeContainer = document.createElement('div');
  Object.assign(modeContainer.style, {
    position: 'relative',
    display: 'inline-flex',
    height: '20px',
    border: '1px solid #444',
    background: '#222',
    color: '#fff',
    fontSize: '11px',
    cursor: 'pointer',
    alignItems: 'center'
  });

  const modeText = document.createElement('span');
  Object.assign(modeText.style, {
    padding: '0 4px 0 6px',
    lineHeight: '18px',
    userSelect: 'none'
  });
  modeText.onclick = e => {
    e.stopPropagation();
    modeIdx = (modeIdx + 1) % modes.length;
    activeMode = modes[modeIdx];
    if (isRunning) startEngine(); else window.updateUI();
  };

  const modeArrow = document.createElement('span');
  modeArrow.textContent = ' ▼';
  Object.assign(modeArrow.style, {
    padding: '0 6px 0 2px',
    lineHeight: '18px',
    borderLeft: '1px solid #444',
    userSelect: 'none'
  });

  const dropdownList = document.createElement('div');
  Object.assign(dropdownList.style, {
    display: 'none',
    position: 'absolute',
    bottom: '22px',
    right: '0',
    background: '#222',
    border: '1px solid #444',
    zIndex: '1000000',
    flexDirection: 'column',
    minWidth: '100%'
  });

  modes.forEach(m => {
    const opt = document.createElement('div');
    opt.textContent = m;
    Object.assign(opt.style, {
      padding: '2px 8px',
      whiteSpace: 'nowrap',
      background: '#222',
      color: '#fff'
    });
    opt.onmouseenter = () => opt.style.background = '#444';
    opt.onmouseleave = () => opt.style.background = '#222';
    opt.onclick = e => {
      e.stopPropagation();
      activeMode = m;
      modeIdx = modes.indexOf(activeMode);
      dropdownList.style.display = 'none';
      if (isRunning) startEngine(); else window.updateUI();
    };
    dropdownList.appendChild(opt);
  });

  modeArrow.onclick = e => {
    e.stopPropagation();
    dropdownList.style.display = dropdownList.style.display === 'flex' ? 'none' : 'flex';
  };

  document.addEventListener('click', () => {
    dropdownList.style.display = 'none';
  });

  modeContainer.append(modeText, modeArrow, dropdownList);

  const toggleFlag = (getter, setter) => {
    setter(!getter());
    if (isRunning && activeMode !== 'BH') startEngine();
    else window.updateUI();
  };

  const bPet = mk('PetAct: ON', () => toggleFlag(() => petAct, v => { petAct = v; }));
  const bCB  = mk('CB: OFF',    () => toggleFlag(() => cbAct,  v => { cbAct = v; }));
  const bBee = mk('Bee: OFF',   () => toggleFlag(() => beeAct, v => { beeAct = v; }));

  const bBeta = mk('β', () => { player.universe = 'UB'; });

  window.updateUI = () => {
    bRun.textContent = isRunning ? 'ON' : 'OFF';
    bRun.style.background = isRunning ? '#2e7d32' : '#222';
    modeText.textContent = `Mode: ${activeMode || 'D'}`;
    bCB.textContent = `CB: ${cbAct ? 'ON' : 'OFF'}`;
    bCB.style.background = cbAct ? '#2e7d32' : '#222';
    bBee.textContent = `Bee: ${beeAct ? 'ON' : 'OFF'}`;
    bBee.style.background = beeAct ? '#2e7d32' : '#222'; 
    bPet.textContent = `PetAct: ${petAct ? 'ON' : 'OFF'}`;
    bPet.style.background = petAct ? '#2e7d32' : '#222';
  };

  p.append(bRun, modeContainer, bCB, bBee, bPet, bBeta); 
  document.body.appendChild(p);
  window.updateUI();
})();
