import { CROPS } from './config.js';
import { choose } from './random.js';

export function createOrders(random, day) {
  const keys = Object.keys(CROPS);
  return Array.from({ length: 4 }, () => {
    const crop = choose(random, keys);
    const quantity = 2 + Math.floor(random() * 4);
    return { crop, quantity, dueDay: day + 2 + Math.floor(random() * 3), reward: Math.round(quantity * CROPS[crop].sellPrice * (1.25 + random() * 0.25)), done: false };
  });
}

export function fulfillOrder(world, order) {
  if (!order || order.done || world.harvest[order.crop] < order.quantity) return 0;
  world.harvest[order.crop] -= order.quantity;
  world.coins += order.reward;
  world.earned += order.reward;
  world.score += order.reward + 10;
  world.fulfilled++;
  order.done = true;
  checkQuests(world);
  return order.reward;
}

export function sellAll(world) {
  let earned = 0;
  for (const [key, crop] of Object.entries(CROPS)) {
    earned += world.harvest[key] * crop.sellPrice;
    world.harvest[key] = 0;
  }
  world.coins += earned; world.score += earned;
  world.earned += earned;
  checkQuests(world);
  return earned;
}

export function questProgress(world, quest) {
  return quest.metric === 'harvested'
    ? Object.values(world.harvested).reduce((sum, count) => sum + count, 0)
    : world[quest.metric];
}

export function checkQuests(world) {
  for (const quest of world.quests) {
    if (quest.done || questProgress(world, quest) < quest.target) continue;
    quest.done = true; world.coins += quest.reward; world.score += quest.reward;
    world.toast = `Quest complete +${quest.reward}c`; world.toastTimer = 130;
  }
}

export function seasonScore(world) {
  const harvestValue = Object.entries(world.harvested).reduce((sum, [key, count]) => sum + count * CROPS[key].sellPrice, 0);
  return world.coins + harvestValue + world.fulfilled * 10;
}
