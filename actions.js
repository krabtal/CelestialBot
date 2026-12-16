var PetActions = [
  { fn: () => clickClickable('ev8', 99), delay: 0 },
  { fn: () => clickClickable('ev8', 199), delay: 0 },
  { fn: () => clickClickable("ep0", 99), delay: 55 },
  { fn: () => clickClickable('ep1', 1), delay: 20 },
  { fn: () => clickClickable('ep1', 2), delay: 240 },
  { fn: () => clickClickable('ep1', 3), delay: 240 },
  { fn: () => clickClickable('ep1', 4), delay: 240 },
  { fn: () => clickClickable('ep1', 5), delay: 240 },
  { fn: () => buyBuyable('sp', 11), delay: 300 },
  { fn: () => buyBuyable('sp', 21), delay: 300 },
  { fn: () => buyBuyable('sp', 31), delay: 300 },
];

var CFActions = [
  { fn: () => clickClickable('wof', 12), delay: 15 },
  { fn: () => clickClickable('wof', 201), delay: 15 },
  { fn: () => buyBuyable('cf', 13), delay: 15 },
  { fn: () => buyBuyable('cf', 12), delay: 15 },
  { fn: () => buyBuyable('cf', 11), delay: 15 },
  { fn: () => buyBuyable('cf', 14), delay: 15 },
  { fn: () => clickClickable('cf', 13), delay: 15 },
  { fn: () => clickClickable('cf', 11), delay: 15 },
];

var loopActions = [
  { fn: () => clickClickable("cb", 99), delay: 0.2 },
  { fn: () => clickClickable("cb", 199), delay: 0.4 },
  { fn: () => clickClickable("cb", 299), delay: 0.2 },
];

let plIdx = 3;
var BeeActions = [
  {
    fn: () => {
      const id = 10 + plIdx;
      if (player?.bpl?.pollen?.gt(0)) {
        clickClickable('bpl', id);
        plIdx = (plIdx === 1) ? 3 : plIdx - 1;
      }
    },
    delay: 0.01
  }
];