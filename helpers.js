function clickAt(x, y) {
  const el = document.elementFromPoint(x, y);
  if (el) {
    el.dispatchEvent(new MouseEvent('click', {
      view: window,
      bubbles: true,
      cancelable: true,
      clientX: x,
      clientY: y
    }));
  }
}

function clickId(id) {
  const el = document.getElementById(id);
  if (!el) {
    stopAll();
    return;
  }
  el.click();
}

function sendKey(type, key, code, keyCode) {
  const target = document.activeElement || document;
  target.dispatchEvent(new KeyboardEvent(type, {
    key: key,
    code: code,
    keyCode: keyCode,
    which: keyCode,
    bubbles: true,
    cancelable: true
  }));
}