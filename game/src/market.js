import { CROPS } from './config.js';
import { choose } from './random.js';

export function createOrders(random) {
  const keys = Object.keys(CROPS);
  return Array.from({ length: 2 }, () => {
    const crop = choose(random, keys);
    const quantity = 2 + Math.floor(random() * 3);
    return { crop, quantity, reward: Math.round(quantity * CROPS[crop].sellPrice * (1.25 + random() * 0.25)), done: false };
  });
}

export function fulfillOrder(world, order) {
  if (!order || order.done || world.harvest[order.crop] < order.quantity) return 0;
  world.harvest[order.crop] -= order.quantity;
  world.coins += order.reward;
  world.score += order.reward + 10;
  world.fulfilled++;
  order.done = true;
  return order.reward;
}

export function sellAll(world) {
  let earned = 0;
  for (const [key, crop] of Object.entries(CROPS)) {
    earned += world.harvest[key] * crop.sellPrice;
    world.harvest[key] = 0;
  }
  world.coins += earned; world.score += earned;
  return earned;
}

export function seasonScore(world) {
  const harvestValue = Object.entries(world.harvested).reduce((sum, [key, count]) => sum + count * CROPS[key].sellPrice, 0);
  return world.coins + harvestValue + world.fulfilled * 10;
}
