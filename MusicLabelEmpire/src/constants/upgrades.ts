import { LabelUpgrades } from '../types/game';

export interface UpgradeConfig {
  key: keyof LabelUpgrades;
  name: string;
  maxLevel: number;
  baseCost: number;
  description: string;
  levelDescriptions: string[];
}

export const UPGRADE_CONFIGS: UpgradeConfig[] = [
  {
    key: 'studioLevel',
    name: 'Recording Studio',
    maxLevel: 10,
    baseCost: 500,
    description: 'Increases song production speed and max simultaneous productions',
    levelDescriptions: [
      'Basic setup - 3 songs max',
      'Better mics - faster production',
      'Soundproofing - 4 songs max',
      'Pro mixing board',
      'Digital suite - 6 songs max',
      'Premium acoustics',
      'Multi-room - 8 songs max',
      'World-class equipment',
      'Legendary studio - 10 songs max',
      'Ultimate setup - 12 songs max',
    ],
  },
  {
    key: 'anrOfficeLevel',
    name: 'A&R Office',
    maxLevel: 8,
    baseCost: 800,
    description: 'Increases talent of artists found in Scout Network',
    levelDescriptions: [
      'Street scouts',
      'Regional network',
      'National scouts',
      'Industry connections',
      'International reach',
      'Elite talent network',
      'Global scouting',
      'Legendary A&R team',
    ],
  },
  {
    key: 'marketingFloorLevel',
    name: 'Marketing Floor',
    maxLevel: 8,
    baseCost: 1200,
    description: 'Boosts chart climbing speed for all active songs',
    levelDescriptions: [
      'Social media team',
      'PR department',
      'Playlist pitching',
      'Brand partnerships',
      'Viral campaigns',
      'Global media blitz',
      'Cultural influence',
      'Industry dominance',
    ],
  },
  {
    key: 'managementSuiteLevel',
    name: 'Management Suite',
    maxLevel: 6,
    baseCost: 2000,
    description: 'Extends offline income cap and adds tour revenue',
    levelDescriptions: [
      'Basic management - 10h cap',
      'Tour coordinator',
      'Revenue optimization - 12h cap',
      'Artist wellness team',
      'Global management',
      'Elite management suite',
    ],
  },
  {
    key: 'distributionDealLevel',
    name: 'Distribution Deal',
    maxLevel: 5,
    baseCost: 5000,
    description: 'Unlocks new markets for song releases',
    levelDescriptions: [
      'UK market unlocked',
      'Latin America unlocked',
      'Europe unlocked',
      'Asia unlocked',
      'Global distribution',
    ],
  },
  {
    key: 'syncLicensingLevel',
    name: 'Sync Licensing Dept',
    maxLevel: 4,
    baseCost: 8000,
    description: 'Generates passive income from TV/film placement deals',
    levelDescriptions: [
      'Local TV placements',
      'National commercials',
      'Film soundtracks',
      'Global sync empire',
    ],
  },
  {
    key: 'prestigeOfficeLevel',
    name: 'Label Prestige Office',
    maxLevel: 3,
    baseCost: 20000,
    description: 'Required to access the Prestige reset system',
    levelDescriptions: [
      'Prestige unlocked',
      'Enhanced prestige bonuses',
      'Ultimate prestige suite',
    ],
  },
];
