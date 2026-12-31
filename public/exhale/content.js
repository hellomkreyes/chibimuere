// Everything MK may want to reword lives here. Listed root to crown; each list lines up with the chakras by position.
const QUESTIONS = ['Where does it feel heavy right now?', 'What feeling consumes you right now?', 'What do your inner waters look like?'];
const BODY = ['Base of the spine', 'Lower belly', 'Stomach', 'Chest', 'Throat', 'Forehead', 'Top of the head'];
const FEELING = ['Fear', 'Guilt', 'Shame', 'Anger', 'Unheard', 'Confusion', 'Loneliness'];
const WATER = ['Drought', 'Tumultuous', 'Rippling', 'Boiling', 'Still', 'Murky', 'Steady'];
// petals: the traditional count for each chakra; the crown's "thousand" is drawn as 72.
// pal: light, mid, strong, accent for the liquid. heart: the deep colour inside each petal.
// say: the first line is our own, the second draws on Kundalini Yoga (source beside it).
const REST = { pal: ['#c3bdf9', '#ffdcc0', '#c3e8f4', '#ffc8d8'], ink: '#4c2896' };
const NIGHT = { pal: ['#ffb3c6', '#ffd9cf', '#ffc4d0', '#f0c6e8'], ink: '#6b0f3c', from: 19, to: 7 }; // the night questions, and the hours night begins and ends
// The introduction, one screen at a time. chakra: whose colours fill the page. rise: how high the serpent's head climbs. lights: how many chakras are lit.
const TALE = [
  { say: 'In Kundalini Yoga, energy sleeps at the base of your spine, coiled like a serpent.', chakra: 0, rise: 42, lights: 1 },
  { say: 'As it rises, it passes seven chakras. Each is a centre in the body with its own colour and feelings.', chakra: 2, rise: 150, lights: 7 },
  { say: 'Each chakra here has its own tone. In sound healing, people use these tones to bring a chakra back into balance.', chakra: 3, rise: 200, lights: 7, tone: true },
  { say: 'When something feels heavy, type it and let it go. The words float away, and nothing is saved.', chakra: 4, rise: 248, lights: 7, words: "it's all too much" },
  { say: 'Three questions will find the chakra that needs you. Then breathe with the lotus.', chakra: 6, rise: 296, lights: 7, lotus: true },
];
const CHAKRAS = [
  { name: 'Root', sanskrit: 'Muladhara', place: 'the base of the spine', hz: 396, petals: 4, deep: '#e03838', heart: '#a3126e', pal: ['#ffd9d2', '#ff9d92', '#ff6f66', '#ffb59c'], ink: '#63030c',
    say: ['I am here. The ground is holding me.', 'I am rooted. I am supported.'] }, // first chakra: grounded, supported
  { name: 'Sacral', sanskrit: 'Svadhisthana', place: 'just below the navel', hz: 417, petals: 6, deep: '#f06a10', heart: '#d6246a', pal: ['#ffe6cc', '#ffbe85', '#ff9a4d', '#ffd0a0'], ink: '#772203',
    say: ['I can feel this and still be kind to myself.', 'I let this feeling move, and become something new.'] }, // second chakra: creativity
  { name: 'Solar plexus', sanskrit: 'Manipura', place: 'just above the navel', hz: 528, petals: 10, deep: '#f0a000', heart: '#ee5a34', pal: ['#fff6cf', '#ffe27a', '#ffcf33', '#ffeaa0'], ink: '#854700',
    say: ['I am enough, even on the hard days.', 'I have the strength to take one small step.'] }, // navel point: personal power, will
  { name: 'Heart', sanskrit: 'Anahata', place: 'the centre of the chest', hz: 639, petals: 12, deep: '#1f9e68', heart: '#1b56d8', pal: ['#dcf7e6', '#98e0b5', '#5cc98d', '#bdeccb'], ink: '#024b30',
    say: ['I can soften without giving in.', 'I meet myself, and others, with compassion.'] }, // heart centre: compassion, acceptance
  { name: 'Throat', sanskrit: 'Vishuddha', place: 'the throat', hz: 741, petals: 16, deep: '#1f86d0', heart: '#5a36dc', pal: ['#d8f1ff', '#93d3fb', '#5cb8f2', '#b5e6f7'], ink: '#033e68',
    say: ['My voice matters, even when it shakes.', 'Truth is my identity. I can speak it gently.'] }, // mantra: Sat Nam
  { name: 'Third eye', sanskrit: 'Ajna', place: 'the space between the brows', hz: 852, petals: 2, deep: '#5254d8', heart: '#8a2bd8', pal: ['#dfe0ff', '#a9acff', '#8186f5', '#c2bfff'], ink: '#19136c',
    say: ["I don't need every answer today.", 'I bow to the wise teacher within me.'] }, // mantra: Ong Namo Guru Dev Namo
  { name: 'Crown', sanskrit: 'Sahasrara', place: 'the top of the head', hz: 963, petals: 72, deep: '#8e45de', heart: '#e0409c', pal: ['#f3e4ff', '#d7b0ff', '#bd87fb', '#f0c6f5'], ink: '#451178',
    say: ['I am part of something bigger than this moment.', 'I breathe, and the infinite breathes with me.'] }, // mantra: Sa Ta Na Ma, where Sa is infinity
];
if (typeof module !== 'undefined') module.exports = { CHAKRAS, REST, NIGHT, TALE, BODY, FEELING, WATER };
