export type PlanetTextureStyle =
  | 'cyber-volcanic'
  | 'circuit-ecumenopolis'
  | 'bioluminescent-coral'
  | 'pelagic-hydro'
  | 'crystalline-terran'
  | 'banded-gas-giant'
  | 'emerald-marble';

export interface ProjectPlanet {
  id: string;
  planetNumber: string;
  codeName: string;
  displayName: string;
  url: string;
  theme: string;
  description: string;
  textureStyle: PlanetTextureStyle;
  primaryColor: string;
  secondaryColor: string;
  atmosphereColor: string;
  accentHex: number;
  orbitRadius: number;
  orbitSpeed: number;
  initialAngle: number;
  orbitInclination: number;
  planetRadius: number;
  axialTilt: number;
  hasRings: boolean;
  ringColor?: string;
  ringTilt?: number;
  moonCount: number;
  hasCloudLayer: boolean;
  hasSatellite: boolean;
}

export interface TechSkill {
  id: string;
  name: string;
  role: string;
  accent: string;
  glow: string;
}

export const DEVELOPER_PROFILE = {
  fullName: "Ne'matov Islomjon",
  upperName: "NE'MATOV ISLOMJON",
  title: 'FULL STACK DEVELOPER',
  greeting: 'SALOM, MEN ISLOMJONMAN',
  subGreeting: "Men Ne'matov Islomjon.",
  heroBio:
    "Men raqamli olamda g‘oyalarni zamonaviy texnologiyalar yordamida hayotga tatbiq etuvchi Full Stack dasturchiman. Har bir loyiham — yangi kashfiyot, har bir kodim — kelajak sari tashlangan qadam.",
  aboutTitle: 'WHO IS ISLOMJON?',
  aboutIntro:
    "Men Ne'matov Islomjon — zamonaviy web texnologiyalar yordamida raqamli mahsulotlar yaratuvchi Full Stack dasturchiman.",
  availability: 'AVAILABLE FOR CREATIVE PROJECTS',
  contactTitle: "LET'S CREATE SOMETHING AMAZING",
  contactSubtitle: 'Yangi g‘oyalar va qiziqarli loyihalar ustida ishlashga doimo tayyorman.',
  contactEmail: 'islomjonnematov743@gmail.com',
  brandMotto: 'NOT JUST A PORTFOLIO. AN ENTIRE UNIVERSE OF MY WORK.',
};

