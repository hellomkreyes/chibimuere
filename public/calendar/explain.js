// What each label means: [like I'm five, the full story].
// Sky facts are astronomy. Anything a sign or planet "means" is astrology, and is worded that way.

const RETRO = {
  Mercury: ['Picture passing another car on the highway. For a moment it looks like it’s sliding backwards, but nobody hit reverse.',
    'Mercury circles the Sun in 88 days, faster than we do. Three or four times a year, for about three weeks, it swings between us and the Sun and seems to drift backwards against the stars. Astrologers link it with mix-ups in messages, travel and tech, which is why it gets blamed for every frozen laptop. That part is tradition, not physics.'],
  Mars: ['Earth is on the inside lane of a racetrack. When we lap Mars, it looks like Mars is moonwalking.',
    'Earth overtakes Mars about every 26 months. For two to three months Mars seems to reverse against the stars, and around the middle of that stretch it is close and bright. Astrologers read Mars as drive and temper, so they treat this as a time to revisit a fight or a plan before charging ahead.'],
  Jupiter: ['Earth zooms past the biggest planet, so for a while it looks like the giant is backing up.',
    'Jupiter goes retrograde about once every 13 months, for around four months. Nothing about its orbit changes. It is only our viewing angle. In astrology Jupiter stands for growth and luck, and its retrograde is read as growth that happens on the inside.'],
  Saturn: ['The ringed planet looks like it’s rewinding, because we are running past it.',
    'Saturn spends about four and a half months of every year in retrograde. Astrologers treat Saturn as the strict teacher of rules and responsibility, and this stretch as review week before the exam.'],
  Uranus: ['Uranus is so far away and so slow that our own lap makes it look like it’s backing up for months.',
    'Uranus takes 84 years to circle the Sun, and appears retrograde for about five months of every year. Astrologers connect it with surprises and rebellion, turned inward while it is retrograde.'],
  Neptune: ['Like a far-off mountain that seems to slide backwards when your train passes it.',
    'Neptune takes about 165 years to orbit and appears retrograde for a little over five months a year. Astrologers tie it to dreams and illusions, and call the retrograde a time when the fog thins.'],
  Pluto: ['Tiny, far, and very slow. Every time Earth goes around, Pluto seems to take a few steps back.',
    'Pluto is a dwarf planet with a 248 year orbit, retrograde for about half of every year. Astrologers still give it the big themes: endings, power and transformation.'],
};
const DIRECT = {
  Mercury: 'Three weeks of looking backwards are over.',
  Mars: 'The moonwalk is over and Mars strides forward again.',
};
const retro = p => ({ kid: RETRO[p][0], full: RETRO[p][1] });
const direct = p => ({ kid: `${DIRECT[p] || `${p} looks like it’s moving forward again.`} On this map, its branch merges back into the main line.`,
  full: `“Direct” means ${p} is drifting the usual way against the stars again. Around this date it seems to pause, which is called a station. It never actually turned around. ${RETRO[p][1]}` });

const SIGN = {
  Aries: ['The Sun walks into the fiery “me first” room.', 'fire', 'courage, speed and starting things', 'the ram'],
  Taurus: ['The Sun sits down somewhere comfy with snacks.', 'earth', 'patience, comfort and the senses', 'the bull'],
  Gemini: ['The Sun joins the group chat and has forty tabs open.', 'air', 'curiosity and conversation', 'the twins'],
  Cancer: ['The Sun goes home and puts the kettle on.', 'water', 'home, care and feelings', 'the crab'],
  Leo: ['The Sun steps into the spotlight. It rules this sign, so it feels like the main character.', 'fire', 'creativity, warmth and being seen', 'the lion'],
  Virgo: ['The Sun makes a list and then tidies the list.', 'earth', 'detail, craft and being useful', 'the maiden'],
  Libra: ['The Sun tries to make sure everyone gets an equal slice.', 'air', 'balance, fairness and partnership', 'the scales'],
  Scorpio: ['The Sun dives into the deep end where the secrets are.', 'water', 'depth, loyalty and change', 'the scorpion'],
  Sagittarius: ['The Sun packs a bag for a big adventure.', 'fire', 'travel, belief and big questions', 'the archer'],
  Capricorn: ['The Sun puts on hiking boots and starts up the mountain.', 'earth', 'ambition, structure and the long game', 'the sea-goat'],
  Aquarius: ['The Sun hangs out with the weird genius friends.', 'air', 'community, invention and doing it differently', 'the water bearer'],
  Pisces: ['The Sun floats off into a daydream.', 'water', 'imagination, empathy and endings', 'the fish'],
};
const sign = s => { const [kid, element, themes, symbol] = SIGN[s]; return { kid, full: `This is when the Sun enters ${s}, ${symbol}, a ${element} sign that astrologers link with ${themes}. The zodiac used here (tropical) cuts the Sun’s yearly path into twelve equal slices counted from the March equinox, so it no longer lines up with the constellations that share the names. Born near the changeover? Check your birth time against this one.` }; };

