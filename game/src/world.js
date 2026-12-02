import { CROPS } from './config.js';

export function makeWorld(seed = 1) {
  return {
    seed: seed >>> 0, day: 1, weather: [], crops: CROPS, beds: Array.from({ length: 12 }, (_, id) => ({
      id, crop: null, stage: -1, progress: 0, moisture: 1, fertility: 2, mulch: false,
      yellow: false, bounce: 0, ready: false
    })),
    seeds: { spinach: 4, chili: 2, tomato: 2, melon: 1 }, harvest: { spinach: 0, chili: 0, tomato: 0, melon: 0 },
    harvested: { spinach: 0, chili: 0, tomato: 0, melon: 0 }, coins: 56, score: 0, orders: [],
    fulfilled: 0, dayOrderPaid: 0, tool: 'seed', selectedCrop: 'spinach', selectedBed: -1, marketOpen: false,
    summary: null, ended: false, toast: '', toastTimer: 0, particles: [], floats: [], hoverBed: -1
  };
}

export function plant(world, bed, crop) {
  if (!bed || bed.crop || world.ended || (world.seeds[crop] ?? 0) < 1) return false;
  world.seeds[crop]--;
  bed.crop = crop; bed.stage = 0; bed.progress = 0; bed.ready = false; bed.yellow = false;
  bed.bounce = 1;
  return true;
}

export function water(world, bed) {
  if (!bed || world.ended) return false;
  if (bed.moisture >= 2) bed.yellow = true;
  else bed.moisture++;
  bed.bounce = 1;
  return true;
}

export function harvest(world, bed) {
  if (!bed?.ready || world.ended) return false;
  const crop = bed.crop;
  world.harvest[crop]++;
  world.harvested[crop]++;
  bed.crop = null; bed.stage = -1; bed.progress = 0; bed.ready = false;
  bed.fertility = Math.max(0, bed.fertility - 1); bed.bounce = 1;
  return crop;
}

export function addCompost(bed) {
  if (!bed || bed.fertility >= 2) return false;
  bed.fertility++;
  return true;
}

export function plantCost(key) { return CROPS[key].seedPrice; }
