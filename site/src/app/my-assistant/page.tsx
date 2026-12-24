import type { Metadata } from "next";
import PrivateChatPage from "@/views/PrivateChatPage";

/* The owner's private assistant, behind a secret code (views/PrivateChatPage.tsx). Hidden: not linked, not indexed. */
export const metadata: Metadata = {
  title: "Private assistant",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function Page() {
  return <PrivateChatPage />;
}
