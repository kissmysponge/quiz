// NYE Quiz answer sheet settings.
// scriptUrl: paste the Web app URL from Google Apps Script (Deploy > Manage deployments) between the quotes.
window.QUIZ = {
  title: "Mrs Sponge's NYE Quiz 2026",
  scriptUrl: "https://script.google.com/macros/s/AKfycbzsptcOPd5YSgJidYYAWog9BrqQmlT-icsV4tetnVSOBJxLWAjF43_Njq6h53Az_E_G/exec",
  youtube: "",

  // When the quiz starts (UK time in December is the same as UTC, hence the Z).
  startTime: "2026-12-31T18:00:00Z",

  // One line per round. "questions" is how many answer boxes it gets.
  // "fields" gives each question more than one box (e.g. artist and album).
  rounds: [
    { name: "Round 1", questions: 10 },
    { name: "Round 2", questions: 10 },
    { name: "Round 3", questions: 10 },
    { name: "Round 4", questions: 10 },
    { name: "Round 5", questions: 10 },
    { name: "Round 6", questions: 10 },
    { name: "Round 7", questions: 10 },
    { name: "Round 8", questions: 10 },
    { name: "Missing Vowels: Movies", questions: 10 },
    { name: "Album Covers", questions: 10, fields: ["Artist", "Album"] }
  ]
};
