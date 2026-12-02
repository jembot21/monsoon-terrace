import { CROPS, HEIGHT, PALETTE as P, WEEKS, WEEK_TAGS, WIDTH } from './config.js';
import { questProgress } from './market.js';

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
  const startX = 38, cellW = 42.6;
  for (let week = 0; week < 4; week++) {
    const names = WEEKS[week];
    label(ctx, names.toUpperCase(), startX + (week * 7 + 3.5) * cellW, 31, 11, '#9dd4ad', 800, 'center');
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
    label(ctx, 'NEXT 3 · FORECAST', forecastX + 62, 112, 11, '#e6faff', 900, 'center');
  }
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
  // Fixed index arithmetic dresses the terrace fronts without consuming game RNG.
  for (let i = 0; i < 36; i++) {
    const row = Math.floor(i / 12), x = 24 + (i * 61 % 700), y = 337 + row * 134 - x * .067;
    ctx.strokeStyle = '#79a85c'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x - 4, y - 6); ctx.lineTo(x, y); ctx.lineTo(x + 4, y - 8); ctx.stroke();
    ctx.fillStyle = [P.gold, '#f28c9f', '#a386e1'][i % 3];
    ctx.beginPath(); ctx.arc(x + 5, y - 5, 2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#855238'; ctx.fillRect(772, 174, 5, 42);
  rounded(ctx, 722, 154, 100, 29, 4, '#935338', '#dba16c', 2);
  label(ctx, 'MARKET →', 772, 169, 12, P.gold, 900, 'center');
  label(ctx, 'MONSOON TERRACE', 30, 132, 21, P.gold, 900);
  label(ctx, '14 CROPS · PRICES · QUESTS', 30, 155, 11, '#cae7b7', 800);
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
  } else if (['root', 'bulb', 'tuber', 'creeper', 'vine', 'bush', 'gourd', 'stalk', 'flower'].includes(crop.shape)) {
    drawNewCrop(ctx, bed, crop);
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

function drawNewCrop(ctx, bed, crop) {
  const stage = bed.stage, [light, dark, bloom, fruit] = crop.colors;
  const ellipse = (x, y, rx, ry, fill, angle = 0) => {
    ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2); ctx.fill();
  };
  const stem = (x, y, xx, yy, color = dark, width = 3) => {
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(xx, yy); ctx.stroke();
  };
  const flower = (x, y, r) => {
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      ellipse(x + Math.cos(a) * r, y + Math.sin(a) * r, r * .6, r * .4, bloom, a);
    }
    ellipse(x, y, r * .62, r * .62, '#733e2b');
  };
  const height = 16 + stage * 9;
  switch (crop.shape) {
    case 'root':
    case 'bulb':
      for (let i = -2; i <= 2; i++) {
        stem(i * 3, -2, i * 8, -height + Math.abs(i) * 4, i % 2 ? light : dark, crop.shape === 'root' ? 4 : 2.5);
        if (crop.shape === 'root') ellipse(i * 7, -height + Math.abs(i) * 5, 4, 10, light, i * .3);
      }
      if (stage >= 2) {
        if (crop.shape === 'root') {
          for (const x of [-10, 6]) {
            ctx.fillStyle = stage === 3 ? fruit : bloom;
            ctx.beginPath(); ctx.moveTo(x - 6, -5); ctx.quadraticCurveTo(x, -13, x + 7, -4); ctx.lineTo(x + 1, 13); ctx.closePath(); ctx.fill();
            stem(x - 3, 1, x + 3, 1, '#ba4f2c', 1);
          }
        } else {
          ellipse(0, -1, 12 + stage, 10 + stage, stage === 3 ? fruit : '#8e5aab');
          for (let i = -1; i <= 1; i++) stem(i * 5, -11, i * 7, 8, '#e0a2ed', 1);
        }
      }
      break;
    case 'tuber':
    case 'bush':
      for (let i = 0; i < 5; i++) {
        const x = (i - 2) * 9, y = -12 - Math.sin(i * 1.5) * 8;
        stem(0, 4, x, y);
        ellipse(x, y, 8 + stage, 5 + stage * 2, i % 2 ? dark : light);
      }
      if (stage >= 2) for (let i = 0; i < (crop.shape === 'bush' ? 9 : 3); i++) {
        const x = (i * 13 % 39) - 19, y = crop.shape === 'bush' ? -9 - (i * 7 % 24) : 4 + i % 2 * 3;
        ellipse(x, y, crop.shape === 'bush' ? 3.5 : 8, crop.shape === 'bush' ? 3.5 : 5, stage === 3 ? fruit : bloom, -.2);
        if (crop.shape === 'tuber') ellipse(x + 2, y - 1, 1, 1, '#764a46');
      }
      break;
    case 'vine':
    case 'creeper':
      for (const x of [-19, 19]) stem(x, 5, x, -height - 7, '#c69a65', 2);
      for (let i = 0; i < stage + 1; i++) stem(-19, -i * 13 - 6, 19, -i * 13 - 6, '#a47b53', 1.5);
      for (let i = 0; i < stage * 3 + 1; i++) {
        const x = i % 2 ? 12 : -12, y = -4 - i * 4;
        stem(-x, y + 7, x, y - 3); ellipse(x, y - 3, 9, 5, i % 2 ? dark : light, x * .035);
        if (stage >= 2 && i % 2) {
          if (stage === 2) flower(x - 4, y + 4, 3);
          else ellipse(x - 4, y + 8, crop.shape === 'vine' ? 3 : 5, 11, fruit, .2);
        }
      }
      break;
    case 'gourd':
      stem(-27, 4, 26, -2, dark, 4);
      for (const x of [-23, -11, 16, 27]) ellipse(x, -9, 10, 6, x < 0 ? light : dark, x * .025);
      if (stage === 2) { flower(-12, -12, 4); flower(13, -7, 4); }
      if (stage === 3) {
        const eggplant = bed.crop === 'eggplant';
        ellipse(0, -6, eggplant ? 10 : 20, eggplant ? 20 : 15, fruit, eggplant ? -.4 : 0);
        if (!eggplant) for (const x of [-11, 0, 11]) {
          ctx.strokeStyle = '#b94b25'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(x * .5, -6, 7, 14, 0, -1.4, 1.4); ctx.stroke();
        }
        stem(0, -22, 3, -29, light, 4);
        if (eggplant) ellipse(-3, -9, 2, 9, '#ba7ce8', -.4);
      }
      break;
    case 'stalk':
    case 'flower':
      stem(0, 6, 0, -height - 7, dark, 4);
      for (let i = 0; i < stage + 1; i++) {
        const side = i % 2 ? -1 : 1, y = -5 - i * 10;
        ellipse(side * 10, y, 16, 5, i % 2 ? dark : light, -side * .65);
      }
      if (crop.shape === 'flower' && stage >= 2) flower(0, -height - 7, stage === 3 ? 13 : 9);
      if (crop.shape === 'stalk' && stage >= 2) {
        for (const x of [-9, 9]) {
          ellipse(x, -18, 5, stage === 3 ? 13 : 8, stage === 3 ? fruit : light, x * .03);
          if (stage === 3) for (let k = 0; k < 4; k++) stem(x - 3, -26 + k * 5, x + 3, -26 + k * 5, '#e39d2b', 1);
        }
        for (const x of [-7, 0, 7]) stem(0, -height, x, -height - 10, bloom, 2);
      }
      break;
  }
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
    label(ctx, hint.toUpperCase(), x + 72, 678, 11, '#b5dab1', 800, 'center');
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
  rounded(ctx, 865, 120, 390, 68, 13, '#174638', '#397458', 2);
  label(ctx, 'PURSE', 880, 135, 11, '#9ed4ac');
  label(ctx, `${world.coins}c`, 880, 164, 30, P.gold, 900);
  label(ctx, 'SEASON SCORE', 1052, 135, 11, '#9ed4ac');
  label(ctx, `${world.score}`, 1052, 164, 32, P.white, 900);
  label(ctx, `DAY ${world.day}/28`, 1240, 134, 12, P.coral, 900, 'right');
  rounded(ctx, 1165, 148, 79, 28, 7, '#b5543d', '#e38256');
  label(ctx, world.day === 28 ? 'END SEASON' : 'END DAY', 1204, 156, 11, P.white, 900, 'center');
  label(ctx, 'SPACE', 1204, 169, 11, P.white, 800, 'center');
  drawShop(ctx, world);
  drawMarket(ctx, world);
  rounded(ctx, 18, 570, 798, 54, 12, '#10372f', '#397458', 2);
  label(ctx, 'FESTIVAL QUESTS', 31, 582, 11, P.gold, 900);
  world.quests.forEach((quest, i) => {
    const x = 31 + i * 262, progress = questProgress(world, quest);
    label(ctx, `${quest.done ? '✓ ' : ''}${quest.label}`, x, 599, 11, quest.done ? P.gold : P.paper);
    label(ctx, `${progress}/${quest.target}  +${quest.reward}c`, x + 242, 582, 11, quest.done ? P.gold : '#b9dfb5', 800, 'right');
    rounded(ctx, x, 612, 242, 4, 2, '#0b2b24');
    rounded(ctx, x, 612, Math.max(1, 242 * Math.min(1, progress / quest.target)), 4, 2, quest.done ? P.gold : '#6eb978');
  });
  drawBasket(ctx, world);
  if (world.toastTimer > 0) {
    rounded(ctx, 370, 121, 445, 25, 8, '#b5543d'); label(ctx, world.toast, 592, 134, 12, P.white, 900, 'center');
  }
}

