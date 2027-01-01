/*
 * Text of /shops. Facts only: `proof` says where each part already runs. The Siri parts match
 * data/siriStory.ts; nothing here promises a saving or a delivery time.
 */

export const QUESTIONS = [
  { question: "What did we sell today?", title: "Billing", text: "Scan the item, print the bill, take a return. Bills can show CGST and SGST, and every bill is there to look up later.", proof: "Running at Siri Arts Jewellery" },
  { question: "What's left on the shelf?", title: "Stock", text: "Stock goes down as you sell. Print barcode labels, move items between shops, and count with several people at once.", proof: "Running at Siri Arts Jewellery" },
  { question: "Who came to work?", title: "Attendance", text: "Staff check in on a phone kept at the shop. You see who came, and when, without a register.", proof: "Running at Siri Arts Jewellery" },
  { question: "How are my other shops doing?", title: "Your phone", text: "Today's bills, sales and attendance for every shop, on one private page you can open from anywhere.", proof: "Running at Siri Arts Jewellery" },
  { question: "Can customers reach us after closing?", title: "Website and assistant", text: "A website with your timings and contact form, and an assistant that answers in English, Telugu and Hindi.", proof: "Ours is live on this website" },
];

export const STEPS = [
  { title: "Show us a normal day", text: "How you bill, where stock is written down, and what takes too long. The first call is free." },
  { title: "Pick one job", text: "Usually billing or stock. You get the scope, time and cost in writing before any work starts." },
  { title: "Try it at one counter", text: "Your staff use it on real work and tell us what's awkward. We fix that before it goes further." },
  { title: "Add the next part", text: "Another counter, another shop, or your phone view. We can stay on to look after it." },
];

export const SHOP_FAQS = [
  { question: "How much does it cost?", answer: "Our pricing page has a starting price for billing at one counter, and what each extra adds. Most prices are negotiable. After a free call you get a written estimate, and nothing starts until you agree to it." },
  { question: "Would a ready-made billing app be enough?", answer: "Sometimes, yes. If one already fits your shop, we'll tell you so. Your own software makes sense when you keep working around the one you have, or run several shops that need to share stock." },
  { question: "What if our internet is bad?", answer: "Billing can be built to carry on without it. Bills wait on the computer and are sent when the connection is back. That's how it works at Siri Arts Jewellery." },
  { question: "Do we need new computers and printers?", answer: "Not always. We look at what you have first and tell you what can stay." },
  { question: "Can you bring in our product list?", answer: "Usually, if it's in Excel or your current software can export it. If it's only on paper, we'll plan with you how to enter it." },
  { question: "Is this only for jewellery shops?", answer: "No. Siri is the example we can show you by name. Billing, stock and attendance are needed in most shops, and we'd learn what's different about yours before building." },
];

/* The made-up counter on the page. */
export const SAMPLE_ITEMS = [
  { name: "Steel bottle", price: 450 },
  { name: "Umbrella", price: 350 },
  { name: "Notebook", price: 80 },
];
