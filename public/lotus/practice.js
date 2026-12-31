// Mantra, hands and intention for each chakra, listed root to crown like CHAKRAS.
// The mantras, their meanings and the hand positions come from Kundalini Yoga teaching pages (kundaliniyoga.org, 3ho.org, elephantjournal.com).
// Which one sits with which chakra is our own pairing: those pages don't tie them to chakras. Change any row freely.
const PRACTICE = [
  { mantra: 'Ek Ong Kar', sound: 'eck ong car', means: 'The Creator and the creation are one.', mudra: 'Shuni Mudra', hand: 'middle', how: 'Touch the tip of your middle finger to the tip of your thumb. Keep the other fingers straight.', gives: 'patience', intention: 'I am held by the ground beneath me.' },
  { mantra: 'Wahe Guru', sound: 'wah-hay goo-roo', means: 'Wonder beyond words.', mudra: 'Venus Lock', hand: 'venus', how: 'Interlace your fingers and rest your hands in your lap. Either thumb can be on top.', gives: 'balance and focus', intention: 'I let myself feel, and I let myself create.' },
  { mantra: 'Har', sound: 'sounds close to "hud"', means: 'Creative infinity.', mudra: 'Surya Mudra', hand: 'ring', how: 'Touch the tip of your ring finger to the tip of your thumb. Keep the other fingers straight.', gives: 'energy', intention: 'I trust my own strength.' },
  { mantra: 'Ra Ma Da Sa, Sa Say So Hung', sound: 'rah mah dah sah, sah say so hung', means: 'Sun, moon, earth, infinity. Chanted for healing.', mudra: 'Prayer Mudra', hand: 'prayer', how: 'Press your palms together, with your thumbs resting lightly on your breastbone.', gives: 'centring', intention: 'I soften toward myself first.' },
  { mantra: 'Sat Nam', sound: 'rhymes with "but Mom"', means: 'Truth is my identity.', mudra: 'Buddhi Mudra', hand: 'little', how: 'Touch the tip of your little finger to the tip of your thumb. Keep the other fingers relaxed.', gives: 'clear communication', intention: 'I say what is true, gently.' },
  { mantra: 'Ong Namo Guru Dev Namo', sound: 'ong nah-mo goo-roo dev nah-mo', means: 'I bow to the infinite wisdom, and to the teacher within.', mudra: 'Gyan Mudra', hand: 'index', how: 'Touch the tip of your index finger to the tip of your thumb. Keep the other fingers straight.', gives: 'wisdom and calm', intention: 'I listen to what I already know.' },
  { mantra: 'Sa Ta Na Ma', sound: 'sah tah nah mah', means: 'Infinity, life, death, rebirth.', mudra: 'Buddha Mudra', hand: 'buddha', how: 'Rest one hand in the other, palms up, with your thumb tips touching. Either hand can be on top.', gives: 'openness', intention: 'I belong to something without end.' },
];
// The hands are Blender renders (art/hand-*.webp) made by hands.py from an open-licence rigged hand.
const HAND = { middle: [279, 520], venus: [640, 412], ring: [267, 520], prayer: [253, 520], little: [200, 520], index: [264, 520], buddha: [640, 257] }; // pixel sizes
const drawHand = k => `<img class="hand" src="art/hand-${k}.webp" width="${HAND[k][0]}" height="${HAND[k][1]}" alt="">`;
if (typeof module !== 'undefined') module.exports = { PRACTICE };