function drawMarket(ctx, world) {
  rounded(ctx, 865, 398, 390, 130, 12, '#174638', world.marketOpen ? P.gold : '#397458', 2);
  label(ctx, 'MARKET ORDERS', 880, 413, 13, P.paper, 900);
  label(ctx, world.marketOpen ? 'MARKET OPEN' : 'CLICK TO FILL', 1240, 413, 11, P.gold, 900, 'right');
  for (let i = 0; i < world.orders.length; i++) {
    const order = world.orders[i], y = 438 + i * 24;
    const ready = !order.done && world.harvest[order.crop] >= order.quantity;
    if (ready || order.done) rounded(ctx, 875, y - 10, 370, 21, 5, order.done ? '#225c43' : '#3a6342', ready ? P.gold : null);
    label(ctx, `${order.done ? '✓' : ready ? '◆' : '•'} ${CROPS[order.crop].short} ×${order.quantity}`, 882, y, 12, order.done ? P.lime : P.paper);
    label(ctx, `due D${order.dueDay}`, 1035, y, 11, '#b5d9b9');
    label(ctx, `have ${world.harvest[order.crop]}/${order.quantity}`, 1148, y, 11, ready ? P.gold : '#b5d9b9', 800, 'right');
    label(ctx, `${order.reward}c`, 1237, y, 12, P.gold, 900, 'right');
  }
}

