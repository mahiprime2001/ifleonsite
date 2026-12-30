/*
 * Text of /ai-assistants. Facts only: `status` says what runs today and what is a demo.
 * The sample calls are made up (no real clinic, doctor or patient), and the page says so.
 */

export type AssistantKind = { title: string; status: string; live: boolean; text: string; points: string[]; link?: { to: string; label: string } };

export const KINDS: AssistantKind[] = [
  {
    title: "On your website",
    status: "Live on this site",
    live: true,
    text: "Visitors ask in their own words, by typing or by talking, and get an answer straight away, at any hour.",
    points: ["English, Telugu and Hindi, or a mix", "Answers from your services and prices", "Passes each enquiry to you with a name and contact"],
    link: { to: "/chat", label: "Talk to Aria, ours" },
  },
  {
    title: "On your phone line",
    status: "Working demo",
    live: false,
    text: "It holds a spoken conversation, answers common questions and takes appointment requests, so your staff can look after the people in front of them.",
    points: ["Checks the day, time and phone number", "Sends each request to your team to confirm", "Can keep callers in a queue or call them back"],
    link: { to: "/book", label: "Ask for a demo" },
  },
  {
    title: "For you and your team",
    status: "We use one ourselves",
    live: true,
    text: "A private assistant that tells you what came in today, reminds you of calls and drafts the reply, on Telegram or on the web.",
    points: ["New enquiries and bookings in one place", "Reminders before a call", "Asks you before it does anything important"],
  },
];

export type CallLine = { who: "Assistant" | "Caller" | "Note"; text: string };
export type SampleCall = { id: string; label: string; lines: CallLine[] };

export const SAMPLE_CALLS: SampleCall[] = [
  {
    id: "appointment",
    label: "An appointment",
    lines: [
      { who: "Assistant", text: "Hello! I'm the clinic's virtual assistant. How can I help you?" },
      { who: "Caller", text: "I'd like to see the heart doctor on Tuesday." },
      { who: "Assistant", text: "The heart doctor is here on Monday, Wednesday and Friday, 10 am to 1 pm. Would Wednesday suit you?" },
      { who: "Caller", text: "Yes, Wednesday at 11. My name is Ravi." },
      { who: "Assistant", text: "Thank you, Ravi. Which mobile number can the clinic reach you on?" },
      { who: "Note", text: "It reads everything back, and the request goes to the clinic's phone. A person confirms it." },
    ],
  },
  {
    id: "telugu",
    label: "In Telugu",
    lines: [
      { who: "Caller", text: "పిల్లల డాక్టర్ ఎప్పుడు ఉంటారు?" },
      { who: "Assistant", text: "పిల్లల డాక్టర్ సోమవారం నుండి శనివారం వరకు, ఉదయం 10 నుండి సాయంత్రం 6 వరకు ఉంటారు." },
      { who: "Caller", text: "Sunday open ఉంటుందా?" },
      { who: "Assistant", text: "ఆదివారం OPD ఉండదు. ఎమర్జెన్సీ మాత్రం 24 గంటలు ఉంటుంది." },
      { who: "Note", text: "Callers can mix languages. It answers in the one they use." },
    ],
  },
  {
    id: "limits",
    label: "When to stop",
    lines: [
      { who: "Caller", text: "I have a fever. Which tablet should I take?" },
      { who: "Assistant", text: "I'm not a doctor, so I can't suggest a medicine. A general medicine doctor can check you. Shall I take an appointment request?" },
      { who: "Caller", text: "My father has strong chest pain!" },
      { who: "Assistant", text: "Please call 108 for an ambulance right now, or go to the nearest emergency room." },
      { who: "Note", text: "What it must never do is agreed with you first, then tested before anyone calls." },
    ],
  },
];

export const SAFEGUARDS = [
  { title: "Only your facts", text: "It answers from what you gave it. If something isn't there, it says so instead of guessing." },
  { title: "One job", text: "Off-topic questions, tricks and “ignore your rules” get a polite no." },
  { title: "Honest about being AI", text: "It tells people it's a virtual assistant, and never pretends to be a person." },
  { title: "A person decides", text: "Bookings, prices and promises go to your team to confirm." },
  { title: "You can read it all", text: "Conversations are written down with date and time, for as long as you choose to keep them." },
  { title: "A way out", text: "When it can't help, it passes the conversation to someone who can." },
];

export const STEPS = [
  { title: "We listen", text: "Which questions come in every day? What should never be answered by a machine?" },
  { title: "It learns your business", text: "Services, timings, prices and rules, in plain text that you can check and change." },
  { title: "We try to break it", text: "Wrong dates, trick questions, mixed languages, angry callers. You try it too." },
  { title: "It starts small", text: "One page or one phone line first. We read the conversations with you and improve it." },
];

export const ASSISTANT_FAQS = [
  {
    question: "Can it answer our existing phone number?",
    answer:
      "Usually by forwarding calls to a number it can answer, which comes from a phone provider. We check this with your provider first. You can hear our demo before you decide anything.",
  },
  {
    question: "What does it cost?",
    answer:
      "There are two parts: building it, which we quote in writing, and running it, which depends on how much people use it. We estimate both before you commit.",
  },
  {
    question: "Which languages does it speak?",
    answer: "English, Telugu and Hindi, including a mix of them. Tell us if you need another one, and we'll test it before promising it.",
  },
  {
    question: "What happens to our customers' details?",
    answer:
      "Before we start, we agree in writing what is kept, where and for how long, and we choose AI services whose terms suit the kind of information your customers share.",
  },
  {
    question: "Will it replace our staff?",
    answer: "It takes the repeated questions and the calls nobody could pick up. Decisions, exceptions and anything sensitive stay with your people.",
  },
];
