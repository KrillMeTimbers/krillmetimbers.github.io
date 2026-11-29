/* Public, curated championship data only. Do not add surnames, contact details, chat exports or private message text here. */
window.KRILL_DATA = {
  tournament: { start: "2026-12-01", end: "2026-12-31", days: 31, status: "preseason" },
  players: [
    { name:"Jon", games:17, total:6280, average:369.4, sd:95.6, median:370, best:495, worst:180, lastFive:331, longGame:41.8, startingForm:7.3 },
    { name:"Ben", games:16, total:5770, average:360.6, sd:63.3, median:382.5, best:440, worst:220, lastFive:390, longGame:22.1, startingForm:49.1 },
    { name:"Ant", games:11, total:3895, average:354.1, sd:67.7, median:380, best:445, worst:265, lastFive:361, longGame:17.3, startingForm:18.7 },
    { name:"James", games:14, total:4845, average:346.1, sd:52.9, median:350, best:415, worst:240, lastFive:358, longGame:6.7, startingForm:11.9 },
    { name:"Sammy", games:18, total:6175, average:343.1, sd:56.4, median:345, best:460, worst:225, lastFive:311, longGame:4.4, startingForm:0.8 },
    { name:"Ali", games:13, total:4390, average:337.7, sd:55.3, median:325, best:415, worst:260, lastFive:356, longGame:3.7, startingForm:10.5 },
    { name:"Neil", games:4, total:1285, average:321.3, sd:12.5, median:322.5, best:335, worst:305, lastFive:321.2, longGame:4.0, startingForm:1.7 }
  ],
  /* Append one object per completed tournament day. Keep all seven competitors' answer rows in the private working source; publish only curated first-name records. */
  tournamentDays: [],
  /* One in a Krillion is a permanent honour. Add every verified achievement; date is omitted where not confirmed. */
  krillionClub: [{ name:"Ant", puzzle:118, date:null, note:"Pre-tournament historical record" }],
  awards: [
    { title:"The Cumulative Champion", description:"Highest total points across all 31 tournament days.", winner:null },
    { title:"Captain Consistent", description:"Highest average daily score.", winner:null },
    { title:"The Deep Sea Specialist", description:"Most Deep Cut answers.", winner:null },
    { title:"The Ghost Ship", description:"Most No Answer results.", winner:null },
    { title:"The Squid Lord", description:"Most Squid answers.", winner:null },
    { title:"Biggest Bellyflopper", description:"Largest spread between a player's best and worst daily scores.", winner:null }
  ],
  /* Add daily question-level records here as results are supplied. Do not put private chat exports in this public file. */
  answerArchive: []
};