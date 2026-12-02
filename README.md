# The Krillion-Ship
The Official Footbaggers Championship — public GitHub Pages site. Slogan: “Krill me timbers!”

## Tournament
- Dates: 1–31 December 2026.
- Seven competitors: Jon, Ben, Ant, James, Sammy, Ali and Neil.
- Official winner: highest cumulative points across the 31 days.
- A missed day scores no points unless the entire crew agrees that the competitor's average score may stand in its place.
- Prize and forfeit: TBC.

## Pages
- `index.html`: curated landing page and navigation.
- `standings.html`: cumulative leaderboard and score charts.
- `crew.html`: first-name profiles and pre-tournament statistics.
- `forecast.html`: Long Game, Starting Form, Hot Streak and Final Tide.
- `honours.html`: awards and One in a Krillion Club.
- `vault.html`: curated question archive and each player's highest-scoring answer per question.
- `code.html`: concise championship rules.
- `log.html`: Ship's Log.
- `styles.css`, `data.js`, `app.js`: shared styling, curated data and rendering.

## Daily updates and privacy
Keep the complete answer-level working ledger privately outside this public repository. Verify each day's question wording, puzzle number, answers, category/points and daily totals. Publish only curated first-name records and the best-scoring answer per player per question. Never add raw WhatsApp exports, full chat logs, surnames, nicknames, contact details, private message history or uncurated message-level records.

Add each completed day to `tournamentDays` in `data.js` using `{date:"YYYY-MM-DD",puzzle:123,scores:[{name:"Jon",total:0,deepCuts:0,noAnswers:0,squids:0},...]}`. Include a record for all seven competitors every day. A missed day is recorded as `total:0` unless the entire crew unanimously approves an average-score replacement; in that case enter the approved replacement in `total` and set `averageReplacement:true`. Category counts remain zero for a replacement. This ensures missed days count as zero in the cumulative leaderboard, Captain Consistent average and Biggest Bellyflopper range unless an approved replacement is entered. Add curated question entries to `answerVault` using `{date:"YYYY-MM-DD",puzzle:123,question:"...",personalBests:[{name:"Jon",answer:"...",points:85},...]}`. Add each verified One in a Krillion achievement to `krillionClub`.

## Forecast separation
- Long Game and Starting Form are frozen pre-tournament views.
- Hot Streak is the rolling five-game tournament form view.
- Final Tide is a separate live forecast for the cumulative-points champion. Document its simulation method before publishing probabilities.


## Visual direction
Keep the visual identity cinematic and maritime: deep navy, charcoal, dark teal, aged cream, restrained brass/gold and natural prawn orange-pink. Use a classic display serif with a clean sans-serif. Keep layouts uncluttered with one focal point and generous breathing room. Do not add cartoon shrimp, repeated mascot illustrations, novelty props or oversized decorative graphics. The previously approved realistic prawn-pirate portrait should be re-uploaded by the site owner before it is placed as a restrained, correctly cropped image asset.


## Live Honours & Disgraces
The six live titles are recalculated from tournament-day records whenever the public data is updated: Cumulative Champion (total points), Captain Consistent (average daily total across all tournament days, including zeroes for missed days unless unanimously replaced), Deep Sea Specialist (Deep Cut count), Ghost Ship (No Answer count), Squid Lord (Squid count), and Biggest Bellyflopper (range between highest and lowest daily totals, including missed-day zeroes). Ties are displayed as shared holders. Each card shows the holder, measure and next contenders. One in a Krillion Club remains a separate permanent list of every verified achievement.