const MOON = {
  'new moon': ['The Moon is playing hide and seek. It’s there, but the lit side faces away from us.', 'The Moon sits roughly between Earth and the Sun. A full cycle of phases takes about 29.5 days, which is why it never quite fits a 28 day month. Many traditions use the new moon for beginnings and intentions.'],
  'waxing crescent': ['A fingernail of light, growing.', '“Waxing” means growing. The thin crescent shows up in the west after sunset. In the northern hemisphere the right side is lit; south of the equator it looks flipped.'],
  'first quarter': ['It looks like half a cookie, but it’s called a quarter.', 'The Moon is a quarter of the way through its cycle, and we see half of its face lit. It is high in the sky at sunset.'],
  'waxing gibbous': ['Almost a whole pizza. Still filling in.', 'More than half lit and still growing. “Gibbous” comes from the Latin for hump.'],
  'full moon': ['The whole face is lit, like a porch light for the night.', 'Earth is roughly between the Sun and the Moon, so we see the entire sunlit side. It rises around sunset and sets around sunrise. Lunar eclipses can only happen now.'],
  'waning gibbous': ['Someone took the first bite out of the pizza.', '“Waning” means shrinking. The Moon now rises after sunset and can often still be seen in the morning sky.'],
  'last quarter': ['The other half of the cookie.', 'Three quarters of the way through the cycle, with the opposite half lit from first quarter. It rises around midnight.'],
  'waning crescent': ['The last sliver before the Moon hides again.', 'A thin crescent visible before sunrise, a few days ahead of the new moon. Many traditions use this stretch for rest and letting go.'],
};

const SUN = 'Earth is tilted about 23.4 degrees, so as it goes around the Sun, each half takes turns leaning toward the light. The seasons named here are for the northern hemisphere; south of the equator they swap.';
const SKY = {
  'winter solstice': ['The shortest day. From here the light starts coming back.', `${SUN} This is when the north leans furthest away. Yule is the midwinter festival of the old Germanic peoples, kept today by many pagans.`],
  'spring equinox': ['Day and night split the time almost evenly, like siblings who finally agreed.', `${SUN} The Sun crosses the equator heading north. Ostara is the modern pagan name for this festival.`],
  'summer solstice': ['The longest day. The Sun stays up past bedtime.', `${SUN} This is when the north leans furthest toward the Sun. Litha is the modern pagan name for midsummer.`],
  'autumn equinox': ['Day and night even out again, and then the nights take over.', `${SUN} The Sun crosses the equator heading south. Mabon is a name modern pagans gave this harvest festival in the 1970s.`],
  'total solar eclipse': ['The Moon fits perfectly over the Sun and day turns dark.', 'Only people inside a narrow path see totality. Outside it the eclipse is partial or invisible. Use eclipse glasses, except during the brief moments of totality.'],
  'annular solar eclipse': ['The Moon covers the middle of the Sun and leaves a ring of fire.', 'The Moon is a bit farther away, so it looks too small to cover the whole Sun. It is only visible along a narrow path, and you need eclipse glasses the entire time.'],
  'partial lunar eclipse': ['Earth’s shadow takes a bite out of the Moon.', 'Part of the Moon passes through Earth’s darkest shadow. Anyone who can see the Moon at that time can watch, with no glasses needed.'],
  'penumbral lunar eclipse': ['The Moon gets a faint smudge, like a dimmer switch nudged down.', 'The Moon passes only through the pale outer part of Earth’s shadow. It is subtle enough that you might not notice unless you’re looking for it.'],
};

