import { DAY_MS } from "./dailyFeaturedGame";

const SIZE = 6;
const SAST = 2 * 60 * 60 * 1000;
const START = Date.UTC(2026, 11, 18) / DAY_MS;

// Slots exclude both UTC daily picks overlapping each South African day.
// Keep the rotation test in sync when changing the number of games.
export const shelfCards = [
  ["lost-jungle-3d-temple-of-the-sun", "Lost Jungle", "Follow the trail to the first Sun Relic."],
  ["physics-force-lab", "Physics Force Lab", "Test how a push changes an object’s motion."],
  ["high-spead-racer", "High Speed Racer", "Save your Nitro for the police chase."],
  ["bubble-pop-arena", "Bubble Pop Arena", "Chain pops and grab extra time."],
  ["city-quest-rise-of-the-guardian", "City Quest", "Leap across rooftops above the taxi rank."],
  ["fruit-slice", "Fruit Slice", "Slice a sunset combo without hitting a bomb."],
  ["map-master-africa", "Map Master Africa", "Find your way across Africa, region by region."],
  ["bioquest-guardians-of-life", "BioQuest", "Scan a protea and start your field journal."],
  ["sky-temple-3d-rise-of-the-relic-master", "Sky Temple 3D", "Glide between temples to hunt for relics."],
  ["recycle-rush", "Recycle Rush", "Sort the litter with Circuit to restore Verdale."],
  ["kasi-quest", "Kasi Quest", "Gather coins and take on Spaza Guard."],
  ["word-dash", "Word Dash", "Shoot letters to spell the words on comets."],
  ["kasi-quest-2", "Kasi Quest 2", "Wake the sound pads in Orlando East."],
  ["space-dodger", "Space Dodger 3D", "Dodge alien patrols and rescue stranded crews."],
  ["math-sprint-arena", "Math Sprint Arena", "Practise a maths skill, then race the clock."],
  ["climate-rescue-quest", "Climate Rescue Quest", "Finish the recycling mission to open a new area."],
  ["neon-hover-runner", "Neon Hover Runner", "Collect orbs to bring the city lights back."],
  ["neon-orb-defender", "Neon Orb Defender", "Stop the drones before they reach Fort Nova."],
  ["brick-blaster", "Brick Blaster", "Break through Neon Grid to rescue the drones."],
  ["space-pilot-platformer", "Space Pilot Platformer", "Restore three orbit links to face Meteor Driller."],
  ["brick-playground-3d", "Brick Playground 3D", "Lay streets and move families into your town."],
  ["science-lab-dash", "Science Lab Dash", "Run experiments to restore Nova Science Academy."],
  ["cyber-shield-academy", "Cyber Shield Academy", "Check the evidence before you trust a message."],
  ["safari-tycoon", "Safari Tycoon", "Clear the road so the herd can reach water."],
  ["swipe-racer", "Swipe Racer", "Race from harbour roads to icy passes."],
  ["stack-tower", "Stack Tower", "Time each drop to keep your tower wide."],
  ["planet-builders", "Planet Builders", "Turn sunlight into a working greenhouse."],
] as const;

export function featuredShelf(games: readonly { slug: string }[], now: number) {
  const available = new Set(games.map(game => game.slug));
  const deck = shelfCards.filter(([slug]) => available.has(slug));
  const day = Math.floor((now + SAST) / DAY_MS);
  const elapsed = day - START;
  const count = Math.min(deck.length, SIZE);
  // Advance a full row each day, then vary which card gets the first slot.
  const cards = Array.from({ length: count }, (_, i) => {
    // 27 games advance six at a time. Each nine-day lap shifts by
    // one more slot so every game appears in all six positions.
    const turn = Math.floor(elapsed / 9);
    const slot = ((turn + i) % count + count) % count;
    const index = elapsed * SIZE + slot;
    return deck[(index % deck.length + deck.length) % deck.length];
  });
  return { cards, nextChange: (day + 1) * DAY_MS - SAST };
}
