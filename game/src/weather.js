import { WEATHER } from './config.js';
import { weighted } from './random.js';

export function makeForecast(world, random) {
  world.weather = Array.from({ length: 28 }, () => weighted(random, WEATHER).name);
  return world.weather;
}

export function advanceGarden(world, day) {
  const weather = world.weather[day - 1] ?? 'sun';
  const grown = [], ready = [], flooded = [], yellowed = [];
  for (const bed of world.beds) {
    if (weather === 'rain' || weather === 'storm') {
      if (bed.moisture >= 2) bed.yellow = true;
      bed.moisture = Math.min(2, bed.moisture + 1);
    }
    if (!bed.crop) { bed.yellow = false; continue; }
    let swept = false;
    if (weather === 'storm' && bed.mulch) {
      bed.mulch = false;
    } else if (weather === 'storm' && bed.crop && bed.stage >= 0) {
      if (bed.stage === 0) { bed.crop = null; bed.stage = -1; bed.progress = 0; }
      else {
        bed.stage--;
        bed.progress = Math.min(bed.progress, Math.max(0, world.crops[bed.crop].days * (bed.stage + 1) / 3 - 0.01));
      }
      bed.ready = false; flooded.push(bed.id); swept = true;
    }
    if (!swept && bed.crop && bed.moisture > 0 && bed.stage < 3) {
      const crop = world.crops[bed.crop];
      bed.progress += bed.fertility <= 1 ? 0.5 : 1;
      const nextStage = Math.min(3, Math.floor(bed.progress * 3 / crop.days));
      if (nextStage > bed.stage) {
        bed.stage = nextStage; grown.push(bed.id);
        if (bed.stage === 3) { bed.ready = true; ready.push(bed.id); }
      }
    }
    if (bed.moisture > 0) bed.moisture--;
    if (bed.yellow) yellowed.push(bed.id);
  }
  return { weather, grown, ready, flooded, yellowed };
}
