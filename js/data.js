/*
  All the content that changes over time lives here.
  Edit a list, save, push: the page rebuilds itself from these.
*/

/* The Lab: side projects. To add a new build, copy one block and fill it in.
   art: "expat" (globe and suitcase), "cards" (playing cards), "penalty" (the football game) or "passport" use a drawing; otherwise the emoji shows.  */
window.LAB = [
  {
    title: "Expat Life Simulator",
    text: "Thinking of moving abroad? Play out the money, the paperwork and the life before you pack a single box.",
    tags: ["Financial planning", "Solo build", "Live"],
    url: "https://expatlifesimulator.com/",
    linkText: "Check it",
    art: "expat",
    stamp: "NEW<br>LIFE"
  },
  {
    title: "Taash Party",
    text: "Open a room, invite your friends and play cards together online.",
    tags: ["Multiplayer", "Web game"],
    url: "https://taashparty.social/",
    linkText: "Play now",
    art: "cards"
  },
  {
    title: "Penalty Shootout",
    text: "Five penalties for Bayern against Manchester United. Pick your corner and win the shootout.",
    tags: ["Retro game", "Phone and laptop"],
    url: "penalty/",
    linkText: "Take a penalty",
    art: "penalty"
  }
  // ,{
  //   title: "My next build",
  //   text: "One or two lines on what it does.",
  //   tags: ["Tag", "Tag"],
  //   url: "https://example.com/",
  //   linkText: "Check it",
  //   emoji: "🚀"
  // }
];

/* Show the dashed "Next experiment" card at the end of the Lab. */
window.SHOW_NEXT_EXPERIMENT = true;

/* Wins: flip cards. from is optional. */
window.WINS = [
  { em: "🔐", from: "75%", to: "92%+", label: "Login success on a trading app",
    title: "Fixing the front door",
    text: "New customers were opening accounts and then never logging in. Redesigned account setup so it happens right away, closing the gap after sign-up.",
    tag: "Trading · Growth" },
  { em: "🚀", from: "42%", to: "46%", label: "New-user activation",
    title: "The first five minutes",
    text: "Ran cohort-based experiments through MixPanel and Strapi implementation that personalised the home screen, so each new user saw what mattered to them first.",
    tag: "Trading · Onboarding" },
  { em: "📈", to: "+25%", label: "Uplift in IPO conversions",
    title: "Making IPOs one tap closer",
    text: "Targeted lifecycle campaigns built on behavioural segments via CleverTap, reaching the right investors at the right moment.",
    tag: "Investing · Conversion" },
  { em: "🏪", to: "1,500+", label: "Merchants on a payments network",
    title: "From pilot to network",
    text: "Grew a payments network to 1,500+ active merchant points, processing INR 50 crore+ every month.",
    tag: "Payments · Scale" }
];

/* Career timeline. Leave "end" out for the current job. */
window.CAREER = [
  { company: "Bank Muscat", role: "Product Owner, Wealth, Broking and Insurance", start: 2026 },
  { company: "Kotak Securities, Kotak Neo", role: "Growth Product Manager", start: 2022, end: 2026 },
  { company: "Tejari Solutions, VPAY", role: "Product Manager", start: 2017, end: 2022 }
];

/* Passport stamps. light and dark are the picture colours in each mode. */
window.PLACES = [
  { country: "Italy", emoji: "🍕", line: "Ate 100 pizzas.", light: "#ffe3d6", dark: "#3a1d14" },
  { country: "Japan", emoji: "🍜", line: "Still not over the ramen.", light: "#ffe0e6", dark: "#3a141d" },
  { country: "Thailand", emoji: "🏝️", line: "Eat. Beach. Rave. Repeat.", light: "#d9f3ef", dark: "#0f2c28" },
  { country: "Bali", emoji: "🌺", line: "Should I party more or relax more?", light: "#fde9c8", dark: "#33260f" },
  { country: "Andaman & Nicobar Islands", emoji: "🤿", line: "Stunning scuba.", light: "#d7e9ff", dark: "#0f1f36" }
];
