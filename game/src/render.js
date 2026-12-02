import { CROPS, HEIGHT, PALETTE as P, WEEKS, WIDTH } from './config.js';

const bedsAt = [
  [125, 242], [306, 231], [487, 220], [668, 209],
  [94, 376], [275, 365], [456, 354], [637, 343],
  [62, 510], [243, 499], [424, 488], [605, 477]
];

export function bedCenter(id) { return bedsAt[id] ?? [0, 0]; }

export function hitTestBed(x, y) {
  for (let id = bedsAt.length - 1; id >= 0; id--) {
    const [cx, cy] = bedsAt[id];
    const dx = Math.abs(x - cx) / 74, dy = Math.abs(y - cy) / 39;
    if (dx + dy * 1.35 < 1) return id;
  }
  return -1;
}

export function renderGame(ctx, world, now = 0) {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  drawBackdrop(ctx, world, now);
  drawGarden(ctx, world, now);
  drawToolbar(ctx, world);
  drawHud(ctx, world);
  drawCalendar(ctx, world);
  drawWeather(ctx, world, now);
  drawEffects(ctx, world, now);
  if (world.summary || world.ended) drawSummary(ctx, world);
}

function rounded(ctx, x, y, w, h, radius, fill, stroke = null, line = 1) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, radius);
  ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.lineWidth = line; ctx.strokeStyle = stroke; ctx.stroke(); }
}

function label(ctx, text, x, y, size, color = P.paper, weight = 700, align = 'left') {
  ctx.font = `${weight} ${size}px "Trebuchet MS", system-ui, sans-serif`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(text, x, y);
}

