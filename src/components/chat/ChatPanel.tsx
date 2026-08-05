"use client";

import { MessageList } from "@/components/chat/MessageList";
import { ChatInput } from "@/components/chat/ChatInput";

export function ChatPanel() {
  return (
    <div className="flex h-full flex-col bg-background">
      <div className="min-h-0 flex-1">
        <MessageList />
      </div>

      <ChatInput />
    </div>
  );
}
