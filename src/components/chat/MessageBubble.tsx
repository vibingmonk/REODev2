import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { ReasoningTrace } from "@/components/chat/ReasoningTrace";
import { PlanReadyCard } from "@/components/chat/PlanReadyCard";
import type { ChatMessage } from "@/store/run-store";

export function MessageBubble({
  message,
  showAvatar = true,
}: {
  message: ChatMessage;
  showAvatar?: boolean;
}) {
  const isUser = message.role === "user";

  if (message.kind === "reasoning-trace" || message.kind === "plan-ready") {
    return (
      <div className="flex items-start gap-2.5">
        <div className="flex size-6 shrink-0 items-center justify-center">
          {showAvatar && (
            <div className="flex size-6 items-center justify-center rounded-full bg-primary/15 text-primary">
              <Sparkles className="size-3.5" />
            </div>
          )}
        </div>
        <div className="max-w-[85%] flex-1">
          {message.kind === "reasoning-trace" ? <ReasoningTrace /> : <PlanReadyCard />}
        </div>
      </div>
    );
  }

  return (
    <div className={cn("flex items-start gap-2.5", isUser && "flex-row-reverse")}>
      {!isUser && (
        <div className="flex size-6 shrink-0 items-center justify-center">
          {showAvatar && (
            <div className="flex size-6 items-center justify-center rounded-full bg-primary/15 text-primary">
              <Sparkles className="size-3.5" />
            </div>
          )}
        </div>
      )}
      <div
        className={cn(
          "max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line",
          isUser
            ? "bg-primary text-primary-foreground"
            : "bg-secondary text-secondary-foreground",
        )}
      >
        {message.content}
      </div>
    </div>
  );
}
