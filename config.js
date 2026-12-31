// NYE Quiz answer sheet settings.
// scriptUrl: paste the Web app URL from Google Apps Script (Deploy > Manage deployments) between the quotes.
window.QUIZ = {
  title: "Mrs Sponge's NYE Quiz 2026",
  scriptUrl: "https://script.google.com/macros/s/AKfycbwlqI1oEBSjCwmX-D8UySJybw986T4pdLcNsEtrLWx22N6On7shtYyhLFi_mdob9HYq/exec",
  youtube: "https://www.youtube.com/live/8PBGq4bL12I",

  // When the quiz starts (UK time in December is the same as UTC, hence the Z).
  startTime: "2026-12-31T18:00:00Z",

  // One line per round. "questions" is how many answer boxes it gets.
  // "fields" gives each question more than one box (e.g. artist and album).
  // "bonus" adds one extra box at the end of the round, with that text as its hint.

  // After the quiz: when "results" is here, the page shows the champions, final scores and the poll instead of the answer sheet.
  results: {
    raised: 175,
    raisedNote: "Every penny goes on groceries for Dunfermline Food Bank. Thank you!",
    scores: [
      { team: "Murphys", score: 82 },
      { team: "AI Can Suck it", score: 77 },
      { team: "the yeti", score: 72 },
      { team: "Stuffed Turkeys", score: 65 },
      { team: "Team clueless", score: 61 },
      { team: "Silver Sands", score: 59 },
      { team: "Him n her", score: 53 }
    ]
  },
  poll: {
    question: "When should we host the next quiz?",
    options: ["NYE 2027, keep it a New Year's tradition", "Sooner, we can't wait that long!"]
  },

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
