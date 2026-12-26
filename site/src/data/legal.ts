/*
 * The Privacy Policy (/privacy) and Terms of Use (/terms), in plain English. Each section is a heading
 * and paragraphs; a paragraph starting with "- " is a bullet. Change UPDATED when the text changes.
 * A sensible starting point written for IFLEON, not legal advice: have a lawyer review it.
 */

export type LegalSection = { heading: string; body: string[] };
export type LegalDoc = { title: string; intro: string; updated: string; sections: LegalSection[] };

const CONTACT = "info@ifleon.com";
const UPDATED = "23 December 2026";

export const PRIVACY: LegalDoc = {
  title: "Privacy Policy",
  updated: UPDATED,
  intro:
    "This policy explains what personal data IFLEON collects through ifleon.com, why, who helps us process it, how long we keep it and what your rights are. We collect as little as we can, and we never sell your data.",
  sections: [
    {
      heading: "Who we are",
      body: [
        `IFLEON is an IT consultancy founded by S. Mahendra Reddy, based in Nellore, Andhra Pradesh, India. We are responsible for the personal data described here. For anything about your data, write to ${CONTACT}.`,
      ],
    },
    {
      heading: "What we collect",
      body: [
        "- Contact form, project planner and call booking: your name, email, phone number (if you give one), the subject or time you pick, and your message or answers.",
        "- Chat with Aria, our AI receptionist: your name, email or phone number, and what you write in the chat.",
        "- Voice mode: while it is on, what you say is recorded in your browser and sent to us to be turned into text. We keep the text, not the recording.",
        "- Call bookings: the time you pick, with the name and contact details from the chat.",
        "- Downloads: when you download an app from a project page, the request passes through our server like any web request.",
        "- Visit statistics: we use Plausible Analytics, which counts visits without cookies and without identifying you.",
        "- Server logs: like every website, our servers and Cloudflare briefly record technical details of requests (such as IP address and browser type) to keep the site secure and working.",
      ],
    },
    {
      heading: "Why we use it",
      body: [
        "- To answer your questions and messages, and to contact you about the help you asked for.",
        "- To arrange and confirm calls you book.",
        "- To give estimates and, if you become a client, to deliver and support our work.",
        "- To keep the website secure, prevent abuse (for example, chat limits per visitor) and fix problems.",
        "We use your data because you gave it to us for these purposes (your consent), and to take steps you asked for before working with us. You can withdraw your consent at any time by writing to us.",
      ],
    },
    {
      heading: "Aria, our AI receptionist",
      body: [
        "Aria is an AI, not a person. Her answers are generated automatically and can be wrong; nothing she says is a quote, an offer or a promise. A person from our team confirms anything that matters, such as prices, timelines and calls.",
        "To answer you, the text of the chat (and in voice mode, your recording) is sent to AI services: Google Gemini, and as backups NVIDIA and OpenRouter. They process it to produce the answer, under their own terms. Please don't share passwords, payment details or other sensitive information in the chat.",
      ],
    },
    {
      heading: "Who else handles your data",
      body: [
        "We use a few trusted services to run the website. They process data only to provide their service to us:",
        "- Our own servers (hosted with Hostinger) for the website, the chat and our records.",
        "- Cloudflare, for security and fast delivery of the website.",
        "- Google Gemini, NVIDIA and OpenRouter, for Aria's answers, voice and transcription.",
        "- Our email provider (Hostinger), to send and receive emails.",
        "- Telegram, to alert our team about new messages and call requests.",
        "- Plausible Analytics, for cookieless visit counts.",
        "- GitHub, where project downloads and source code are hosted.",
        "Some of these services may process data outside India. We don't share your data with anyone else, except when the law requires it.",
      ],
    },
    {
      heading: "Cookies and storage in your browser",
      body: [
        "We don't use advertising or tracking cookies. If you chat with Aria, your browser stores a random chat code (in local storage) so the conversation continues when you come back. You can remove it by clearing your browser's site data.",
      ],
    },
    {
      heading: "How long we keep it",
      body: [
        "We keep chats, messages and call requests for up to 2 years after our last contact with you, and then delete them, unless you become a client. Client records are kept as long as needed for the work and for legal, tax and accounting purposes. Server logs are kept only briefly.",
      ],
    },
    {
      heading: "Your rights",
      body: [
        "Under India's Digital Personal Data Protection Act, 2023, you can ask us to:",
        "- tell you what personal data we hold about you and how we use it;",
        "- correct or update it;",
        "- delete it, or stop using it (withdraw your consent);",
        "- name someone who can exercise these rights for you if you're unable to.",
        `Write to ${CONTACT}. We reply within 30 days. If you're not happy with our answer, you may complain to the Data Protection Board of India.`,
      ],
    },
    {
      heading: "Security",
      body: [
        "We protect your data with encrypted connections (HTTPS), access only for our team, encrypted backups and regular updates. No system is perfectly secure; if a breach affects your data, we will tell you and the authorities as the law requires.",
      ],
    },
    {
      heading: "Children",
      body: ["Our services are meant for adults and businesses. We don't knowingly collect data from anyone under 18; if you think a child has given us data, write to us and we'll delete it."],
    },
    {
      heading: "Changes to this policy",
      body: ["If we change this policy, we'll update this page and the date above. For important changes, we'll make it clear on the website."],
    },
    {
      heading: "Contact",
      body: [`Questions or requests about your data: ${CONTACT}. IFLEON, Nellore, Andhra Pradesh, India.`],
    },
  ],
};

