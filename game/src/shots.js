import { CROPS } from './config.js';
import { seasonScore } from './market.js';
import { bedCenter } from './render.js';

export function configureShot(world, name) {
  if (!['cover', 'play', 'market', 'end'].includes(name)) return;
  const inventory = counts => Object.fromEntries(Object.keys(CROPS).map(key => [key, counts[key] ?? 0]));
  const crops = ['pumpkin', 'sunflower', 'berry', 'corn', 'carrot', 'eggplant', 'beans', 'onion', 'cucumber', 'tomato', 'potato', 'melon'];
  const stages = name === 'play' ? [0, 1, 2, 2, 1, 0, 2, 1, 3, 2, 3, 1]
    : name === 'market' ? [2, 3, 2, 3, 1, 3, 2, 0, 3, 1, 2, 3]
      : name === 'end' ? [3, 3, 3, 3, 3, 2, 3, 2, 3, 3, 2, 3]
        : [3, 3, 3, 3, 3, 3, 2, 1, 2, 0, 2, 1];
  world.beds.forEach((bed, i) => {
    bed.crop = crops[i]; bed.stage = stages[i]; bed.ready = bed.stage === 3;
    bed.progress = CROPS[bed.crop].days * bed.stage / 3;
    bed.moisture = i % 3; bed.fertility = 1 + i % 2; bed.mulch = i % 5 === 0;
  });
  world.seeds = inventory({ spinach: 5, chili: 4, tomato: 3, melon: 2, carrot: 3, onion: 2, potato: 2, cucumber: 1, beans: 3, berry: 2, eggplant: 1, corn: 2, sunflower: 1, pumpkin: 2 });
  world.harvest = inventory({ pumpkin: 1, sunflower: 1, berry: 2, carrot: 2, beans: 1, corn: 1 });
  world.harvested = inventory({ carrot: 2, corn: 1, beans: 1, spinach: 1, tomato: 1 });
  world.planted = 14; world.earned = 180; world.coins = 286; world.score = 640; world.fulfilled = 3;
  world.day = 12; world.tool = 'harvest'; world.selectedCrop = 'pumpkin';
  if (name === 'play') {
    world.day = 7; world.tool = 'water'; world.selectedCrop = 'beans';
    world.planted = 6; world.earned = 60; world.coins = 98; world.score = 184; world.fulfilled = 1;
    world.harvested = inventory({ spinach: 1, carrot: 1 });
    world.harvest = inventory({ spinach: 1, carrot: 1 });
  } else if (name === 'market') {
    world.day = 16; world.marketOpen = true;
    world.coins = 342; world.score = 705; world.earned = 310; world.planted = 19; world.fulfilled = 6;
    world.harvest = inventory({ tomato: 4, beans: 3, pumpkin: 1, sunflower: 2, berry: 3, carrot: 2 });
    world.harvested = inventory({ tomato: 6, beans: 4, pumpkin: 2, sunflower: 3, berry: 4, carrot: 5, corn: 2 });
    world.toast = 'Market day — orders ready to fill'; world.toastTimer = 130;
  } else if (name === 'end') {
    world.day = 28; world.ended = true; world.planted = 43; world.earned = 1480;
    world.coins = 826; world.score = 2140; world.fulfilled = 12;
    world.harvested = inventory({ spinach: 8, chili: 5, tomato: 9, melon: 4, carrot: 7, onion: 4, potato: 5, cucumber: 4, beans: 6, berry: 8, eggplant: 4, corn: 7, sunflower: 6, pumpkin: 7 });
    world.finalScore = seasonScore(world);
  }
  world.orders = [
    { crop: 'tomato', quantity: 3, reward: 108, dueDay: world.day + 2, done: false },
    { crop: 'beans', quantity: 3, reward: 94, dueDay: world.day + 3, done: false },
    { crop: 'pumpkin', quantity: 2, reward: 130, dueDay: world.day + 2, done: false },
    { crop: 'onion', quantity: 4, reward: 82, dueDay: world.day + 4, done: false }
  ];
  if (name === 'end') world.orders[0].done = world.orders[1].done = true;
  for (const quest of world.quests) {
    const progress = quest.metric === 'harvested' ? Object.values(world.harvested).reduce((a, b) => a + b, 0) : world[quest.metric];
    quest.done = progress >= quest.target;
  }
  if (name === 'cover' || name === 'play') {
    const id = name === 'cover' ? 3 : 9, [x, y] = bedCenter(id);
    world.hoverBed = id; world.selectedBed = id; world.splashBed = id;
    world.particles = Array.from({ length: 18 }, (_, i) => ({
      x: x + Math.cos(i * 2.4) * (12 + i % 5 * 4), y: y - 15 - Math.sin(i * 1.7) * 13,
      life: 28, size: 2 + i % 3, color: '#83def0'
    }));
    world.floats = name === 'cover' ? [48, 40, 36].map((value, i) => {
      const [xx, yy] = bedCenter(i);
      return { x: xx + (i === 1 ? 55 : 0), y: yy - (i === 1 ? 75 : 61), text: `+${value}c`, life: 40, color: '#ffe289' };
    }) : [{ x, y: y - 80, text: '+1 WATER', life: 40, color: '#c5f5f5' }];
  }
}
