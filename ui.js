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

  const closeDropdowns = () => {
    dropdownList.style.display = 'none';
    actionMenus.forEach(m => { m.dropdown.style.display = 'none'; });
  };

  modeArrow.onclick = e => {
    e.stopPropagation();
    const isOpen = dropdownList.style.display === 'flex';
    closeDropdowns();
    dropdownList.style.display = isOpen ? 'none' : 'flex';
  };

  document.addEventListener('click', closeDropdowns);

  modeContainer.append(modeText, modeArrow, dropdownList);

  const refreshEngineOrUI = () => {
    if (isRunning && activeMode !== 'BH') startEngine();
    else window.updateUI();
  };

  const toggleFlag = (getter, setter) => {
    setter(!getter());
    refreshEngineOrUI();
  };

  const actionMenus = [];
  const createActionMenu = (label, items) => {
    const wrap = document.createElement('div');
    Object.assign(wrap.style, { position: 'relative', display: 'inline-flex' });

    const dropdown = document.createElement('div');
    Object.assign(dropdown.style, {
      display: 'none',
      position: 'absolute',
      bottom: '22px',
      right: '0',
      background: '#222',
      border: '1px solid #444',
      zIndex: '1000000',
      flexDirection: 'column',
      minWidth: '230px',
      padding: '4px',
      gap: '4px',
      color: '#fff',
      fontSize: '11px'
    });
    dropdown.onclick = e => e.stopPropagation();

    const btn = mk(label, () => {
      const isOpen = dropdown.style.display === 'flex';
      closeDropdowns();
      dropdown.style.display = isOpen ? 'none' : 'flex';
    });

    const listEl = document.createElement('div');
    Object.assign(listEl.style, {
      display: 'flex',
      flexDirection: 'column',
      gap: '2px',
      maxHeight: '200px',
      overflowY: 'auto'
    });

    const mkInput = (placeholder, flex) => {
      const inp = Object.assign(document.createElement('input'), { type: 'text', placeholder });
      Object.assign(inp.style, {
        flex,
        minWidth: '0',
        height: '18px',
        padding: '0 4px',
        border: '1px solid #444',
        background: '#111',
        color: '#fff',
        fontSize: '11px',
        boxSizing: 'border-box'
      });
      inp.onkeydown = e => {
        e.stopPropagation();
        if (e.key === 'Enter') addAction();
      };
      inp.onkeyup = e => e.stopPropagation();
      return inp;
    };

    const inName = mkInput('Имя', '1');
    const inTab = mkInput('Таб (cb)', '1');
    const inId = mkInput('ID (11)', '1');
    const inDelay = mkInput('мс (1000)', '1');
    const addBtn = mk('Добавить', () => addAction());
    addBtn.style.height = '18px';

    function addAction() {
      const tab = inTab.value.trim();
      const idRaw = inId.value.trim();
      if (!tab || !idRaw) return;
      const name = inName.value.trim();
      const id = /^-?\d+$/.test(idRaw) ? Number(idRaw) : idRaw;
      const delay = Math.max(0, Number(inDelay.value) || 0);
      items.push({ name: name || `${tab}:${id}`, tab, id, delay, enabled: true });
      inName.value = '';
      inTab.value = '';
      inId.value = '';
      inDelay.value = '';
      refreshEngineOrUI();
    }

    const row1 = document.createElement('div');
    Object.assign(row1.style, { display: 'flex', gap: '3px' });
    row1.append(inName, inTab);

    const row2 = document.createElement('div');
    Object.assign(row2.style, { display: 'flex', gap: '3px' });
    row2.append(inId, inDelay, addBtn);

    const form = document.createElement('div');
    Object.assign(form.style, {
      display: 'flex',
      flexDirection: 'column',
      gap: '3px',
      borderTop: '1px solid #444',
      paddingTop: '4px'
    });
    form.append(row1, row2);

    dropdown.append(listEl, form);
    wrap.append(btn, dropdown);

    const render = () => {
      btn.style.background = items.some(x => x.enabled) ? '#2e7d32' : '#222';
      listEl.innerHTML = '';
      if (items.length === 0) {
        const empty = document.createElement('div');
        empty.textContent = 'Нет действий';
        Object.assign(empty.style, { color: '#888', padding: '2px 4px', textAlign: 'center' });
        listEl.appendChild(empty);
        return;
      }
      items.forEach((item, idx) => {
        const row = document.createElement('div');
        Object.assign(row.style, {
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '4px',
          padding: '2px 4px',
          background: item.enabled ? '#2e7d32' : '#2a2a2a',
          cursor: 'pointer'
        });
        row.title = `${item.tab}:${item.id} (${item.delay}ms)`;
        row.onclick = () => {
          item.enabled = !item.enabled;
          refreshEngineOrUI();
        };

        const info = document.createElement('span');
        info.textContent = `${item.name} (${item.tab}:${item.id}, ${item.delay}ms)`;
        Object.assign(info.style, { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' });

        const del = document.createElement('span');
        del.textContent = '×';
        Object.assign(del.style, {
          padding: '0 4px',
          color: '#ff8a80',
          fontWeight: 'bold',
          cursor: 'pointer'
        });
        del.onclick = e => {
          e.stopPropagation();
          items.splice(idx, 1);
          refreshEngineOrUI();
        };

        row.append(info, del);
        listEl.appendChild(row);
      });
    };

    const menu = { wrap, dropdown, render };
    actionMenus.push(menu);
    return menu;
  };

  const clickableMenu = createActionMenu('clickable', customClickables);
  const buyableMenu = createActionMenu('buyable', customBuyables);

  const bPet = mk('PetAct', () => toggleFlag(() => petAct, v => { petAct = v; }));
  const bCF  = mk('CF',     () => toggleFlag(() => cfAct,  v => { cfAct = v; }));
  const bCB  = mk('CB',     () => toggleFlag(() => cbAct,  v => { cbAct = v; }));
  const bBee = mk('Bee',    () => toggleFlag(() => beeAct, v => { beeAct = v; }));
  const bAn  = mk('AN',     () => toggleAn());

  const bBeta = mk('β', () => { player.universe = 'UB'; });
  const bEps = mk('ε', () => { player.universe = 'DS'; });

  window.updateUI = () => {
    bRun.textContent = isRunning ? 'ON' : 'OFF';
    bRun.style.background = isRunning ? '#2e7d32' : '#222';
    modeText.textContent = `Mode: ${activeMode || 'D'}`;
    bCB.style.background = cbAct ? '#2e7d32' : '#222';
    bBee.style.background = beeAct ? '#2e7d32' : '#222'; 
    bPet.style.background = petAct ? '#2e7d32' : '#222';
    bCF.style.background = cfAct ? '#2e7d32' : '#222';
    const anActive = anTimerId !== null;
    bAn.style.background = anActive ? '#2e7d32' : '#222';
    actionMenus.forEach(m => m.render());
    if (typeof saveSettings === 'function') saveSettings();
  };

  p.append(bRun, modeContainer, clickableMenu.wrap, buyableMenu.wrap, bCB, bBee, bPet, bCF, bAn, bBeta, bEps); 
  document.body.appendChild(p);
  window.updateUI();
})();
