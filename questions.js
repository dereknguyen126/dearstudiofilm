// The detailed form. Used by tell-me-more.html, and by the CRM to read answers back in.
// `label` is what appears in the sent text, so change it in one place only: here.
window.DS_QUESTIONS = [
  { title: "Your business", items: [
    { k: "does", label: "What you do", q: "How would you explain your business to a new neighbour?", type: "long", req: true },
    { k: "origin", label: "Why you started", q: "Why did you start it?", hint: "The real reason, even if it’s a small one.", type: "long" },
    { k: "different", label: "Why people choose you", q: "What do your regulars say you do better than anyone else?", type: "long", req: true },
  ] },
  { title: "What the video is for", items: [
    { k: "goal", label: "Main goal", q: "If this video could do only one job, what would it be?", type: "one", req: true,
      options: ["Get known in my area", "Bring in bookings or enquiries", "Build trust before people buy", "Launch something new", "Find staff or partners"] },
    { k: "success", label: "What success looks like", q: "Three months after we post it, what would make you say it worked?", hint: "For example: five more bookings a week, or people mentioning the video when they walk in.", type: "long" },
    { k: "action", label: "What viewers should do next", q: "What should someone do right after watching?", type: "one",
      options: ["Visit us", "Book online", "Send a message", "Call", "Visit the website", "Follow us"] },
  ] },
  { title: "Who it’s for", items: [
    { k: "audience", label: "Ideal customer", q: "Think of one customer you’d love ten more of. Who are they?", hint: "Their age, where they live, what their week looks like.", type: "long", req: true },
    { k: "worry", label: "Their worry before choosing", q: "What makes people hesitate before they choose you?", type: "long" },
    { k: "where", label: "Where they spend time online", q: "Where do they spend time online?", type: "many",
      options: ["Instagram", "TikTok", "Facebook", "YouTube", "Google", "LinkedIn", "I’m not sure"] },
  ] },
  { title: "What you want to say", items: [
    { k: "message", label: "Key message", q: "If people remember just one sentence, what should it be?", type: "long", req: true },
    { k: "feeling", label: "How it should feel", q: "How should they feel at the end?", hint: "Pick up to three.", type: "many", max: 3,
      options: ["Warm", "Reassured", "Curious", "Inspired", "Hungry", "Proud", "Amused", "Calm"] },
    { k: "avoid", label: "What to avoid", q: "Is there anything we shouldn’t say or show?", type: "long" },
  ] },
  { title: "On camera", items: [
    { k: "people", label: "Who will speak", q: "Who will talk on camera, and how do they feel about it?", hint: "Nervous is normal. It’s a chat, and there’s no script to learn.", type: "long", req: true },
    { k: "moment", label: "A moment to remember", q: "Tell me about a customer or a day you still think about.", type: "long" },
    { k: "language", label: "Interview language", q: "Which language is most comfortable to talk in?", type: "one", options: ["English", "Vietnamese", "A mix of both"] },
    { k: "activities", label: "What we can film", q: "What happens on a normal day that we could film?", hint: "Opening up, making the product, greeting regulars, packing orders.", type: "long", req: true },
  ] },
  { title: "The practical bits", items: [
    { k: "place", label: "Where we’d film", q: "Where would we film, and when is it quiet?", type: "short" },
    { k: "deadline", label: "Timing", q: "Is there a date you need it by?", type: "short" },
    { k: "refs", label: "Videos you like", q: "Share one or two videos you like, and what you like about them.", type: "long" },
    { k: "assets", label: "What you already have", q: "What do you have already?", type: "many", options: ["Logo", "Brand colours", "Photos", "Old videos", "Music I’m allowed to use", "None of these yet"] },
    { k: "approver", label: "Who signs off", q: "Who gives the final yes?", type: "short" },
  ] },
  { title: "And you", items: [
    { k: "business", label: "Business name", q: "Business name", type: "short", req: true },
    { k: "name", label: "Your name", q: "Your name", type: "short", req: true, auto: "name" },
    { k: "email", label: "Your email", q: "Your email", type: "email", req: true, auto: "email" },
  ] },
];
