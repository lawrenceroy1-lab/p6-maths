// ============================================================
//  SITE SETTINGS  (T. Roy: this is the only file you edit)
// ============================================================

// The same Google Apps Script web app link as the Maths, Arts and English sites.
// Leave it empty ("") and scores are only saved in the browser.
const SHEET_URL = "https://script.google.com/macros/s/AKfycbwVtMPLi4H1VjIQ4dFfTXrE6Pg900o2RGuvnM8ijyLJJeFtSkepXLhJdVzUA8olowu9/exec";

const SUBJECT = "Health";
// Health rows go to the same "Scores" tab as Maths and Arts. Every Health row has a Section
// that starts with "Health", so T. Roy can tell them apart in the activity checker.
const SECTION_TAG = "Health";
const CLASSES = ["6/1"];
const CLASS = CLASSES[0];

// Units shown on the home page. "ready: true" means the data file exists.
const UNITS = [
  { id: "01", title: "Ourselves",                   pages: "Book p.1 to 17",    icon: "🫁", ready: true  },
  { id: "02", title: "Life and Family",             pages: "Book p.18 to 31",   icon: "👨‍👩‍👧", ready: true },
  { id: "03", title: "Health Promotion",            pages: "Book p.32 to 53",   icon: "🌿", ready: true },
  { id: "04", title: "Life Safety",                 pages: "Book p.54 to 75",   icon: "⛑️", ready: true },
  { id: "05", title: "Physical Activities",         pages: "Book p.76 to 112",  icon: "🤸", ready: true },
  { id: "06", title: "Sports and Physical Fitness", pages: "Book p.113 to 147", icon: "🏐", ready: true }
];
const EXTRAS = [];
