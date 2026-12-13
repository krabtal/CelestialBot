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
  const bMode = mk('Mode: idle', () => {
    modeIdx = (modeIdx + 1) % modes.length;
    activeMode = modes[modeIdx];
    if (isRunning) startEngine(); else window.updateUI();
  });
  const bPet = mk('PetAct: ON', () => { petAct = !petAct; window.updateUI(); });
  const bRad = mk('RadAct: ON', () => { radAct = !radAct; window.updateUI(); });

  window.updateUI = () => {
    bRun.textContent = isRunning ? 'ON' : 'OFF';
    bRun.style.background = isRunning ? '#2e7d32' : '#222';
    bMode.textContent = `Mode: ${activeMode || 'D'}`;
    bPet.textContent = `PetAct: ${petAct ? 'ON' : 'OFF'}`;
    bPet.style.background = petAct ? '#2e7d32' : '#222';
    bRad.textContent = `RadAct: ${radAct ? 'ON' : 'OFF'}`;
    bRad.style.background = radAct ? '#2e7d32' : '#222';
  };

  p.append(bRun, bMode, bPet, bRad);
  document.body.appendChild(p);
  window.updateUI();
})();