export const PROJECT_PLANETS: ProjectPlanet[] = [
  {
    id: 'oyin-islomjon',
    planetNumber: 'PLANET 01',
    codeName: 'GAME UNIVERSE',
    displayName: "O'yin Islomjon",
    url: 'http://oyin-islomjon.netlify.app/',
    theme: 'Gaming and interactive entertainment.',
    description:
      "O'yinlar va interaktiv ko'ngilochar web-platforma. Foydalanuvchilarga dinamik interfeys va qiziqarli o'yin muhitini taqdim etuvchi loyiha.",
    textureStyle: 'cyber-volcanic',
    primaryColor: '#0f172a',
    secondaryColor: '#00e5ff',
    atmosphereColor: '#22d3ee',
    accentHex: 0x00e5ff,
    orbitRadius: 15,
    orbitSpeed: 0.085,
    initialAngle: 0.35,
    orbitInclination: 0.04,
    planetRadius: 1.55,
    axialTilt: 0.22,
    hasRings: false,
    moonCount: 2,
    hasCloudLayer: false,
    hasSatellite: true,
  },
  {
    id: 'barcha-kodlar',
    planetNumber: 'PLANET 02',
    codeName: 'CODE GALAXY',
    displayName: 'Barcha Kodlar',
    url: 'https://barcha-kodlar.netlify.app/',
    theme: 'Programming and code collection.',
    description:
      "Dasturlash va foydali kodlar to'plamiga bag'ishlangan web-manba. Turli dasturlash yechimlari va amaliy namunalarni bir joyda jamlagan platforma.",
    textureStyle: 'circuit-ecumenopolis',
    primaryColor: '#09152b',
    secondaryColor: '#38bdf8',
    atmosphereColor: '#0ea5e9',
    accentHex: 0x38bdf8,
    orbitRadius: 22,
    orbitSpeed: 0.068,
    initialAngle: 1.45,
    orbitInclination: -0.05,
    planetRadius: 1.85,
    axialTilt: 0.14,
    hasRings: true,
    ringColor: '#38bdf8',
    ringTilt: 0.35,
    moonCount: 1,
    hasCloudLayer: false,
    hasSatellite: false,
  },
  {
    id: 'lucky-seahorse',
    planetNumber: 'PLANET 03',
    codeName: 'LUCKY WORLD',
    displayName: 'Lucky Seahorse',
    url: 'http://lucky-seahorse-64a554.netlify.app/',
    theme: 'Interactive web experience.',
    description:
      "Noyob vizual uslub va interaktiv web tajribaga asoslangan ijodiy web-loyiha. Zamonaviy sahifa dinamikasi va estetik uyg'unlik namunasi.",
    textureStyle: 'bioluminescent-coral',
    primaryColor: '#0d2b3e',
    secondaryColor: '#2dd4bf',
    atmosphereColor: '#14b8a6',
    accentHex: 0x2dd4bf,
    orbitRadius: 29,
    orbitSpeed: 0.054,
    initialAngle: 2.55,
    orbitInclination: 0.06,
    planetRadius: 1.65,
    axialTilt: 0.3,
    hasRings: true,
    ringColor: '#5eead4',
    ringTilt: -0.25,
    moonCount: 1,
    hasCloudLayer: true,
    hasSatellite: false,
  },
  {
    id: 'gidroenergetika',
    planetNumber: 'PLANET 04',
    codeName: 'HYDRO ENERGY',
    displayName: 'Gidroenergetika',
    url: 'https://gidroenergetika-islomjon.netlify.app/',
    theme: 'Hydroelectric engineering and educational content.',
    description:
      "Gidroenergetika sohasi va muhandislik bilimlariga bag'ishlangan ta'limiy web-platforma. Suv energetikasi tizimlari haqida tizimli ma'lumotlarni taqdim etadi.",
    textureStyle: 'pelagic-hydro',
    primaryColor: '#082f49',
    secondaryColor: '#60a5fa',
    atmosphereColor: '#3b82f6',
    accentHex: 0x60a5fa,
    orbitRadius: 36,
    orbitSpeed: 0.044,
    initialAngle: 3.65,
    orbitInclination: -0.03,
    planetRadius: 2.05,
    axialTilt: 0.18,
    hasRings: false,
    moonCount: 2,
    hasCloudLayer: true,
    hasSatellite: true,
  },
  {
    id: '38-guruh',
    planetNumber: 'PLANET 05',
    codeName: 'GROUP 38',
    displayName: '38-Guruh',
    url: 'https://38-guruh-nematov-islomjon.netlify.app/',
    theme: 'Educational and academic website.',
    description:
      "Akademik va o'quv jarayonlari uchun yaratilgan maxsus guruh web-sayti. Talabalar hamjamiyati va ta'limiy ma'lumotlarni qulay tarzda aks ettiradi.",
    textureStyle: 'crystalline-terran',
    primaryColor: '#1e1b4b',
    secondaryColor: '#818cf8',
    atmosphereColor: '#6366f1',
    accentHex: 0x818cf8,
    orbitRadius: 43,
    orbitSpeed: 0.037,
    initialAngle: 4.7,
    orbitInclination: 0.05,
    planetRadius: 1.75,
    axialTilt: 0.25,
    hasRings: true,
    ringColor: '#a5b4fc',
    ringTilt: 0.42,
    moonCount: 1,
    hasCloudLayer: true,
    hasSatellite: false,
  },
  {
    id: 'talabaga-yordam',
    planetNumber: 'PLANET 06',
    codeName: 'STUDENT HELPER',
    displayName: 'Talabaga Yordam',
    url: 'https://talabaga-yordam.netlify.app/',
    theme: 'Student productivity and educational assistance.',
    description:
      "Talabalarning kundalik o'quv samaradorligini oshirish va ta'limiy yordam ko'rsatishga yo'naltirilgan qulay web-platforma.",
    textureStyle: 'banded-gas-giant',
    primaryColor: '#1f2937',
    secondaryColor: '#f59e0b',
    atmosphereColor: '#fbbf24',
    accentHex: 0xf59e0b,
    orbitRadius: 51,
    orbitSpeed: 0.03,
    initialAngle: 5.55,
    orbitInclination: -0.04,
    planetRadius: 2.35,
    axialTilt: 0.12,
    hasRings: false,
    moonCount: 3,
    hasCloudLayer: false,
    hasSatellite: false,
  },
  {
    id: 'dinshunoslik',
    planetNumber: 'PLANET 07',
    codeName: 'DINSHUNOSLIK',
    displayName: 'Dinshunoslik',
    url: 'https://dinshunoslik-38-guruh-islomjon.netlify.app/',
    theme: 'Educational information website.',
    description:
      "Dinshunoslik faniga oid o'quv materiallari va ma'rifiy ma'lumotlarni tartibli va tushunarli ko'rinishda taqdim etuvchi axborot sayti.",
    textureStyle: 'emerald-marble',
    primaryColor: '#064e3b',
    secondaryColor: '#34d399',
    atmosphereColor: '#10b981',
    accentHex: 0x34d399,
    orbitRadius: 59,
    orbitSpeed: 0.024,
    initialAngle: 0.9,
    orbitInclination: 0.035,
    planetRadius: 1.95,
    axialTilt: 0.28,
    hasRings: true,
    ringColor: '#6ee7b7',
    ringTilt: -0.32,
    moonCount: 2,
    hasCloudLayer: true,
    hasSatellite: false,
  },
];

export const TECH_SKILLS: TechSkill[] = [
  {
    id: 'html5',
    name: 'HTML5',
    role: 'Semantic Markup & Document Architecture',
    accent: '#F97316',
    glow: 'rgba(249, 115, 22, 0.22)',
  },
  {
    id: 'css3',
    name: 'CSS3',
    role: 'Responsive Layouts, Grid & Visual Systems',
    accent: '#38BDF8',
    glow: 'rgba(56, 189, 248, 0.22)',
  },
  {
    id: 'scss',
    name: 'SCSS',
    role: 'Modular Stylesheets, Mixins & Architecture',
    accent: '#EC4899',
    glow: 'rgba(236, 72, 153, 0.22)',
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    role: 'Interactive Logic, DOM & Async Runtime',
    accent: '#FACC15',
    glow: 'rgba(250, 204, 21, 0.22)',
  },
  {
    id: 'php',
    name: 'PHP',
    role: 'Server-Side Engineering & Backend Routing',
    accent: '#818CF8',
    glow: 'rgba(129, 140, 248, 0.22)',
  },
  {
    id: 'react',
    name: 'React.js',
    role: 'Component Systems & Modern SPA Interfaces',
    accent: '#00E5FF',
    glow: 'rgba(0, 229, 255, 0.24)',
  },
];
