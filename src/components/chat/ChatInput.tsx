"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { handleUserMessage } from "@/lib/orchestrator";
import { useRunStore } from "@/store/run-store";

export function ChatInput() {
  const [value, setValue] = useState("");
  const isBusy = useRunStore((s) => s.isBusy);
  const hasPlan = useRunStore((s) => s.plan !== null);

  function submit() {
    const trimmed = value.trim();
    if (!trimmed || isBusy) return;
    handleUserMessage(trimmed);
    setValue("");
  }

  return (
    <div className="flex items-end gap-2 border-t border-border bg-background p-3">
      <Textarea
        id="chat-input"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            submit();
          }
        }}
        placeholder={hasPlan ? "Tell Reo what to change, or approve above…" : "Delegate a GTM objective to Reo…"}
        disabled={isBusy}
        className="max-h-32 min-h-10 flex-1 resize-none"
        rows={1}
      />
      <Button size="icon" onClick={submit} disabled={isBusy || !value.trim()}>
        <Send className="size-4" />
      </Button>
    </div>
  );
}