function drawShop(ctx, world) {
  rounded(ctx, 865, 195, 390, 196, 12, '#174638', '#397458', 2);
  label(ctx, 'SEED CATALOG', 880, 210, 13, P.gold, 900);
  label(ctx, 'SELECT ROW · + BUY', 1240, 210, 11, '#b8dab8', 800, 'right');
  Object.entries(CROPS).forEach(([key, crop], i) => {
    const x = 875 + Math.floor(i / 7) * 188, y = 234 + i % 7 * 23, active = world.selectedCrop === key;
    if (active) rounded(ctx, x, y - 11, 180, 23, 4, '#874c35', P.gold);
    label(ctx, `${crop.short} ${crop.days}d`, x + 4, y - 5, 11, P.paper, 900);
    label(ctx, `${crop.seedPrice}→${crop.sellPrice}c · ${WEEK_TAGS[crop.week]}`, x + 4, y + 7, 11, '#b8dcb4', 700);
    label(ctx, `${world.seeds[key]} +`, x + 173, y, 12, P.gold, 900, 'right');
  });
}

function drawBasket(ctx, world) {
  const entries = Object.entries(CROPS).filter(([key]) => world.harvest[key] > 0);
  const total = entries.reduce((sum, [key, crop]) => sum + world.harvest[key] * crop.sellPrice, 0);
  const x = 865, y = 535, w = 390, h = 170;
  rounded(ctx, x, y, w, h, 12, '#174638', '#6c9b63', 2);
  label(ctx, `HARVEST BASKET ${total}c`, x + 12, y + 15, 13, P.gold, 900);
  label(ctx, 'SELL ALL →', x + w - 12, y + 15, 11, P.white, 900, 'right');
  entries.forEach(([key, crop], i) => {
    const xx = x + 13 + i % 2 * (w / 2), yy = y + 39 + Math.floor(i / 2) * 20;
    ctx.fillStyle = crop.colors[3]; ctx.beginPath(); ctx.arc(xx, yy, 3, 0, Math.PI * 2); ctx.fill();
    label(ctx, `${crop.short} ×${world.harvest[key]}`, xx + 8, yy, 11, P.paper);
    label(ctx, `${world.harvest[key] * crop.sellPrice}c`, xx + w / 2 - 24, yy, 11, '#b8dcb4', 800, 'right');
  });
  if (!entries.length) label(ctx, 'Pick ripe crops to fill your basket.', x + 12, y + 42, 12, '#b8dcb4');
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
  if ((world.tool === 'water' && world.hoverBed >= 0) || world.splashBed !== undefined) {
    const [x,y] = bedCenter(world.splashBed ?? world.hoverBed);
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
    rounded(ctx, 18, 632, 798, 70, 13, '#10372f', '#7fb683', 2);
    const entries = Object.entries(world.harvested);
    const total = entries.reduce((sum, [, count]) => sum + count, 0);
    const [best, count] = entries.reduce((a, b) => a[1] * CROPS[a[0]].sellPrice >= b[1] * CROPS[b[0]].sellPrice ? a : b);
    label(ctx, 'THE TERRACE REMEMBERS', 32, 647, 14, P.gold, 900);
    label(ctx, 'FINAL SEASON SCORE', 32, 684, 11, '#a3d6a6', 900);
    label(ctx, `${world.finalScore ?? world.score}`, 310, 676, 35, '#e1f4e7', 900, 'center');
    label(ctx, `TOTAL HARVESTED  ${total}`, 410, 649, 12, P.paper);
    label(ctx, `ORDERS FULFILLED  ${world.fulfilled}`, 410, 672, 12, P.paper);
    label(ctx, `BEST SELLER · ${CROPS[best].short}`, 615, 649, 12, P.gold);
    label(ctx, `${count} harvested · ${count * CROPS[best].sellPrice}c`, 615, 672, 12, P.paper);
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
  if (x >= 1165 && x <= 1244 && y >= 148 && y <= 176) return 'end-day';
  if (x >= 1160 && x <= 1250 && y >= 540 && y <= 563) return 'sell-all';
  if (x >= 875 && x <= 1245 && y >= 398 && y < 426) return 'market-toggle';
  if (x >= 875 && x <= 1245 && y >= 428 && y < 522) return `order-${Math.min(3, Math.floor((y - 428) / 24))}`;
  if (x >= 875 && x < 1243 && y >= 223 && y < 384) {
    const column = x >= 1063 ? 1 : 0, index = column * 7 + Math.floor((y - 223) / 23);
    return `${x - (875 + column * 188) >= 150 ? 'shop' : 'crop'}-${index}`;
  }
  if (x >= 18 && x <= 816 && y >= 632 && y <= 704) return `tool-${Math.min(4, Math.max(0, Math.floor((x - 28) / 155)))}`;
  return '';
}

