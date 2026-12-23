// Props that move, besides the animals in animals.js: the fire under the cauldron and the
// candle flames in the tower. Same format: still picture -> sprite sheet and frames to loop.
Object.assign(ANIMALS, {
  'assets/props/tower/cauldron.png': {"sheet": "assets/props/tower/cauldron_sheet.png", "frames": [[0, 0], [22, 0], [44, 0], [66, 0]], "w": 22, "h": 31, "dx": 0, "dxFlipped": 0, "dy": 0, "fps": 6},
  'assets/props/tower/candles.png': {"sheet": "assets/props/tower/candles_sheet.png", "frames": [[0, 0], [16, 0], [32, 0], [48, 0]], "w": 16, "h": 19, "dx": 0, "dxFlipped": 0, "dy": 0, "fps": 6},
  'assets/props/tower/candle.png': {"sheet": "assets/props/tower/candle_sheet.png", "frames": [[0, 0], [8, 0], [16, 0], [24, 0]], "w": 8, "h": 15, "dx": 0, "dxFlipped": 0, "dy": 0, "fps": 6},
});
