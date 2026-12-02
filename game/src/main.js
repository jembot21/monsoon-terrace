import { CROPS } from './config.js';
import { mulberry32 } from './random.js';
import { makeWorld, plant, water, harvest, addCompost } from './world.js';
import { makeForecast, advanceGarden } from './weather.js';
import { createOrders, fulfillOrder, sellAll, seasonScore, checkQuests } from './market.js';
import { blip } from './audio.js';
import { installInput } from './input.js';
import { renderGame, bedCenter } from './render.js';
import { configureShot } from './shots.js';

const canvas = document.querySelector('#game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Math.max(0, Number.parseInt(params.get('seed') ?? '1', 10) || 1);
const random = mulberry32(seed);
const world = makeWorld(seed);
makeForecast(world, random);
world.orders = createOrders(random, world.day);
configureShot(world, params.get('shot'));

function toast(text) {
  if (world.toastTimer > 0 && world.toast.startsWith('Quest complete')) return;
  world.toast = text; world.toastTimer = 130;
}
function floatAt(id, text, color = '#fff0b7') {
  const [x,y] = bedCenter(id); world.floats.push({ x, y: y - 34, text, color, life: 42 });
}
function burst(id, color, amount = 12) {
  const [x,y] = bedCenter(id);
  for (let i=0;i<amount;i++) {
    const angle = random() * Math.PI * 2, speed = 1 + random() * 2.3;
    world.particles.push({ x, y: y - 20, vx: Math.cos(angle)*speed, vy: Math.sin(angle)*speed-1, life: 26+random()*14, size: 2+random()*3, color });
  }
}
function tool(key) { world.tool = key; blip('tap'); }
function crop(index) {
  const key = Object.keys(CROPS)[index]; if (!key) return;
  world.selectedCrop = key; world.tool = 'seed'; blip('tap');
}
function actOnBed(id) {
  const bed = world.beds[id]; if (!bed || world.ended) return;
  if (world.tool === 'seed') {
    if (plant(world, bed, world.selectedCrop)) { burst(id, '#87dc8c', 10); floatAt(id, 'PLANTED', '#d0f2a8'); blip('plant'); }
    else { toast(bed.crop ? 'This bed is already growing.' : 'No seeds left. Use + in the seed catalog.'); blip('error'); }
  } else if (world.tool === 'water') {
    if (water(world, bed)) { burst(id, '#74d8ee', 16); floatAt(id, bed.yellow ? 'TOO WET!' : '+1 WATER', '#c5f5f5'); blip('water'); }
  } else if (world.tool === 'harvest') {
    const key = harvest(world, bed);
    if (key) { burst(id, '#f5cc62', 18); floatAt(id, `+${CROPS[key].sellPrice}c`, '#ffe289'); world.score += CROPS[key].sellPrice; blip('harvest'); }
    else { toast(bed.crop ? 'Not ripe yet. Keep its soil watered.' : 'There is nothing to harvest here.'); blip('error'); }
  } else if (world.tool === 'mulch') {
    if (!bed.crop) { toast('Mulch a planted bed before the storm.'); return; }
    bed.mulch = true; burst(id, '#dca963', 9); floatAt(id, 'MULCHED', '#f1d08a'); blip('tap');
  } else if (world.tool === 'compost') {
    if (addCompost(bed)) { burst(id, '#d7b66d', 10); floatAt(id, '+1 FERTILITY', '#f5dda1'); blip('coin'); }
    else toast('This bed has full fertility.');
  }
  checkQuests(world);
}
function buy(index) {
  const key = Object.keys(CROPS)[index], cropInfo = CROPS[key]; if (!key) return;
  if (world.coins < cropInfo.seedPrice) { toast('Not enough coins for those seeds.'); blip('error'); return; }
  world.coins -= cropInfo.seedPrice; world.seeds[key] += 1; world.score -= cropInfo.seedPrice;
  world.selectedCrop = key; world.tool = 'seed'; toast(`${cropInfo.short} seeds added · -${cropInfo.seedPrice}c`); blip('coin');
}
function click(x, y, bedId, button) {
  if (world.ended) return;
  if (world.summary) { nextMorning(); return; }
  if (button === 'end-day') { endDay(); return; }
  if (button === 'market-toggle') { world.marketOpen = !world.marketOpen; toast(world.marketOpen ? 'Market orders are open.' : 'Market orders tucked away.'); blip('tap'); return; }
  if (button === 'sell-all') { const amount = sellAll(world); toast(amount ? `Harvest sold · +${amount}c` : 'No harvest to sell.'); blip(amount ? 'coin' : 'tap'); return; }
  if (button.startsWith('order-')) {
    const order = world.orders[Number(button.slice(6))], amount = fulfillOrder(world, order);
    if (amount) world.dayOrderPaid += amount;
    toast(amount ? `Order delivered · +${amount}c bonus` : 'Harvest the requested crop to fill this order.'); blip(amount ? 'coin' : 'error'); return;
  }
  if (button.startsWith('shop-')) { buy(Number(button.slice(5))); return; }
  if (button.startsWith('tool-')) { tool(['seed','water','harvest','mulch','compost'][Number(button.slice(5))]); return; }
  if (button.startsWith('crop-')) { crop(Number(button.slice(5))); return; }
  if (bedId >= 0) actOnBed(bedId);
}
function endDay() {
  if (world.summary || world.ended) return;
  const result = advanceGarden(world, world.day);
  world.summary = { ...result, orderPaid: world.dayOrderPaid, earned: 0 };
  world.score += result.grown.length * 3;
  if (result.weather === 'rain' || result.weather === 'storm') blip('rain'); else blip('tap');
}
function nextMorning() {
  world.summary = null;
  if (world.day >= 28) {
    world.ended = true; world.finalScore = seasonScore(world); return;
  }
  world.day++;
  world.orders = createOrders(random, world.day);
  world.dayOrderPaid = 0;
  world.toastTimer = 0;
}
function selectTool(key) { world.tool = key; }
installInput(canvas, world, { click, endDay, selectCrop: crop, selectTool, dismiss: () => { if (world.summary) nextMorning(); else world.marketOpen = false; } });

let previous = performance.now();
function frame(now) {
  const delta = Math.min(40, now - previous); previous = now;
  if (!params.has('shot')) {
    checkQuests(world);
    world.toastTimer = Math.max(0, world.toastTimer - delta * .06);
    for (const bed of world.beds) bed.bounce = Math.max(0, bed.bounce - delta * .0025);
    for (const effect of world.particles) { effect.x += (effect.vx ?? 0) * delta * .04; effect.y += (effect.vy ?? 0) * delta * .04; effect.vy = (effect.vy ?? 0) + .045; effect.life -= delta * .05; }
    world.particles = world.particles.filter(item => item.life > 0);
    for (const item of world.floats) item.life -= delta * .05;
    world.floats = world.floats.filter(item => item.life > 0);
  }
  renderGame(ctx, world, params.has('shot') ? 1200 : now);
  if (params.has('shot') && !window.__shotReady) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__monsoon = world;
