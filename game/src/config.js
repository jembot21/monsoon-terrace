export const WIDTH = 1280;
export const HEIGHT = 720;

export const PALETTE = {
  ink: '#102d25', forest: '#123b30', leaf: '#246246', bright: '#6dc07b', lime: '#b6d760',
  clay: '#bb553a', clayLight: '#e48255', clayDark: '#71362e', rain: '#64c2df', rainDeep: '#247d9c',
  paper: '#fff1d0', gold: '#f6c75d', coral: '#f08c68', white: '#fff8e8', shadow: '#071b18'
};

export const CROPS = {
  spinach: { name: 'River Spinach', short: 'Spinach', days: 3, seedPrice: 4, sellPrice: 12, colors: ['#78ce7c','#39a85d','#f3d46d','#5cbd63'], shape: 'leaf', week: 0 },
  chili: { name: 'Ember Chili', short: 'Chili', days: 5, seedPrice: 7, sellPrice: 20, colors: ['#81cb66','#368747','#f5b84b','#ef6041'], shape: 'chili', week: 1 },
  tomato: { name: 'Sun Tomato', short: 'Tomato', days: 6, seedPrice: 9, sellPrice: 28, colors: ['#8ad174','#268149','#f2c45a','#ed654b'], shape: 'tomato', week: 1 },
  melon: { name: 'Moon Melon', short: 'Melon', days: 8, seedPrice: 13, sellPrice: 42, colors: ['#76c783','#248454','#f2d674','#8cce79'], shape: 'melon', week: 3 },
  carrot: { name: 'Emberroot Carrot', short: 'Carrot', days: 4, seedPrice: 5, sellPrice: 16, colors: ['#9cde65','#348746','#ffc34e','#ff8739'], shape: 'root', week: 0 },
  onion: { name: 'Pearl Onion', short: 'Onion', days: 4, seedPrice: 5, sellPrice: 15, colors: ['#85d9a0','#287e5b','#d888f0','#be70db'], shape: 'bulb', week: 0 },
  potato: { name: 'Dusk Potato', short: 'Potato', days: 5, seedPrice: 6, sellPrice: 18, colors: ['#9bd67b','#35774d','#ed9db2','#c6837a'], shape: 'tuber', week: 1 },
  cucumber: { name: 'Rain Cucumber', short: 'Cucumber', days: 5, seedPrice: 7, sellPrice: 21, colors: ['#63d9ad','#217a67','#ffe45e','#35bf86'], shape: 'creeper', week: 1 },
  beans: { name: 'Runner Beans', short: 'Beans', days: 6, seedPrice: 8, sellPrice: 24, colors: ['#91d77b','#33854d','#c27bf2','#a9da5e'], shape: 'vine', week: 1 },
  berry: { name: 'Bramble Berry', short: 'Berry', days: 6, seedPrice: 11, sellPrice: 36, colors: ['#7ed59b','#25674e','#f77ac5','#ed459d'], shape: 'bush', week: 2 },
  eggplant: { name: 'Night Eggplant', short: 'Eggplant', days: 7, seedPrice: 10, sellPrice: 30, colors: ['#9bd982','#36784d','#d695f4','#8544c5'], shape: 'gourd', week: 2 },
  corn: { name: 'Highsun Corn', short: 'Corn', days: 7, seedPrice: 10, sellPrice: 32, colors: ['#bcdf71','#52974e','#ffda6a','#ffc546'], shape: 'stalk', week: 1 },
  sunflower: { name: 'Giant Sunflower', short: 'Sunflower', days: 8, seedPrice: 12, sellPrice: 40, colors: ['#a3d96a','#40884a','#ffe067','#f5b72f'], shape: 'flower', week: 2 },
  pumpkin: { name: 'Harvest Pumpkin', short: 'Pumpkin', days: 9, seedPrice: 14, sellPrice: 48, colors: ['#8cd075','#277e51','#ffcb53','#f0782c'], shape: 'gourd', week: 3 }
};

export const WEEKS = ['Spring Rains', 'High Sun', 'First Storms', 'Harvest Moon'];
export const WEEK_TAGS = ['RAINS', 'SUN', 'STORM', 'MOON'];
export const QUESTS = [
  { id: 'plant', label: 'Plant 10 crops', metric: 'planted', target: 10, reward: 30 },
  { id: 'harvest', label: 'Harvest 8 ripe crops', metric: 'harvested', target: 8, reward: 40 },
  { id: 'earn', label: 'Earn 250c at the market', metric: 'earned', target: 250, reward: 50 }
];
export const WEATHER = [
  { name: 'sun', icon: '☀', weight: 0.35 }, { name: 'cloud', icon: '☁', weight: 0.28 },
  { name: 'rain', icon: '☂', weight: 0.25 }, { name: 'storm', icon: 'ϟ', weight: 0.12 }
];
export const TOOLS = ['seed', 'water', 'harvest', 'mulch', 'compost'];
