var PetActions = [
  { fn: () => clickClickable('ev8', 99), delay: 40 },
  { fn: () => clickClickable('ev8', 199), delay: 40 },
  { fn: () => clickClickable("ep0", 99), delay: 55 },
  { fn: () => clickClickable('ep1', 1), delay: 25 },
  { fn: () => clickClickable('ep1', 2), delay: 25 },
  { fn: () => clickClickable('ep1', 3), delay: 25 },
  { fn: () => clickClickable('ep1', 4), delay: 25 },
  { fn: () => buyBuyable('sp', 11), delay: 300 },
  { fn: () => buyBuyable('sp', 21), delay: 300 },
  { fn: () => buyBuyable('sp', 31), delay: 300 },
];

var loopActions = [
  { fn: () => clickClickable("cb", 99), delay: 0.01 },
  { fn: () => clickClickable("cb", 199), delay: 0.01 },
  { fn: () => clickClickable("cb", 299), delay: 0.01 },
];