import { CROPS } from './config.js';
import { seasonScore } from './market.js';

export function configureShot(world, name) {
  if (!name) return;
  const keys = Object.keys(CROPS);
  world.beds.forEach((bed, i) => {
    const crop = keys[(i * 3 + Math.floor(i / 2)) % keys.length];
    bed.crop = crop; bed.stage = i % 4; bed.progress = 0; bed.ready = bed.stage === 3;
    bed.moisture = i % 3; bed.fertility = 1 + i % 2; bed.mulch = i % 5 === 0;
  });
  world.seeds = { spinach: 5, chili: 4, tomato: 3, melon: 2 };
  world.harvest = { spinach: 4, chili: 3, tomato: 5, melon: 2 };
  world.harvested = { spinach: 12, chili: 9, tomato: 11, melon: 7 };
  world.coins = 164; world.score = 382; world.fulfilled = 5;
  world.orders = [
    { crop: 'tomato', quantity: 3, reward: 94, done: false },
    { crop: 'spinach', quantity: 4, reward: 66, done: false }
  ];
  if (name === 'cover') {
    world.day = 9; world.tool = 'water'; world.hoverBed = 5; world.selectedBed = 5;
    world.beds[5].moisture = 0; world.particles = Array.from({ length: 15 }, (_, i) => ({ x: 275 + (i % 5 - 2) * 10, y: 320 + Math.floor(i / 5) * 6, life: 28, size: 3 + i % 3, color: '#83def0' }));
    world.floats = [{ x: 275, y: 293, text: '+1 WATER', life: 38, color: '#c5f5f5' }];
  } else if (name === 'play') {
    world.day = 6; world.tool = 'seed'; world.selectedCrop = 'tomato'; world.selectedBed = 1; world.hoverBed = 1;
    for (const bed of world.beds) if ([1, 7, 10].includes(bed.id)) { bed.crop = null; bed.stage = -1; bed.ready = false; }
    world.beds[0].stage = 0; world.beds[2].stage = 1; world.beds[3].stage = 0;
    world.beds[4].stage = 1; world.beds[5].stage = 0; world.beds[6].stage = 1;
  } else if (name === 'market') {
    world.day = 16; world.tool = 'harvest'; world.marketOpen = true;
    world.summary = { weather: 'rain', grown: [0, 2, 5, 8], ready: [1, 6, 9], flooded: [], orderPaid: 94, earned: 168 };
  } else if (name === 'end') {
    world.day = 28; world.tool = 'harvest'; world.ended = true; world.finalScore = seasonScore(world);
  }
}