const JEWISH = ' Jewish days begin at sundown the evening before.';
const ISLAMIC = ' The Islamic calendar follows the Moon alone, so this moves about 11 days earlier each year, and the exact day can shift with the sighting of the crescent.';
const DAYS = {
  'Christmas': ['A big day of presents, food and lights.', 'The Christian celebration of the birth of Jesus, on a date that sits close to older midwinter festivals. Many people also keep it as a secular family holiday.'],
  'Boxing Day': ['The day after Christmas, for leftovers and sales.', 'A holiday in Britain and Commonwealth countries, linked to the old custom of giving boxes of money or goods to servants, workers and the poor.'],
  'New Year’s Eve': ['The last page before a fresh notebook.', 'The final night of the year most of the world uses, the Gregorian calendar, introduced by Pope Gregory XIII in 1582.'],
  'New Year’s Day': ['The counter resets to day one.', 'The first day of the Gregorian year. On this calendar it is just another day in December, because the year here turns over in April.'],
  'Valentine’s Day': ['A day for cards, sweets and telling people you like them.', 'Named for an early Christian martyr. Its link with romance grew in medieval England and France.'],
  'Family Day': ['A day off in winter to be with your people.', 'A holiday on the third Monday of February in Ontario and some other Canadian provinces.'],
  'Lunar New Year': ['A new year that starts with a new moon, with lanterns, food and red envelopes.', 'Celebrated across China, Korea, Vietnam and many diasporas. It follows a lunisolar calendar and lands between late January and late February.'],
  'Imbolc': ['The first hint that winter will end.', 'A Gaelic festival halfway between the winter solstice and the spring equinox, tied to Brigid. Kept today by many pagans.'],
  'Ramadan': ['A month of not eating or drinking from dawn to sunset, then sharing meals at night.', 'The ninth month of the Islamic calendar, a time of fasting, prayer and giving.' + ISLAMIC],
  'Eid al-Fitr': ['The party at the end of the fast.', 'The festival that closes Ramadan, with prayer, charity and feasting.' + ISLAMIC],
  'Eid al-Adha': ['A feast where the food is shared, especially with people in need.', 'The festival of sacrifice, remembering Ibrahim’s devotion, held during the season of the Hajj pilgrimage.' + ISLAMIC],
  'International Women’s Day': ['A day to cheer for women and ask for fairness.', 'Held on March 8, it grew out of labour and suffrage movements in the early 1900s.'],
  'Purim': ['Costumes, noisemakers and cookies for a hero who saved her people.', 'A Jewish festival recalling how Queen Esther stopped a plot to destroy the Jews of Persia.' + JEWISH],
  'Passover': ['The story of getting free, told over dinner.', 'A Jewish festival marking the Exodus from Egypt, with the Seder meal and unleavened bread.' + JEWISH],
  'Rosh Hashanah': ['A new year with apples and honey.', 'The Jewish New Year, a time of reflection marked by the sound of the shofar, a ram’s horn.' + JEWISH],
  'Yom Kippur': ['A quiet day for saying sorry and starting clean.', 'The Day of Atonement, the holiest day of the Jewish year, spent in fasting and prayer.' + JEWISH],
  'Hanukkah': ['Eight nights of candles, one more each night.', 'A Jewish festival recalling the rededication of the Temple in Jerusalem.' + JEWISH],
  'Earth Day': ['A birthday party for the planet, with chores.', 'First held on April 22, 1970, to push for protecting the environment.'],
  'May Day, Beltane': ['Spring is in full swing. Flowers, fires and maypoles.', 'Beltane is the Gaelic festival opening summer. May Day is also International Workers’ Day in much of the world.'],
  'Mother’s Day': ['Breakfast in bed for the mums.', 'The second Sunday of May in Canada.'],
  'Father’s Day': ['A day for the dads and their jokes.', 'The third Sunday of June in Canada.'],
  'Victoria Day': ['The long weekend that says summer is coming.', 'A Canadian holiday on the Monday before May 25, originally Queen Victoria’s birthday.'],
  'Dragon Boat Festival': ['Boat races and sticky rice wrapped in leaves.', 'Held on the fifth day of the fifth lunar month and often connected with the poet Qu Yuan.'],
  'Philippine Independence Day': ['The day the Philippines raised its flag and said “we’re our own country”.', 'June 12 marks the 1898 proclamation of independence from Spain in Kawit, Cavite. United States rule followed, and independence from the US came in 1946.'],
  'Indigenous Peoples Day': ['A day to honour the peoples who were here first.', 'June 21 in Canada, celebrating First Nations, Inuit and Métis cultures, close to the summer solstice.'],
  'Canada Day': ['Canada’s birthday, with fireworks.', 'July 1 marks Confederation in 1867. Many people also use the day to reflect on what that history cost Indigenous peoples.'],
  'Lughnasadh': ['The first harvest. Time for fresh bread.', 'A Gaelic festival at the start of August, named for the god Lugh. Kept today by many pagans.'],
  'Labour Day': ['A day off, won by workers who asked for days off.', 'The first Monday of September in Canada, with roots in an 1872 Toronto printers’ march for shorter hours.'],
  'Mid-Autumn Festival': ['Mooncakes under the big round moon.', 'Held on the fifteenth day of the eighth lunar month, a time for family reunion and moon gazing.'],
  'Truth and Reconciliation': ['A day to listen, remember and wear orange.', 'September 30 in Canada honours the children taken to residential schools and the survivors. The orange shirt comes from survivor Phyllis Webstad’s story.'],
  'Thanksgiving': ['A big harvest dinner to say thanks.', 'The second Monday of October in Canada.'],
  'Diwali': ['Little lamps everywhere, because light wins.', 'A festival of lights kept by Hindus, Jains, Sikhs and others, around the new moon between mid October and mid November.'],
  'Halloween, Samhain': ['Dress up, carve a pumpkin, meet the spooky season.', 'Samhain is the Gaelic festival closing the harvest and opening winter, when the line to the dead was said to be thin. Halloween grew partly from it, together with the Christian All Hallows’ Eve.'],
  'Undas': ['Visiting family graves with candles, flowers and snacks.', 'The Filipino observance around November 1 and 2, when families gather at cemeteries to remember their dead. It is often more reunion than mourning.'],
  'Remembrance Day': ['A quiet minute with a red poppy.', 'November 11 marks the 1918 armistice that ended the fighting of the First World War, and remembers those who died in war.'],
  'Year Day': ['A bonus day that belongs to no month and no week.', 'Thirteen months of 28 days make 364. Year Day is the 365th, set outside the grid so every date keeps the same weekday each year. On this calendar it falls on April 3, just before the new year.'],
  'Leap Day': ['The extra bonus day that shows up every four years.', 'Earth takes about 365¼ days to circle the Sun. The leftover quarters add up to one more day, which also sits outside the months and weeks.'],
};

const say = ([kid, full]) => ({ kid, full });
export function explain(name) {
  let m;
  if ((m = name.match(/^(\w+) goes (retrograde|direct)$/))) return m[2] === 'direct' ? direct(m[1]) : retro(m[1]);
  if ((m = name.match(/^(\w+) season$/))) return sign(m[1]);
  if (MOON[name]) return say(MOON[name]);
  if (SKY[name.split(',')[0]]) return say(SKY[name.split(',')[0]]);
  if (DAYS[name]) return say(DAYS[name]);
  return null;
}
export const explainPlanet = retro;
