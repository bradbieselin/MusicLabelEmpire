export const ADJECTIVES = [
  'Golden', 'Neon', 'Midnight', 'Electric', 'Velvet', 'Crystal', 'Shadow',
  'Silver', 'Crimson', 'Faded', 'Burning', 'Frozen', 'Wild', 'Broken',
  'Lost', 'Stolen', 'Sacred', 'Wicked', 'Endless', 'Silent', 'Savage',
  'Sweet', 'Bitter', 'Heavy', 'Hollow', 'Vivid', 'Haunted', 'Primal',
  'Numb', 'Blinding', 'Ruthless', 'Glowing', 'Reckless', 'Fatal',
  'Toxic', 'Starlit', 'Cosmic', 'Ultraviolet', 'Emerald', 'Volcanic',
  'Thunder', 'Phantom', 'Rebel', 'Royal', 'Vintage', 'Liquid',
  'Diamond', 'Ivory', 'Obsidian', 'Radiant', 'Shattered', 'Eternal',
  'Blazing', 'Dripping', 'Feral', 'Gilded', 'Chrome', 'Paper',
  'Scarlet', 'Azure', 'Marble', 'Velour', 'Sonic', 'Lunar',
  'Solar', 'Static', 'Analog', 'Digital', 'Magnetic', 'Polar',
  'Rising', 'Falling', 'Floating', 'Spinning', 'Drifting', 'Running',
  'Burning', 'Crashing', 'Bleeding', 'Dancing', 'Glitching', 'Pulsing',
  'Flickering', 'Sinking', 'Soaring', 'Trembling', 'Wandering', 'Yearning',
  'Tender', 'Fierce', 'Gentle', 'Bold', 'Raw', 'Pure',
  'Dark', 'Bright', 'Deep', 'High', 'Low', 'Far',
  'Near', 'Last', 'First', 'Final', 'Only', 'True',
];

export const NOUNS = [
  'Nights', 'Dreams', 'Fire', 'Rain', 'Skyline', 'Hearts', 'Lies',
  'Eyes', 'Waves', 'Smoke', 'Chains', 'Wings', 'Roses', 'Ghosts',
  'Scars', 'Flames', 'Stars', 'Tears', 'Demons', 'Angels', 'Crowns',
  'Thorns', 'Mirrors', 'Shadows', 'Echoes', 'Whispers', 'Thunder',
  'Lightning', 'Midnight', 'Sunrise', 'Sunset', 'Twilight', 'Dawn',
  'Dusk', 'Horizon', 'Paradise', 'Chaos', 'Silence', 'Secrets',
  'Poison', 'Remedy', 'Fever', 'Desire', 'Fortune', 'Rapture',
  'Venom', 'Honey', 'Ashes', 'Embers', 'Diamonds', 'Gold',
  'Velvet', 'Silk', 'Chrome', 'Neon', 'Glass', 'Stone',
  'Ocean', 'River', 'Mountain', 'Valley', 'Desert', 'Forest',
  'City', 'Streets', 'Roads', 'Bridges', 'Walls', 'Doors',
  'Windows', 'Rooftops', 'Basement', 'Garden', 'Kingdom', 'Empire',
  'Throne', 'Crown', 'Sword', 'Shield', 'Arrow', 'Bullet',
  'Knife', 'Wine', 'Water', 'Blood', 'Sweat', 'Tears',
  'Love', 'Hate', 'Fear', 'Hope', 'Faith', 'Trust',
  'Time', 'Space', 'Light', 'Dark', 'Life', 'Death',
  'Soul', 'Mind', 'Body', 'Spirit', 'Energy', 'Power',
];

export function generateSongTitle(artistName?: string): string {
  const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
  const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)];

  // 20% chance to add a feature
  if (artistName && Math.random() < 0.2) {
    const firstName = artistName.split(' ')[0];
    return `${adj} ${noun} (ft. ${firstName})`;
  }

  return `${adj} ${noun}`;
}

export function generateSongId(): string {
  return `song_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}