function drawBackdrop(ctx, world, now) {
  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, '#1b4e47'); sky.addColorStop(0.52, '#26715a'); sky.addColorStop(1, '#204a38');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  // Distant monsoon ridges and a warm break in the cloud.
  ctx.fillStyle = '#286b57'; ctx.beginPath(); ctx.moveTo(0, 185); ctx.quadraticCurveTo(140, 94, 292, 177); ctx.quadraticCurveTo(426, 112, 564, 174); ctx.lineTo(850, 186); ctx.lineTo(850, 650); ctx.lineTo(0, 650); ctx.fill();
  ctx.fillStyle = '#317752'; ctx.beginPath(); ctx.moveTo(0, 250); ctx.quadraticCurveTo(205, 166, 390, 236); ctx.quadraticCurveTo(585, 148, 840, 216); ctx.lineTo(840, 644); ctx.lineTo(0, 644); ctx.fill();
  const glow = ctx.createRadialGradient(730, 155, 6, 730, 155, 125);
  glow.addColorStop(0, 'rgba(255,207,111,.42)'); glow.addColorStop(1, 'rgba(255,207,111,0)');
  ctx.fillStyle = glow; ctx.fillRect(590, 30, 280, 270);
  ctx.fillStyle = '#f6c75d'; ctx.beginPath(); ctx.arc(735, 144, 23, 0, Math.PI * 2); ctx.fill();
  // Tea shrubs, banana leaves and tiny roof silhouettes frame the garden.
  for (let i = 0; i < 9; i++) {
    const x = 19 + i * 87, y = 188 + Math.sin(i * 2.7) * 26;
    ctx.fillStyle = i % 2 ? '#164a37' : '#1e5b41';
    ctx.beginPath(); ctx.ellipse(x, y, 28, 12, -0.25, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 12, y - 13, 20, 9, 0.45, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#b3543c'; ctx.beginPath(); ctx.moveTo(720, 206); ctx.lineTo(781, 166); ctx.lineTo(835, 202); ctx.lineTo(835, 223); ctx.lineTo(720, 223); ctx.fill();
  ctx.fillStyle = '#e48b58'; ctx.fillRect(735, 202, 86, 29);
  // The garden floor is intentionally dark so the clay and crop silhouettes pop.
  ctx.fillStyle = '#183e30'; ctx.beginPath(); ctx.moveTo(0, 585); ctx.lineTo(835, 565); ctx.lineTo(835, 720); ctx.lineTo(0, 720); ctx.fill();
  ctx.globalAlpha = 0.08 + Math.sin(now * 0.001) * 0.015;
  for (let i = 0; i < 42; i++) {
    const x = (i * 79) % 820, y = 590 + (i * 37) % 120;
    ctx.fillStyle = i % 2 ? '#b2d86a' : '#51a56a'; ctx.beginPath(); ctx.ellipse(x, y, 14, 4, -0.45, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawCalendar(ctx, world) {
  rounded(ctx, 18, 12, 1244, 101, 17, '#10372f', '#4f9271', 2);
  label(ctx, 'MONSOON TERRACE', 39, 31, 16, P.gold, 900);
  const startX = 38, cellW = 42.6;
  for (let week = 0; week < 4; week++) {
    const names = WEEKS[week];
    if (week === 0) label(ctx, names.toUpperCase(), 208, 31, 10, '#9dd4ad', 800, 'left');
    else label(ctx, names.toUpperCase(), startX + (week * 7 + 3.5) * cellW, 31, 10, '#9dd4ad', 800, 'center');
  }
  for (let i = 0; i < 28; i++) {
    const x = startX + i * cellW, day = i + 1, selected = world.day === day;
    const fill = selected ? P.clayLight : i < world.day - 1 ? '#235542' : '#174438';
    const forecast = day > world.day && day <= world.day + 3;
    rounded(ctx, x, 44, 38, 57, 8, fill, selected ? '#ffe39b' : forecast ? '#74cfe4' : '#397257', selected || forecast ? 2 : 1);
    const weather = world.weather[i] ?? 'sun';
    const glyph = weather === 'storm' ? 'ϟ' : weather === 'rain' ? '☂' : weather === 'cloud' ? '☁' : '☀';
    label(ctx, String(day).padStart(2, '0'), x + 19, 57, 12, selected ? P.white : P.paper, 900, 'center');
    label(ctx, glyph, x + 19, 81, 16, weather === 'rain' || weather === 'storm' ? P.rain : P.gold, 900, 'center');
  }
  if (world.day < 28) {
    const forecastX = Math.min(startX + world.day * cellW + 2, 950);
    rounded(ctx, forecastX, 103, 124, 19, 8, '#1c7190', '#84d9eb', 1.2);
    label(ctx, 'NEXT 3  ·  FORECAST', forecastX + 62, 112, 8, '#e6faff', 900, 'center');
  }
  rounded(ctx, 1086, 117, 160, 23, 10, '#b5543d');
  label(ctx, `DAY ${String(world.day).padStart(2, '0')}  /  28`, 1166, 129, 14, P.white, 900, 'center');
}

function drawGarden(ctx, world, now) {
  // Three broad retaining walls create depth and a readable diagonal ladder of beds.
  const terraces = [
    [[18, 242], [783, 193], [814, 289], [45, 342]],
    [[10, 375], [752, 326], [787, 425], [30, 476]],
    [[0, 510], [718, 460], [756, 561], [0, 612]]
  ];
  terraces.forEach((points, row) => {
    ctx.beginPath(); points.forEach(([x,y], index) => index ? ctx.lineTo(x,y) : ctx.moveTo(x,y)); ctx.closePath();
    ctx.fillStyle = row % 2 ? '#874434' : '#98503b'; ctx.fill();
    ctx.lineWidth = 7; ctx.strokeStyle = '#d1734d'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(points[3][0], points[3][1]); ctx.lineTo(points[2][0], points[2][1]);
    ctx.lineWidth = 11; ctx.strokeStyle = '#59382b'; ctx.stroke();
    // Dark mulch bands and cut stones read as garden infrastructure at contact-sheet scale.
    for (let k = 0; k < 8; k++) {
      const x = 43 + k * 96, y = 291 + row * 133;
      ctx.fillStyle = '#bc7550'; ctx.beginPath(); ctx.ellipse(x, y, 10, 5, -0.1, 0, Math.PI * 2); ctx.fill();
    }
  });
  for (const bed of world.beds) drawBed(ctx, bed, world.hoverBed === bed.id, now);
}

function drawBed(ctx, bed, hovered, now) {
  const [cx, cy] = bedCenter(bed.id), bounce = bed.bounce > 0 ? Math.sin((1 - bed.bounce) * Math.PI) * 7 : 0;
  ctx.save(); ctx.translate(0, -bounce);
  ctx.beginPath(); ctx.moveTo(cx - 72, cy); ctx.lineTo(cx, cy - 35); ctx.lineTo(cx + 72, cy); ctx.lineTo(cx, cy + 35); ctx.closePath();
  ctx.fillStyle = '#4e3028'; ctx.fill(); ctx.lineWidth = hovered ? 4 : 2.5; ctx.strokeStyle = hovered ? P.gold : '#e08a60'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - 63, cy - 2); ctx.lineTo(cx, cy - 30); ctx.lineTo(cx + 63, cy - 2); ctx.lineTo(cx, cy + 27); ctx.closePath();
  const soil = ctx.createLinearGradient(cx, cy - 28, cx, cy + 27);
  soil.addColorStop(0, bed.fertility === 0 ? '#ba7051' : '#bd6847'); soil.addColorStop(1, '#7d402f');
  ctx.fillStyle = soil; ctx.fill();
  ctx.globalAlpha = 0.34;
  for (let i = 0; i < 5; i++) { ctx.strokeStyle = i < bed.moisture ? '#65bad0' : '#63362c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - 30 + i * 13, cy - 9); ctx.lineTo(cx - 17 + i * 13, cy + 2); ctx.stroke(); }
  ctx.globalAlpha = 1;
  if (bed.mulch) { ctx.strokeStyle = '#e0b26a'; ctx.lineWidth = 4; ctx.setLineDash([5,4]); ctx.beginPath(); ctx.moveTo(cx-46,cy); ctx.lineTo(cx+46,cy); ctx.stroke(); ctx.setLineDash([]); }
  if (bed.crop && bed.ready) {
    const glow = ctx.createRadialGradient(cx, cy - 22, 8, cx, cy - 22, 55);
    glow.addColorStop(0, 'rgba(246,199,93,.48)'); glow.addColorStop(1, 'rgba(246,199,93,0)');
    ctx.fillStyle = glow; ctx.fillRect(cx - 55, cy - 77, 110, 110);
    ctx.strokeStyle = P.gold; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(cx, cy - 4, 54, 24, 0, 0, Math.PI * 2); ctx.stroke();
  }
  if (bed.crop) drawPlant(ctx, bed, cx, cy - 10 - (bed.stage > 0 ? 1 : 0));
  if (bed.yellow && bed.crop) { ctx.fillStyle = 'rgba(245,217,88,.29)'; ctx.beginPath(); ctx.arc(cx, cy - 26, 25, 0, Math.PI * 2); ctx.fill(); }
  // Moisture and fertility chips are visible without stealing attention from foliage.
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = i < bed.moisture ? '#68cae4' : 'rgba(10,30,25,.48)'; ctx.beginPath(); ctx.arc(cx - 43 + i * 11, cy + 16, 3.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = i < bed.fertility ? '#d7ad64' : 'rgba(10,30,25,.48)'; ctx.beginPath(); ctx.arc(cx + 25 + i * 11, cy + 16, 3.3, 0, Math.PI * 2); ctx.fill();
  }
  if (bed.crop) {
    const stage = bed.ready ? 'RIPE' : ['SPROUT', 'GROWING', 'FLOWERING', 'FRUITING'][bed.stage];
    const text = `${CROPS[bed.crop].short.toUpperCase()} · ${stage}`;
    ctx.font = '900 11px "Trebuchet MS", system-ui, sans-serif';
    const width = ctx.measureText(text).width + 18;
    // Front-edge plaques leave the foliage, calendar and side panels clear.
    const x = Math.max(10, cx - width / 2);
    rounded(ctx, x, cy + 29, width, 23, 7, 'rgba(7,27,24,.91)', bed.ready ? P.gold : '#639b75', bed.ready ? 1.8 : 1);
    label(ctx, text, x + width / 2, cy + 41, 11, bed.ready ? '#ffe095' : '#e1f4e7', 900, 'center');
  }
  ctx.restore();
}

function drawPlant(ctx, bed, x, y) {
  const crop = CROPS[bed.crop], stage = bed.stage, color = crop.colors[stage];
  ctx.save(); ctx.translate(x, y); ctx.scale(1.4, 1.4);
  if (stage === 0) {
    ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 3); ctx.quadraticCurveTo(-3, -7, -2, -14); ctx.stroke();
    const leafWidth = crop.shape === 'chili' ? 6 : crop.shape === 'melon' ? 10 : 8;
    const leafHeight = crop.shape === 'leaf' ? 5.5 : 4;
    ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(-7, -13, leafWidth, leafHeight, -.55, 0, Math.PI * 2); ctx.ellipse(5, -17, leafWidth, leafHeight, .55, 0, Math.PI * 2); ctx.fill();
  } else {
    const leafCount = stage === 1 ? (crop.shape === 'melon' ? 6 : 5) : (crop.shape === 'chili' ? 6 : 7);
    for (let i = 0; i < leafCount; i++) {
      const angle = Math.PI * 2 * i / leafCount - Math.PI / 2;
      const base = stage === 1 ? 20 : 28;
      const rx = crop.shape === 'chili' ? base * .72 : crop.shape === 'melon' ? base * 1.12 : base;
      const ry = crop.shape === 'chili' ? (stage === 1 ? 14 : 21) : crop.shape === 'melon' ? (stage === 1 ? 10 : 13) : (stage === 1 ? 12 : 16);
      ctx.save(); ctx.translate(Math.cos(angle) * rx * .42, -6 + Math.sin(angle) * ry * .5); ctx.rotate(angle);
      ctx.fillStyle = i % 3 === 0 ? color : (stage === 3 ? '#287448' : '#348d4e');
      ctx.beginPath(); ctx.ellipse(0, 0, rx * .62, ry * .46, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(225,245,161,.53)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(9, 0); ctx.stroke(); ctx.restore();
    }
    ctx.strokeStyle = '#39864a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 3); ctx.lineTo(0, -21); ctx.stroke();
    if (stage === 2) {
      for (const [dx,dy] of [[-15,-20],[13,-25],[0,-34]]) {
        ctx.fillStyle = '#ffe59a'; ctx.beginPath(); ctx.arc(dx, dy, 5.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#d45f69'; ctx.beginPath(); ctx.arc(dx, dy, 2.2, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (stage >= 3) {
      if (crop.shape === 'melon') {
        ctx.fillStyle = '#a8d071'; ctx.beginPath(); ctx.ellipse(-3,-10,13,9,-.35,0,Math.PI*2); ctx.fill();
        ctx.strokeStyle = '#568c50'; ctx.lineWidth = 2; for (let k=-2;k<=2;k++) { ctx.beginPath(); ctx.moveTo(k*4-3,-17); ctx.lineTo(k*4+1,-3); ctx.stroke(); }
      } else if (crop.shape === 'chili') {
        for (const [dx,dy,tilt] of [[-12,-15,-.5],[7,-18,.45],[0,-2,.1]]) {
          ctx.save(); ctx.translate(dx,dy); ctx.rotate(tilt);
          ctx.fillStyle = '#ee573e'; ctx.beginPath(); ctx.moveTo(-4,-5); ctx.quadraticCurveTo(-8,3,0,10); ctx.quadraticCurveTo(8,3,4,-5); ctx.quadraticCurveTo(0,-10,-4,-5); ctx.fill();
          ctx.fillStyle = '#39824b'; ctx.beginPath(); ctx.moveTo(-3,-5); ctx.lineTo(0,-11); ctx.lineTo(4,-5); ctx.fill(); ctx.restore();
        }
      } else if (crop.shape === 'leaf') {
        for (const [dx,dy,angle] of [[-12,-12,-.6],[9,-17,.5],[1,-3,-.1]]) {
          ctx.save(); ctx.translate(dx,dy); ctx.rotate(angle); ctx.fillStyle = '#76d273';
          ctx.beginPath(); ctx.ellipse(0,0,9,5,0,0,Math.PI*2); ctx.fill(); ctx.strokeStyle = '#d2ec86'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-6,0); ctx.lineTo(7,0); ctx.stroke(); ctx.restore();
        }
      } else {
        ctx.fillStyle = '#ef654e';
        for (const [dx,dy,r] of [[-12,-12,7],[10,-18,8],[0,-3,7]]) { ctx.beginPath(); ctx.arc(dx,dy,r,0,Math.PI*2); ctx.fill(); }
        ctx.fillStyle = '#3d854a'; ctx.beginPath(); ctx.moveTo(7,-24); ctx.lineTo(11,-30); ctx.lineTo(13,-22); ctx.fill();
      }
    }
  }
  ctx.restore();
}

function drawToolbar(ctx, world) {
  rounded(ctx, 18, 632, 798, 70, 18, '#10362d', '#64a279', 2);
  const tools = [
    ['seed','SEED POUCH','1'], ['water','WATER CAN','W'], ['harvest','BASKET','H'], ['mulch','MULCH','M'], ['compost','COMPOST','C']
  ];
  tools.forEach(([key, name, hotkey], i) => {
    const x = 28 + i * 155, active = world.tool === key;
    rounded(ctx, x, 641, 145, 52, 11, active ? '#c25c40' : '#1a503c', active ? '#ffd27a' : '#3e7756', active ? 2.5 : 1.2);
    label(ctx, `${hotkey}  ${name}`, x + 72, 656, 11, P.white, 900, 'center');
    const hint = key === 'seed' ? CROPS[world.selectedCrop].short : key === 'water' ? 'pour & splash' : key === 'harvest' ? 'ripe crops' : key === 'mulch' ? 'storm shield' : 'soil boost';
    label(ctx, hint.toUpperCase(), x + 72, 678, 9, '#b5dab1', 800, 'center');
  });
  if (world.tool === 'seed') drawGhostPlant(ctx, world);
}

function drawGhostPlant(ctx, world) {
  if (world.hoverBed < 0 || world.beds[world.hoverBed]?.crop) return;
  const [x,y] = bedCenter(world.hoverBed);
  ctx.globalAlpha = .68; drawPlant(ctx, { crop: world.selectedCrop, stage: 0 }, x, y - 10); ctx.globalAlpha = 1;
  rounded(ctx, x - 65, y - 70, 130, 20, 8, '#10392d', '#86c98a');
  label(ctx, `PLANT ${CROPS[world.selectedCrop].short.toUpperCase()}`, x, y - 60, 9, P.paper, 900, 'center');
}

function drawHud(ctx, world) {
  ctx.fillStyle = '#0e2c25'; ctx.fillRect(840, 0, 440, HEIGHT);
  ctx.fillStyle = '#b4543c'; ctx.fillRect(840, 0, 12, HEIGHT);
  rounded(ctx, 865, 126, 390, 98, 17, '#174638', '#397458', 2);
  label(ctx, 'TERRACE PURSE', 884, 145, 11, '#9ed4ac', 900);
  label(ctx, `${world.coins}`, 882, 183, 36, P.gold, 900); label(ctx, 'COINS', 971, 185, 11, P.paper, 900);
  rounded(ctx, 1067, 140, 166, 68, 13, '#174638', '#397458', 1);
  label(ctx, 'SEASON SCORE', 1150, 158, 10, '#9ed4ac', 900, 'center');
  label(ctx, `${world.score}`, 1150, 186, 35, P.paper, 900, 'center');
  rounded(ctx, 865, 236, 390, 199, 17, '#174638', '#397458', 2);
  label(ctx, 'SEED SATCHEL', 884, 256, 15, P.paper, 900);
  const crops = Object.keys(CROPS);
  crops.forEach((key, i) => {
    const y = 282 + i * 34, chosen = world.selectedCrop === key && world.tool === 'seed';
    if (chosen) rounded(ctx, 877, y - 13, 361, 28, 8, '#285d43');
    label(ctx, `${i + 1}`, 892, y, 13, chosen ? P.gold : '#92c59c', 900, 'center');
    label(ctx, CROPS[key].short.toUpperCase(), 910, y, 12, P.paper, 900);
    label(ctx, `${world.seeds[key]} ×`, 1142, y, 16, P.gold, 900, 'right');
    label(ctx, `${world.harvest[key]}`, 1210, y, 18, '#a6d975', 900, 'right');
  });
  label(ctx, 'SEEDS', 1148, 419, 8, '#a6d3b0', 800, 'right');
  label(ctx, 'HARVEST', 1228, 419, 8, '#a6d3b0', 800, 'right');
  drawMarket(ctx, world);
  drawShop(ctx, world);
  const weather = world.weather[world.day - 1] ?? 'sun';
  const icon = weather === 'storm' ? 'ϟ' : weather === 'rain' ? '☂' : weather === 'cloud' ? '☁' : '☀';
  rounded(ctx, 865, 548, 157, 38, 12, '#174638', '#397458');
  label(ctx, `${icon}  ${weather.toUpperCase()}`, 944, 567, 15, weather.includes('rain') ? P.rain : P.gold, 900, 'center');
  rounded(ctx, 1031, 548, 224, 38, 12, '#b5543d', '#e38256', 1.5);
  label(ctx, world.day === 28 ? 'END SEASON' : 'END DAY  ·  SPACE', 1143, 567, 13, P.white, 900, 'center');
  if (world.toastTimer > 0) {
    rounded(ctx, 871, 597, 379, 31, 10, '#b5543d'); label(ctx, world.toast, 1060, 613, 12, P.white, 900, 'center');
  }
}

function drawMarket(ctx, world) {
  rounded(ctx, 865, 445, 390, 96, 16, '#174638', '#397458', 2);
  label(ctx, 'MARKET  /  DAILY ORDERS', 883, 462, 13, P.paper, 900);
  label(ctx, world.marketOpen ? 'CLOSE' : 'OPEN', 1224, 462, 9, P.gold, 900, 'right');
  for (let i = 0; i < world.orders.length; i++) {
    const order = world.orders[i], y = 484 + i * 19;
    label(ctx, order.done ? '✓' : '•', 886, y, 13, order.done ? P.lime : P.gold, 900);
    label(ctx, `${order.quantity} ${CROPS[order.crop].short}  →  ${order.reward}c`, 905, y, 11, order.done ? '#9cc3a3' : P.paper, 800);
    if (order.done) label(ctx, 'DONE', 1225, y, 9, P.lime, 900, 'right');
  }
  rounded(ctx, 1082, 517, 154, 18, 6, '#b4543c');
  label(ctx, 'SELL ALL HARVEST', 1159, 526, 8, P.white, 900, 'center');
}

function drawShop(ctx, world) {
  rounded(ctx, 865, 638, 390, 66, 15, '#174638', '#397458', 2);
  label(ctx, 'SEED SHOP', 883, 653, 10, '#9ed4ac', 900);
  Object.entries(CROPS).forEach(([key, crop], i) => {
    const x = 885 + i * 90, active = world.selectedCrop === key && world.tool === 'seed';
    rounded(ctx, x, 661, 83, 31, 8, active ? '#bd5a40' : '#20553e', active ? '#f2c46a' : '#397458', 1);
    label(ctx, `${crop.short} ${crop.seedPrice}c`, x + 41, 676, 10, P.paper, 900, 'center');
  });
}

function drawWeather(ctx, world, now) {
  const kind = world.weather[world.day - 1] ?? 'sun';
  if (kind !== 'rain' && kind !== 'storm') return;
  ctx.save(); ctx.strokeStyle = 'rgba(132,216,238,.58)'; ctx.lineWidth = 1.8;
  const count = kind === 'storm' ? 56 : 28;
  for (let i = 0; i < count; i++) {
    const x = (i * 137 + now * 0.16) % 830, y = (i * 83 + now * (kind === 'storm' ? .55 : .36)) % 630;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 14); ctx.stroke();
  }
  ctx.restore();
}

function drawEffects(ctx, world, now) {
  for (const particle of world.particles) {
    const life = Math.max(0, particle.life), alpha = Math.min(1, life / 20);
    ctx.globalAlpha = alpha; ctx.fillStyle = particle.color; ctx.beginPath(); ctx.arc(particle.x, particle.y, particle.size * alpha, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const float of world.floats) {
    ctx.globalAlpha = Math.min(1, float.life / 20); label(ctx, float.text, float.x, float.y - (40 - float.life) * 1.2, 16, float.color, 900, 'center');
  }
  ctx.globalAlpha = 1;
  if (world.tool === 'water' && world.hoverBed >= 0) {
    const [x,y] = bedCenter(world.hoverBed);
    const pouring = world.particles.some(particle => particle.life > 0);
    if (pouring) {
      ctx.save(); ctx.strokeStyle = '#83def0'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        ctx.beginPath(); ctx.moveTo(x + 27 + i * 2, y - 58);
        ctx.quadraticCurveTo(x + 14 + i * 3, y - 36, x - 6 + i * 7, y - 11); ctx.stroke();
      }
      ctx.restore();
    }
    ctx.save(); ctx.translate(x + 58, y - 70); ctx.rotate(-.35);
    // A warm hand grips the handle; the rose faces down toward the bed.
    ctx.strokeStyle = '#bc704c'; ctx.lineWidth = 13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(62, 9); ctx.lineTo(38, 3); ctx.stroke();
    rounded(ctx, -4, -7, 35, 24, 7, '#3a9abe', '#c0eff5', 2);
    ctx.beginPath(); ctx.arc(28, -4, 13, Math.PI * .68, Math.PI * 1.9); ctx.lineWidth = 6; ctx.strokeStyle = '#9ce1ee'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-1, 7); ctx.lineTo(-25, 13); ctx.lineWidth = 7; ctx.strokeStyle = '#3a9abe'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-28, 8); ctx.lineTo(-24, 19); ctx.lineWidth = 4; ctx.strokeStyle = '#c0eff5'; ctx.stroke();
    ctx.restore();
  }
}

function drawSummary(ctx, world) {
  if (world.ended) {
    // The season's results sit below the last terrace, keeping all twelve beds in view.
    rounded(ctx, 18, 568, 798, 56, 13, '#10372f', '#7fb683', 2);
    label(ctx, 'THE TERRACE REMEMBERS', 32, 584, 14, P.gold, 900);
    label(ctx, 'FINAL SEASON SCORE', 32, 608, 10, '#a3d6a6', 900);
    label(ctx, `${world.finalScore ?? world.score}`, 299, 598, 35, '#e1f4e7', 900, 'center');
    label(ctx, 'SEASON HARVEST', 366, 584, 10, '#a3d6a6', 900);
    Object.entries(world.harvested).forEach(([key, count], i) => {
      label(ctx, `${CROPS[key].short.toUpperCase()} ${count}`, 366 + i * 111, 607, 10, '#e1f4e7', 900);
    });
    return;
  }
  ctx.fillStyle = 'rgba(5,22,19,.56)'; ctx.fillRect(0, 113, 840, 607);
  rounded(ctx, 222, 207, 455, 360, 25, '#10372f', '#7fb683', 3);
  const final = world.ended;
  label(ctx, final ? 'THE TERRACE REMEMBERS' : 'DAY WRAPPED', 450, 245, 21, P.gold, 900, 'center');
  if (final) {
    label(ctx, `${world.finalScore ?? world.score}`, 450, 302, 46, P.paper, 900, 'center');
    label(ctx, 'FINAL SEASON SCORE', 450, 338, 12, '#a3d6a6', 900, 'center');
    let y = 382;
    for (const [key, count] of Object.entries(world.harvested)) { label(ctx, `${CROPS[key].short} harvested`, 295, y, 13); label(ctx, `${count}`, 611, y, 15, P.gold, 900, 'right'); y += 26; }
    label(ctx, 'A hillside made bright by your hands.', 450, 530, 13, '#acd2af', 700, 'center');
  } else if (world.summary) {
    const { weather, grown, ready, flooded, orderPaid, earned } = world.summary;
    label(ctx, `${weather.toUpperCase()}  ·  ${grown.length} bed${grown.length === 1 ? '' : 's'} grew`, 450, 294, 15, P.paper, 900, 'center');
    label(ctx, `${ready.length} crop${ready.length === 1 ? '' : 's'} ready to pick`, 450, 335, 20, P.lime, 900, 'center');
    if (flooded.length) label(ctx, `${flooded.length} terrace${flooded.length === 1 ? '' : 's'} flooded · mulch shields next time`, 450, 375, 12, P.coral, 800, 'center');
    else label(ctx, orderPaid ? `Orders delivered · +${orderPaid}c` : earned ? `Harvest sales +${earned}c` : 'Your garden rests between showers', 450, 375, 13, P.gold, 800, 'center');
    label(ctx, world.day >= 28 ? 'SEASON COMPLETE' : 'CLICK TO BEGIN THE NEXT MORNING', 450, 483, 12, '#a7dbb2', 900, 'center');
    rounded(ctx, 353, 510, 194, 37, 11, '#b9553b'); label(ctx, world.day >= 28 ? 'SEE SEASON SCORE' : 'NEXT MORNING  →', 450, 529, 13, P.white, 900, 'center');
  }
}

export function buttonAt(x, y) {
  if (x >= 1031 && x <= 1255 && y >= 548 && y <= 586) return 'end-day';
  if (x >= 1082 && x <= 1236 && y >= 517 && y <= 535) return 'sell-all';
  if (x >= 865 && x <= 1255 && y >= 445 && y <= 541) return y < 477 ? 'market-toggle' : `order-${Math.min(1, Math.max(0, Math.floor((y - 477) / 19)))}`;
  if (x >= 865 && x <= 1255 && y >= 638 && y <= 704) return `shop-${Math.min(3, Math.max(0, Math.floor((x - 883) / 90)))}`;
  if (x >= 18 && x <= 816 && y >= 632 && y <= 704) return `tool-${Math.min(4, Math.max(0, Math.floor((x - 28) / 155)))}`;
  if (x >= 877 && x <= 1238 && y >= 269 && y < 415) return `crop-${Math.min(3, Math.floor((y - 269) / 34))}`;
  return '';
}

