# Krill Me Timbers
The Official Footbaggers Championship — public GitHub Pages site.

## Tournament
- Dates: 1–31 December 2026.
- Seven competitors: Jon, Ben, Ant, James, Sammy, Ali and Neil.
- Official champion: highest cumulative points across the 31 days.
- Scoring: No Answer 0; Plankton 10; Schooler 30; Squid 60; Deep Cut 85; One in a Krillion 100.

## Site files
- `index.html`: page structure and content.
- `styles.css`: responsive maritime styling.
- `data.js`: curated public statistics and approved highlights.
- `app.js`: renders the leaderboard, charts, profiles, forecasts, awards and Answer Vault.

## Daily results workflow
Keep the complete answer-level working ledger privately outside this public repository. For each day, verify the question wording, puzzle number, seven answers, category/points and each player's daily total. Then update the curated public data:
- Add the day's seven-player totals to `tournamentDays` in `data.js` using `{date:"YYYY-MM-DD", puzzle:123, scores:[{name:"Jon",total:0}, ...]}`.
- Add to `answerVault` one entry per question with the question and each competitor's **highest-scoring answer for that question**: `{date:"YYYY-MM-DD", puzzle:123, question:"...", personalBests:[{name:"Jon",answer:"...",points:85}, ...]}`.
- Add every verified One in a Krillion to `krillionClub`.
- Update award holders only when the relevant data supports them.

Do not put raw WhatsApp exports, full chat logs, surnames, nicknames, contact details, private message history or uncurated message-level records in this public repository. Public player references use first names only. Keep the private full answer dataset separately for end-of-tournament analysis.

## Forecast separation
- **The Long Game** and **The Starting Form** are frozen pre-tournament historical views. Do not recompute them using December results.
- **The Hot Streak** is the rolling five-game tournament form view.
- **The Final Tide** is a separate live forecast for the cumulative-points champion. Its simulation method and assumptions must be documented before publishing probabilities.
