import { Artist, Genre } from '../types/game';

export function generateArtistId(): string {
  return `artist_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

interface ArtistTemplate {
  name: string;
  primaryGenre: Genre;
  secondaryGenre: Genre | null;
  tier: 'common' | 'rare' | 'elite';
}

export const ARTIST_TEMPLATES: ArtistTemplate[] = [
  // Common (talent 20-40)
  { name: 'Jade Parker', primaryGenre: 'Pop', secondaryGenre: 'R&B', tier: 'common' },
  { name: 'Tommy Vox', primaryGenre: 'Rock', secondaryGenre: null, tier: 'common' },
  { name: 'Lena Kai', primaryGenre: 'EDM', secondaryGenre: 'Pop', tier: 'common' },
  { name: 'D-Block', primaryGenre: 'Hip-Hop', secondaryGenre: null, tier: 'common' },
  { name: 'Sofia Rosa', primaryGenre: 'Latin', secondaryGenre: 'Pop', tier: 'common' },
  { name: 'Mike Rivers', primaryGenre: 'Country', secondaryGenre: 'Rock', tier: 'common' },
  { name: 'Neon Pulse', primaryGenre: 'EDM', secondaryGenre: null, tier: 'common' },
  { name: 'Aaliyah Moon', primaryGenre: 'R&B', secondaryGenre: null, tier: 'common' },
  { name: 'Crash Davis', primaryGenre: 'Rock', secondaryGenre: 'Country', tier: 'common' },
  { name: 'Mina Park', primaryGenre: 'K-Pop', secondaryGenre: 'Pop', tier: 'common' },
  { name: 'Frankie Lux', primaryGenre: 'Pop', secondaryGenre: null, tier: 'common' },
  { name: 'Hector Blaze', primaryGenre: 'Latin', secondaryGenre: 'Hip-Hop', tier: 'common' },
  { name: 'Daisy Chain', primaryGenre: 'Country', secondaryGenre: null, tier: 'common' },
  { name: 'Rico Suave', primaryGenre: 'Latin', secondaryGenre: 'R&B', tier: 'common' },
  { name: 'Echo Wave', primaryGenre: 'EDM', secondaryGenre: null, tier: 'common' },
  { name: 'Tasha Gold', primaryGenre: 'Hip-Hop', secondaryGenre: 'R&B', tier: 'common' },
  { name: 'Juniper Ray', primaryGenre: 'Pop', secondaryGenre: 'Country', tier: 'common' },
  { name: 'Kwame Bass', primaryGenre: 'Hip-Hop', secondaryGenre: null, tier: 'common' },
  { name: 'Lily Frost', primaryGenre: 'Pop', secondaryGenre: 'EDM', tier: 'common' },
  { name: 'Dusty Rhodes', primaryGenre: 'Country', secondaryGenre: 'Rock', tier: 'common' },

  // Rare (talent 40-70)
  { name: 'Maya Chen', primaryGenre: 'Pop', secondaryGenre: 'R&B', tier: 'rare' },
  { name: 'DJ Nova', primaryGenre: 'EDM', secondaryGenre: 'Hip-Hop', tier: 'rare' },
  { name: 'Lola Vega', primaryGenre: 'Latin', secondaryGenre: 'Pop', tier: 'rare' },
  { name: 'Marcus King', primaryGenre: 'R&B', secondaryGenre: 'Hip-Hop', tier: 'rare' },
  { name: 'Aria Storm', primaryGenre: 'Pop', secondaryGenre: 'EDM', tier: 'rare' },
  { name: 'Yuki Tanaka', primaryGenre: 'K-Pop', secondaryGenre: 'Pop', tier: 'rare' },
  { name: 'Phoenix Blaze', primaryGenre: 'Hip-Hop', secondaryGenre: 'R&B', tier: 'rare' },
  { name: 'Sienna Wild', primaryGenre: 'Rock', secondaryGenre: 'Pop', tier: 'rare' },
  { name: 'Diego Fuentes', primaryGenre: 'Latin', secondaryGenre: 'EDM', tier: 'rare' },
  { name: 'Cassie Lane', primaryGenre: 'Country', secondaryGenre: 'Pop', tier: 'rare' },
  { name: 'Zara Knight', primaryGenre: 'Pop', secondaryGenre: 'R&B', tier: 'rare' },
  { name: 'Rex Thunder', primaryGenre: 'Rock', secondaryGenre: null, tier: 'rare' },
  { name: 'Sakura Kim', primaryGenre: 'K-Pop', secondaryGenre: 'EDM', tier: 'rare' },
  { name: 'Velvet Cruz', primaryGenre: 'R&B', secondaryGenre: 'Latin', tier: 'rare' },
  { name: 'Jake Wilder', primaryGenre: 'Country', secondaryGenre: 'Rock', tier: 'rare' },
  { name: 'Luna Starr', primaryGenre: 'Pop', secondaryGenre: null, tier: 'rare' },
  { name: 'Kai Voltage', primaryGenre: 'EDM', secondaryGenre: 'K-Pop', tier: 'rare' },
  { name: 'Rosa Fuego', primaryGenre: 'Latin', secondaryGenre: 'R&B', tier: 'rare' },
  { name: 'Cole Atlas', primaryGenre: 'Hip-Hop', secondaryGenre: null, tier: 'rare' },
  { name: 'Harper Blue', primaryGenre: 'Pop', secondaryGenre: 'Country', tier: 'rare' },

  // Elite (talent 70-100)
  { name: 'Valentina Cruz', primaryGenre: 'Pop', secondaryGenre: 'Latin', tier: 'elite' },
  { name: 'The Architect', primaryGenre: 'Hip-Hop', secondaryGenre: 'R&B', tier: 'elite' },
  { name: 'Nova Eclipse', primaryGenre: 'EDM', secondaryGenre: 'Pop', tier: 'elite' },
  { name: 'Reign Supreme', primaryGenre: 'Hip-Hop', secondaryGenre: null, tier: 'elite' },
  { name: 'Sora Hayashi', primaryGenre: 'K-Pop', secondaryGenre: 'Pop', tier: 'elite' },
  { name: 'Crimson Rose', primaryGenre: 'R&B', secondaryGenre: 'Pop', tier: 'elite' },
  { name: 'Johnny Legend', primaryGenre: 'Rock', secondaryGenre: 'Country', tier: 'elite' },
  { name: 'Isabella Sol', primaryGenre: 'Latin', secondaryGenre: 'Pop', tier: 'elite' },
  { name: 'Duchess', primaryGenre: 'Pop', secondaryGenre: 'R&B', tier: 'elite' },
  { name: 'Ace Diamond', primaryGenre: 'Hip-Hop', secondaryGenre: 'EDM', tier: 'elite' },
];

function getTalentRange(tier: 'common' | 'rare' | 'elite'): [number, number] {
  switch (tier) {
    case 'common': return [20, 40];
    case 'rare': return [40, 70];
    case 'elite': return [70, 100];
  }
}

function randomInRange(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generateArtist(tier: 'common' | 'rare' | 'elite'): Artist {
  const pool = ARTIST_TEMPLATES.filter((t) => t.tier === tier);
  const template = pool[Math.floor(Math.random() * pool.length)];
  const [minTalent, maxTalent] = getTalentRange(tier);

  return {
    id: generateArtistId(),
    name: template.name,
    talent: randomInRange(minTalent, maxTalent),
    starPower: randomInRange(minTalent * 0.8, maxTalent * 0.9),
    fanBase: randomInRange(tier === 'common' ? 100 : tier === 'rare' ? 5000 : 50000, tier === 'common' ? 1000 : tier === 'rare' ? 50000 : 500000),
    primaryGenre: template.primaryGenre,
    secondaryGenre: template.secondaryGenre,
    stamina: randomInRange(60, 100),
    level: 1,
    isLegend: false,
    isOnTour: false,
    tourEndTime: null,
    assignedToStudio: false,
  };
}

export function generateOpenCallArtist(): Artist {
  return generateArtist('common');
}

export function generateScoutArtist(anrLevel: number): Artist {
  const artist = generateArtist('rare');
  // A&R level boosts minimum talent
  artist.talent = Math.min(100, artist.talent + anrLevel * 3);
  return artist;
}

export function generateSuperstarArtist(): Artist {
  return generateArtist('elite');
}
