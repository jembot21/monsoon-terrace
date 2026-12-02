import { CROPS } from './config.js';
import { seasonScore } from './market.js';

export function configureShot(world, name) {
  if (!name) return;
  const keys = Object.keys(CROPS);
  const stages = [3, 2, 1, 2, 0, 3, 2, 1, 2, 1, 3, 0];
  world.beds.forEach((bed, i) => {
    const crop = keys[(i * 3 + Math.floor(i / 2)) % keys.length];
    bed.crop = crop; bed.stage = stages[i]; bed.progress = 0; bed.ready = bed.stage === 3;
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
  if (name === 'cover' || name === 'play') {
    world.day = name === 'cover' ? 9 : 6;
    world.tool = 'water'; world.hoverBed = 9; world.selectedBed = 9;
    world.beds[9].moisture = 1;
    world.particles = Array.from({ length: 18 }, (_, i) => ({
      x: 243 + Math.cos(i * 2.4) * (12 + i % 5 * 4),
      y: 484 - Math.sin(i * 1.7) * 13,
      life: 28, size: 2 + i % 3, color: '#83def0'
    }));
    world.floats = [{ x: 243, y: 420, text: '+1 WATER', life: 40, color: '#c5f5f5' }];
  } else if (name === 'market') {
    world.day = 16; world.tool = 'harvest'; world.marketOpen = true;
    world.toast = 'Harvest ready · fill the daily orders'; world.toastTimer = 130;
  } else if (name === 'end') {
    world.day = 28; world.tool = 'harvest'; world.ended = true; world.finalScore = seasonScore(world);
  }
}
