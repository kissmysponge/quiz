# NYE Quiz answer sheet

A themed answer sheet for Mrs Sponge's New Year's Eve Quiz. Teams pick a name and a 4-digit PIN, answers save as they type, and they can change any answer until you lock the sheet at the end.

Answers go into a Google Sheet through a small Google Apps Script (free).

## One-time setup (about 5 minutes)

1. The Google Sheet is already made: **NYE Quiz 2026 – Answers** in your Drive, with Control, Answers, Answer key, Scores and Check tabs.
2. In that Sheet: **Extensions › Apps Script**. Delete the sample code, paste in everything from `apps-script/Code.gs`, and save.
3. Pick **setup** in the function list at the top and press **Run**. Google will ask for permission; allow it (it only uses this Sheet).
4. **Deploy › New deployment**, choose **Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Press **Deploy** and copy the **Web app URL**.
5. Paste that URL into `quiz/config.js` as `scriptUrl`, and set the round names there.
6. Reload the Sheet: a **NYE Quiz** menu appears.

## On the night

- Share the link: `https://quiz.mrsspongescreations.com`
- Each team's answers sit in one row of the **Answers** tab, updated as they type.
- When the last round ends: **NYE Quiz › Lock answers** (or tick the box on the **Control** tab). Every team's sheet locks within 20 seconds and no more changes are accepted.
- Marking: **NYE Quiz › Fill answer key boxes**, type the correct answers in the **Answer key** tab (separate alternatives with `/`, e.g. `Lord of the Rings / LOTR`), then **NYE Quiz › Mark answers**. The **Scores** tab gets totals per round; the **Check** tab lists every answer that was marked wrong so you can spot near misses. Add any you'll accept to the key and mark again.

Marking ignores capital letters, punctuation and a leading "The".

## If you change Code.gs later

Deploy › Manage deployments › edit (pencil) › Version: New version › Deploy. The URL stays the same.
