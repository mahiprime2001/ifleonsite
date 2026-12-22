import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import ChatPage from "@/views/ChatPage";

export const metadata: Metadata = pageMetadata("/chat");

/* ifleon.com/chat: a full-page chat with Aria, with voice (views/ChatPage.tsx). */
export default function Page() {
  return <ChatPage />;
}
