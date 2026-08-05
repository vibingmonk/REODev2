"use client";

import { useEffect, useRef } from "react";
import { Sparkles } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageBubble } from "@/components/chat/MessageBubble";
import { useRunStore } from "@/store/run-store";

export function MessageList() {
  const messages = useRunStore((s) => s.messages);
  const isThinking = useRunStore((s) => s.isThinking);
  const stage = useRunStore((s) => s.stage);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, isThinking]);

  const lastMessage = messages[messages.length - 1];
  const showThinkingBubble = isThinking && lastMessage?.role !== "assistant" && stage !== "plan";

  return (
    <ScrollArea className="h-full">
      <div className="flex flex-col gap-4 p-4">
        {messages.map((message, i) => {
          const prev = messages[i - 1];
          const showAvatar = message.role !== "assistant" || prev?.role !== "assistant";
          return <MessageBubble key={message.id} message={message} showAvatar={showAvatar} />;
        })}

        {showThinkingBubble && (
          <div className="flex items-start gap-2.5">
            <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
              <Sparkles className="size-3.5" />
            </div>
            <div className="flex items-center gap-1 rounded-xl bg-secondary px-3.5 py-2.5">
              <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.3s]" />
              <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.15s]" />
              <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground" />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </ScrollArea>
  );
}
