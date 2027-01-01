/*
 * Text of /case-studies/aria, the story of our own assistant. Facts only: each one matches what the
 * dashboard's chat, booking and reminder code does, and the dates are the days each part was built.
 * There are no result numbers on purpose; add them once there's enough use to measure.
 */

export const VISIT = [
  { title: "She says hello", text: "Aria asks for a name first, then an email or phone number, so the team can always follow up. She does it in the conversation, without a form." },
  { title: "She answers", text: "Services, prices and how we work come from the same text as our website. When we change a page, her answers change with it." },
  { title: "She offers a time", text: "If the visitor wants to talk to a person, she shows the open times for a free 30-minute call, and they pick one." },
  { title: "We get a message", text: "The request arrives on our phone with two buttons: confirm, or suggest another time. A promising enquiry gets its own alert." },
  { title: "A person says yes", text: "Only then does the visitor get a confirmation email with a calendar file. We get a reminder half an hour before the call." },
];

export const RULES = [
  { title: "No invented prices", text: "She gives only the starting prices on our website. The final price comes from the team, in writing." },
  { title: "No false promises", text: "She never says a call is booked. That's for a person to confirm." },
  { title: "No guessed contacts", text: "An email or phone number is saved only if the visitor typed or said it. The AI can't fill one in." },
  { title: "No advice she shouldn't give", text: "Medical, legal and money questions get a kind no, and a suggestion to ask a professional." },
];

export const FIXES = [
  { problem: "She was slow to speak", fix: "At first each sentence was recorded, sent and read back. Now the visitor's browser streams the voice both ways, so she starts talking sooner." },
  { problem: "She kept listening", fix: "In early voice tests she didn't notice when someone had finished talking. We changed how she hears a pause, and tested it by talking to her." },
  { problem: "She picked the wrong language", fix: "She sometimes left English when the visitor hadn't. Now she uses Telugu or Hindi only when the visitor does." },
];

export const TIMELINE = [
  { date: "22 December", text: "First version: chat and voice, in English, Telugu and Hindi." },
  { date: "23 December", text: "Call booking, and alerts for promising enquiries." },
  { date: "24 December", text: "A weekly report: chats, enquiries, calls and the most-asked topics." },
  { date: "25 December", text: "Faster voice." },
  { date: "27 December", text: "Reminders before calls, and for enquiries still waiting after a day." },
];
