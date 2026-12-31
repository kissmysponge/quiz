// NYE Quiz answer sheet settings.
// scriptUrl: paste the Web app URL from Google Apps Script (Deploy > Manage deployments) between the quotes.
window.QUIZ = {
  title: "Mrs Sponge's NYE Quiz 2026",
  scriptUrl: "https://script.google.com/macros/s/AKfycbzsptcOPd5YSgJidYYAWog9BrqQmlT-icsV4tetnVSOBJxLWAjF43_Njq6h53Az_E_G/exec",
  youtube: "https://www.youtube.com/live/8PBGq4bL12I",

  // When the quiz starts (UK time in December is the same as UTC, hence the Z).
  startTime: "2026-12-31T18:00:00Z",

  // One line per round. "questions" is how many answer boxes it gets.
  // "fields" gives each question more than one box (e.g. artist and album).
  // "bonus" adds one extra box at the end of the round, with that text as its hint.
  rounds: [
    { name: "2026", questions: 10 },
    { name: "TV Shows", questions: 10 },
    { name: "Animals", questions: 10 },
    { name: "Books", questions: 10 },
    { name: "Movies (missing vowels)", questions: 10 },
    { name: "Music (album covers)", questions: 10, fields: ["Artist", "Album"] },
    { name: "Food & Drink", questions: 10 },
    { name: "Sports", questions: 10 },
    { name: "Flags", questions: 10, bonus: "Bonus question" },
    { name: "General Knowledge", questions: 10 }
  ]
};