export const TERMS: LegalDoc = {
  title: "Terms of Use",
  updated: UPDATED,
  intro: "These terms apply when you use ifleon.com, chat with Aria or download software from our project pages. By using the website you agree to them. If you don't agree, please don't use the website.",
  sections: [
    {
      heading: "About us",
      body: [`ifleon.com is run by IFLEON, an IT consultancy based in Nellore, Andhra Pradesh, India. Contact: ${CONTACT}.`],
    },
    {
      heading: "Information on the website",
      body: [
        "We work to keep the website accurate, but its content (including blog posts, prices and descriptions) is general information, not professional advice for your situation, and may change without notice.",
        "Prices and timelines on the website are indications only. A price or timeline binds us only when it's agreed in writing, in a quote or contract.",
      ],
    },
    {
      heading: "Aria, the AI receptionist",
      body: [
        "Aria is an AI assistant. Her answers are generated automatically and may be incomplete or wrong. They are not quotes, offers, advice or commitments. A call is booked only when our team confirms it by email.",
        "Please use the chat politely and lawfully: no abuse, spam, attempts to break or misuse it, or sensitive personal information. We may limit or block use that breaks these rules.",
      ],
    },
    {
      heading: "Our services",
      body: ["Consulting, development and support work is governed by the quote or contract we agree with you. If that agreement conflicts with these terms, the agreement wins."],
    },
    {
      heading: "Software and downloads",
      body: [
        "Open-source projects are licensed under the licence in their repository. Other apps are provided for you to use as offered on their project page; you may not resell them or remove notices from them.",
        'Downloads are provided "as is", without warranties. Use them at your own risk, and keep backups of your data.',
      ],
    },
    {
      heading: "Intellectual property",
      body: [
        "The website's text, design, logo, the Aria character and other content belong to IFLEON, except where stated otherwise. You may share links and short quotes with credit, but not copy or reuse the content commercially without our written permission.",
      ],
    },
    {
      heading: "Using the website",
      body: [
        "- Don't try to break into, overload or disrupt the website or its services.",
        "- Don't use automated tools to copy the site in bulk or to send messages.",
        "- Don't use the website for anything unlawful or to harm others.",
      ],
    },
    {
      heading: "Links to other websites",
      body: ["We link to other websites (such as GitHub). We aren't responsible for their content or their privacy practices."],
    },
    {
      heading: "Limitation of liability",
      body: [
        "To the extent the law allows, IFLEON isn't liable for indirect or consequential losses (such as lost profits or data) from using the website, Aria's answers or free downloads. Nothing in these terms limits liability that can't be limited by law.",
      ],
    },
    {
      heading: "Privacy",
      body: ["How we handle personal data is explained in our Privacy Policy, at ifleon.com/privacy."],
    },
    {
      heading: "Changes and law",
      body: [
        "We may update these terms; the date above shows the latest version. These terms are governed by the laws of India, and the courts of Nellore, Andhra Pradesh have jurisdiction.",
      ],
    },
  ],
};
