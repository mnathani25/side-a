export type Listener = 'Ada' | 'Jo';

export type Mood = 'Late night' | 'Warm synth' | 'Acoustic' | 'Bossa';

export interface Track {
  id: string;
  title: string;
  artist: string;
  record: string;
  year: number;
  durationSec: number;
  mood: Mood;
  artSeed: number;
  note: string;
}

export interface QueueItem {
  uid: string;
  track: Track;
  pickedBy: Listener;
}

export const LISTENER_META: Record<
  Listener,
  { name: Listener; colorVar: string; hex: string; tagline: string }
> = {
  Ada: {
    name: 'Ada',
    colorVar: 'var(--coral)',
    hex: '#eb6d5c',
    tagline: 'Warm keys & late-night horns',
  },
  Jo: {
    name: 'Jo',
    colorVar: 'var(--cobalt)',
    hex: '#3d6ce0',
    tagline: 'Tape hiss, guitars & rain',
  },
};

export const TRACK_CATALOG: Track[] = [
  {
    id: 'mercer-lanterns',
    title: 'Lanterns on Mercer Street',
    artist: 'Noemi Vale',
    record: 'Soft Weather, Side A',
    year: 2024,
    durationSec: 222,
    mood: 'Late night',
    artSeed: 101,
    note: 'Recorded with one ribbon mic and a propped-open window.',
  },
  {
    id: 'paper-ferry',
    title: 'Paper Ferry at Dusk',
    artist: 'Tomasz Kurek',
    record: 'Low Tide Letters',
    year: 2023,
    durationSec: 198,
    mood: 'Bossa',
    artSeed: 207,
    note: 'Nylon string pulse built around a creaking harbor bench.',
  },
  {
    id: 'apricot-static',
    title: 'Apricot Static',
    artist: 'Mina & The Clerks',
    record: 'Tape Loop Postcards',
    year: 2025,
    durationSec: 246,
    mood: 'Warm synth',
    artSeed: 314,
    note: 'Analog chords pitched half a step down into wool.',
  },
  {
    id: 'cobalt-stairs',
    title: 'Blue Paint on the Stairs',
    artist: 'Oskar Lind',
    record: 'Second Floor Rain',
    year: 2022,
    durationSec: 211,
    mood: 'Acoustic',
    artSeed: 428,
    note: 'Brush snare, upright bass, and a quiet chorus hum.',
  },
  {
    id: 'velvet-transit',
    title: 'Velvet Transit',
    artist: 'Sora Takahashi',
    record: 'Midnight Tramway',
    year: 2024,
    durationSec: 234,
    mood: 'Warm synth',
    artSeed: 519,
    note: 'Drifting Rhodes stabs over a gently swaying drum machine.',
  },
  {
    id: 'windowbox-fig',
    title: 'Windowbox Fig',
    artist: 'Clara Mendes',
    record: 'Quiet Balcony',
    year: 2023,
    durationSec: 185,
    mood: 'Bossa',
    artSeed: 632,
    note: 'Sunlight through linen curtains in three-four time.',
  },
  {
    id: 'cedar-matchbook',
    title: 'Cedar & Matchbook',
    artist: 'Rory Halstead',
    record: 'Northbound Diner',
    year: 2021,
    durationSec: 254,
    mood: 'Late night',
    artSeed: 745,
    note: 'Slow muted trumpet fading into distant streetcars.',
  },
  {
    id: 'two-cups-oat',
    title: 'Two Cups Left on the Sill',
    artist: 'Hana Sato',
    record: 'Sunday Pressing',
    year: 2025,
    durationSec: 176,
    mood: 'Acoustic',
    artSeed: 851,
    note: 'Fingerpicked twelve-string with faint radiator warmth.',
  },
  {
    id: 'peach-awning',
    title: 'Under the Peach Awning',
    artist: 'Diego Marín',
    record: 'Afternoon Corner',
    year: 2022,
    durationSec: 207,
    mood: 'Bossa',
    artSeed: 912,
    note: 'Loose shaker groove and breezy electric piano turns.',
  },
  {
    id: 'glass-escalator',
    title: 'Glass Escalator',
    artist: 'Klara Novak',
    record: 'Department Store Nocturne',
    year: 2024,
    durationSec: 229,
    mood: 'Warm synth',
    artSeed: 1043,
    note: 'Shimmering arpeggios looping softly through marble halls.',
  },
  {
    id: 'raincheck-waltz',
    title: 'Raincheck Waltz',
    artist: 'Benji Okafor',
    record: 'Half-Lit Rooms',
    year: 2023,
    durationSec: 241,
    mood: 'Late night',
    artSeed: 1177,
    note: 'Felt piano notes leaving plenty of room between phrases.',
  },
  {
    id: 'linen-kite',
    title: 'Linen Kite',
    artist: 'Freya Holm',
    record: 'Open Field Sketches',
    year: 2025,
    durationSec: 193,
    mood: 'Acoustic',
    artSeed: 1289,
    note: 'Warm tape flutter and close-miked acoustic harmonics.',
  },
  {
    id: 'corner-bakery',
    title: '5 AM Corner Bakery',
    artist: 'Mateo Silva',
    record: 'Warm Flour',
    year: 2024,
    durationSec: 215,
    mood: 'Bossa',
    artSeed: 1402,
    note: 'Gentle guitar chords paired with brushed rims.',
  },
  {
    id: 'silver-bookmark',
    title: 'Silver Bookmark',
    artist: 'Elise Laurent',
    record: 'Margin Notes',
    year: 2023,
    durationSec: 238,
    mood: 'Late night',
    artSeed: 1528,
    note: 'Low cello drone beneath crisp vinyl surface warmth.',
  },
  {
    id: 'sodium-bloom',
    title: 'Sodium Lamp Bloom',
    artist: 'Kenji Mori',
    record: 'Overpass Tape',
    year: 2025,
    durationSec: 262,
    mood: 'Warm synth',
    artSeed: 1664,
    note: 'Thick brassy synth pads settling into twilight.',
  },
  {
    id: 'porch-swing',
    title: 'Creak of the Porch Swing',
    artist: 'Tessa Byrne',
    record: 'Last August',
    year: 2022,
    durationSec: 189,
    mood: 'Acoustic',
    artSeed: 1791,
    note: 'Unpolished, intimate demo with crickets on the outro.',
  },
];

export const INITIAL_QUEUE: QueueItem[] = [
  { uid: 'seed-1', track: TRACK_CATALOG[0], pickedBy: 'Ada' },
  { uid: 'seed-2', track: TRACK_CATALOG[1], pickedBy: 'Jo' },
  { uid: 'seed-3', track: TRACK_CATALOG[2], pickedBy: 'Ada' },
  { uid: 'seed-4', track: TRACK_CATALOG[3], pickedBy: 'Jo' },
  { uid: 'seed-5', track: TRACK_CATALOG[4], pickedBy: 'Ada' },
  { uid: 'seed-6', track: TRACK_CATALOG[5], pickedBy: 'Jo' },
];

export function formatTime(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function otherListener(listener: Listener): Listener {
  return listener === 'Ada' ? 'Jo' : 'Ada';
}
