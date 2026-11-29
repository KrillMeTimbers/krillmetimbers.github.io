# Krill Me Timbers
The Official Footbaggers Championship — public GitHub Pages site.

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

Add each completed day to `tournamentDays` in `data.js` using `{date:"YYYY-MM-DD",puzzle:123,scores:[{name:"Jon",total:0},...]}`. Add curated question entries to `answerVault` using `{date:"YYYY-MM-DD",puzzle:123,question:"...",personalBests:[{name:"Jon",answer:"...",points:85},...]}`. Add each verified One in a Krillion achievement to `krillionClub`.

## Forecast separation
- Long Game and Starting Form are frozen pre-tournament views.
- Hot Streak is the rolling five-game tournament form view.
- Final Tide is a separate live forecast for the cumulative-points champion. Document its simulation method before publishing probabilities.


## Visual direction
Keep the visual identity cinematic and maritime: deep navy, charcoal, dark teal, aged cream, restrained brass/gold and natural prawn orange-pink. Use a classic display serif with a clean sans-serif. Keep layouts uncluttered with one focal point and generous breathing room. Do not add cartoon shrimp, repeated mascot illustrations, novelty props or oversized decorative graphics. The previously approved realistic prawn-pirate portrait should be re-uploaded by the site owner before it is placed as a restrained, correctly cropped image asset.
