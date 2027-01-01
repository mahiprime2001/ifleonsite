/*
 * Text of /case-studies/siri, the story of the apps we build for Siri Arts Jewellery. Facts only: each
 * one matches what the apps' code does, and the dates come from its history. No shop counts, sales or
 * results: those are Siri's to share. Nothing about how the apps are secured beyond what staff see.
 */

export const APPS = [
  { title: "At the counter", text: "A billing app on the shop's computer. Staff scan an item, print the bill and handle returns and exchanges." },
  { title: "In the office", text: "An admin app for products, stock, staff, discounts and returns. It also prints the barcode labels." },
  { title: "On the owner's phone", text: "A private website that opens on today: bills, attendance and sales, for every shop at once." },
  { title: "At the shop door", text: "An attendance app on one phone per shop. Staff check in with the camera, and the screens are in English and Telugu." },
];

export const SHOP_DAY = [
  { title: "The internet goes down", text: "Billing carries on. Bills keep their proper numbers, wait on the computer, and are sent when the line is back." },
  { title: "The power goes out", text: "Open bills come back when the computer restarts, so staff don't have to scan everything again." },
  { title: "Stock moves between shops", text: "The shop that receives it scans each item, so both sides agree on what arrived." },
  { title: "Someone asks for a big discount", text: "Above a set limit, the bill waits until the discount is approved with a one-time code." },
  { title: "It's time to count the stock", text: "Several people can scan the same shop together. The office can pause billing there until the count is done." },
  { title: "Something looks wrong on a screen", text: "We can connect to the shop's computer from the admin app and help, without travelling there." },
];

export const TIMELINE = [
  { date: "July 2025", text: "Work starts on the admin app." },
  { date: "September 2025", text: "Work starts on the billing app for the shop counter." },
  { date: "May 2026", text: "First version of the owner's website." },
  { date: "July 2026", text: "Staff attendance is added." },
  { date: "November 2026", text: "Billing without internet is rebuilt to be faster and steadier, and several people can count stock together." },
  { date: "December 2026", text: "Open bills survive a power cut, and the owner's website gets a new phone view." },
];
