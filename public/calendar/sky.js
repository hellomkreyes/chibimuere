// What happens in year one. Sky times are UTC, computed with Astronomy Engine (Don Cross, MIT licence).
// Each run: planet, the moment it goes retrograde, the moment it goes direct again.
export const RUNS = [
  ['Neptune', '2026-07-07T11:21Z', '2026-12-12T22:14Z'],
  ['Uranus', '2026-09-10T18:41Z', '2027-02-08T12:23Z'],
  ['Jupiter', '2026-12-13T00:59Z', '2027-04-13T02:13Z'],
  ['Pluto', '2027-05-08T12:15Z', '2027-10-18T03:51Z'],
  ['Mars', '2027-01-10T13:01Z', '2027-04-01T14:10Z'],
  ['Mercury', '2027-02-09T17:36Z', '2027-03-03T12:35Z'],
  ['Mercury', '2027-06-10T18:19Z', '2027-07-04T19:40Z'],
  ['Neptune', '2027-07-09T22:50Z', '2027-12-15T09:43Z'],
  ['Saturn', '2027-08-09T17:52Z', '2027-12-24T02:49Z'],
  ['Uranus', '2027-09-15T09:15Z', '2028-02-12T23:40Z'],
  ['Mercury', '2027-10-07T14:40Z', '2027-10-28T14:11Z'],
  ['Jupiter', '2028-01-12T08:49Z', '2028-05-13T19:58Z'],
  ['Mercury', '2028-01-24T11:04Z', '2028-02-14T12:39Z'],
];
// The moment the Sun enters each sign (tropical zodiac).
export const SIGNS = [
  ['2026-11-22T07:23Z', 'Sagittarius'], ['2026-12-21T20:50Z', 'Capricorn'], ['2027-01-20T07:30Z', 'Aquarius'], ['2027-02-18T21:34Z', 'Pisces'],
  ['2027-03-20T20:25Z', 'Aries'], ['2027-04-20T07:17Z', 'Taurus'], ['2027-05-21T06:18Z', 'Gemini'], ['2027-06-21T14:11Z', 'Cancer'],
  ['2027-07-23T01:04Z', 'Leo'], ['2027-08-23T08:14Z', 'Virgo'], ['2027-09-23T06:01Z', 'Libra'], ['2027-10-23T15:33Z', 'Scorpio'],
  ['2027-11-22T13:16Z', 'Sagittarius'], ['2027-12-22T02:42Z', 'Capricorn'], ['2028-01-20T13:22Z', 'Aquarius'], ['2028-02-19T03:26Z', 'Pisces'],
  ['2028-03-20T02:17Z', 'Aries'],
];
export const SKY = [
  ['2026-12-21T20:50Z', 'winter solstice, Yule'],
  ['2027-02-06T15:59Z', 'annular solar eclipse'],
  ['2027-02-20T23:12Z', 'penumbral lunar eclipse'],
  ['2027-03-20T20:24Z', 'spring equinox, Ostara'],
  ['2027-06-21T14:10Z', 'summer solstice, Litha'],
  ['2027-07-18T16:02Z', 'penumbral lunar eclipse'],
  ['2027-08-02T10:06Z', 'total solar eclipse'],
  ['2027-08-17T07:13Z', 'penumbral lunar eclipse'],
  ['2027-09-23T06:01Z', 'autumn equinox, Mabon'],
  ['2027-12-22T02:42Z', 'winter solstice, Yule'],
  ['2028-01-12T04:13Z', 'partial lunar eclipse'],
  ['2028-01-26T15:07Z', 'annular solar eclipse'],
  ['2028-03-20T02:17Z', 'spring equinox, Ostara'],
];
// Dates on the everyday calendar. Lunar, Hebrew and Islamic dates come from the Unicode calendar data in ICU.
export const HOLIDAYS = [
  ['2026-12-25', 'Christmas'], ['2026-12-26', 'Boxing Day'], ['2026-12-31', 'New Year’s Eve'], ['2027-01-01', 'New Year’s Day'],
  ['2027-02-01', 'Imbolc'], ['2027-02-06', 'Lunar New Year'], ['2027-02-08', 'Ramadan'], ['2027-02-14', 'Valentine’s Day'], ['2027-02-15', 'Family Day'],
  ['2027-03-08', 'International Women’s Day'], ['2027-03-09', 'Eid al-Fitr'], ['2027-03-23', 'Purim'], ['2027-12-31', 'New Year’s Eve'],
  ['2027-04-22', 'Earth Day'], ['2027-04-22', 'Passover'],
  ['2027-05-01', 'May Day, Beltane'], ['2027-05-09', 'Mother’s Day'], ['2027-05-16', 'Eid al-Adha'], ['2027-05-24', 'Victoria Day'],
  ['2027-06-09', 'Dragon Boat Festival'], ['2027-06-12', 'Philippine Independence Day'], ['2027-06-20', 'Father’s Day'], ['2027-06-21', 'Indigenous Peoples Day'],
  ['2027-07-01', 'Canada Day'], ['2027-08-01', 'Lughnasadh'], ['2027-09-06', 'Labour Day'], ['2027-09-15', 'Mid-Autumn Festival'],
  ['2027-09-30', 'Truth and Reconciliation'], ['2027-10-02', 'Rosh Hashanah'], ['2027-10-11', 'Thanksgiving'], ['2027-10-11', 'Yom Kippur'],
  ['2027-10-29', 'Diwali'], ['2027-10-31', 'Halloween, Samhain'], ['2027-11-01', 'Undas'], ['2027-11-11', 'Remembrance Day'],
  ['2027-12-25', 'Christmas'], ['2027-12-25', 'Hanukkah'], ['2027-12-26', 'Boxing Day'], ['2028-01-01', 'New Year’s Day'],
  ['2028-01-26', 'Lunar New Year'], ['2028-01-28', 'Ramadan'], ['2028-02-01', 'Imbolc'], ['2028-02-14', 'Valentine’s Day'], ['2028-02-21', 'Family Day'],
  ['2028-02-26', 'Eid al-Fitr'], ['2028-03-08', 'International Women’s Day'], ['2028-03-12', 'Purim'],
];
