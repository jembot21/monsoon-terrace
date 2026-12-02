export const WIDTH = 1280;
export const HEIGHT = 720;

export const PALETTE = {
  ink: '#102d25', forest: '#123b30', leaf: '#246246', bright: '#6dc07b', lime: '#b6d760',
  clay: '#bb553a', clayLight: '#e48255', clayDark: '#71362e', rain: '#64c2df', rainDeep: '#247d9c',
  paper: '#fff1d0', gold: '#f6c75d', coral: '#f08c68', white: '#fff8e8', shadow: '#071b18'
};

export const CROPS = {
  spinach: { name: 'River Spinach', short: 'Spinach', days: 3, seedPrice: 4, sellPrice: 12, colors: ['#78ce7c','#39a85d','#f3d46d','#5cbd63'], shape: 'leaf' },
  chili: { name: 'Ember Chili', short: 'Chili', days: 5, seedPrice: 7, sellPrice: 20, colors: ['#81cb66','#368747','#f5b84b','#ef6041'], shape: 'chili' },
  tomato: { name: 'Sun Tomato', short: 'Tomato', days: 6, seedPrice: 9, sellPrice: 28, colors: ['#8ad174','#268149','#f2c45a','#ed654b'], shape: 'tomato' },
  melon: { name: 'Moon Melon', short: 'Melon', days: 8, seedPrice: 13, sellPrice: 42, colors: ['#76c783','#248454','#f2d674','#8cce79'], shape: 'melon' }
};

export const WEEKS = ['Spring Rains', 'High Sun', 'First Storms', 'Harvest Moon'];
export const WEATHER = [
  { name: 'sun', icon: '☀', weight: 0.35 }, { name: 'cloud', icon: '☁', weight: 0.28 },
  { name: 'rain', icon: '☂', weight: 0.25 }, { name: 'storm', icon: 'ϟ', weight: 0.12 }
];
export const TOOLS = ['seed', 'water', 'harvest', 'mulch', 'compost'];
